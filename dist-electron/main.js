import { BrowserWindow, app, ipcMain, shell } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
//#region electron/providers/types.ts
var BaseProvider = class {};
//#endregion
//#region electron/providers/crunchyroll.ts
var CrunchyrollProvider = class extends BaseProvider {
	constructor(..._args) {
		super(..._args);
		this.id = "crunchyroll";
		this.name = "Crunchyroll";
	}
	async search(query) {
		return [];
	}
	async getInfo(url) {
		return {
			title: "Loading anime details...",
			provider: "crunchyroll",
			videoUrl: url
		};
	}
	async download(metadata, onProgress) {
		const binPath = app.isPackaged ? path.join(process.resourcesPath, "bin/crunchyroll-downloader.exe") : path.join(process.cwd(), "bin", "crunchyroll-downloader.exe");
		console.log(`[CR] Spawning binary at ${binPath}`);
		return new Promise((resolve, reject) => {
			const etpRt = (metadata.session || { etp_rt: "PLACEHOLDER" }).etp_rt;
			const args = [
				"-url",
				metadata.videoUrl,
				"-etp-rt",
				etpRt,
				"-video-quality",
				metadata.quality || "1080p"
			];
			console.log(`[CR] Running command: ${binPath} ${args.join(" ")}`);
			const child = spawn(binPath, args, { cwd: path.join(process.cwd(), "bin") });
			child.stdout.on("data", (data) => {
				const match = data.toString().match(/(\d+)%/);
				if (match) onProgress(parseInt(match[1]));
			});
			child.stderr.on("data", (data) => {
				const errorMsg = data.toString();
				console.error(`[CR Error] ${errorMsg}`);
				BrowserWindow.getAllWindows()[0]?.webContents.send("download-error", {
					id: metadata.id,
					message: errorMsg
				});
			});
			child.on("close", (code) => {
				if (code === 0) {
					console.log(`[CR] Download finished successfully for ${metadata.id}`);
					resolve();
				} else {
					console.error(`[CR] Binary exited with code ${code}`);
					reject(/* @__PURE__ */ new Error(`Exit code ${code}`));
				}
			});
		});
	}
};
//#endregion
//#region electron/providers/placeholders.ts
var NetflixProvider = class extends BaseProvider {
	constructor(..._args) {
		super(..._args);
		this.id = "netflix";
		this.name = "Netflix";
	}
	async search(query) {
		return [];
	}
	async getInfo(url) {
		return {
			title: "Netflix Content...",
			provider: "netflix",
			videoUrl: url
		};
	}
	async download(metadata, onProgress) {
		return new Promise((resolve) => {
			let p = 0;
			const interval = setInterval(() => {
				p += 5;
				onProgress(p);
				if (p >= 100) {
					clearInterval(interval);
					resolve();
				}
			}, 500);
		});
	}
};
var AmazonProvider = class extends BaseProvider {
	constructor(..._args2) {
		super(..._args2);
		this.id = "amazon";
		this.name = "Amazon Prime";
	}
	async search(query) {
		return [];
	}
	async getInfo(url) {
		return {
			title: "Prime Video Content...",
			provider: "amazon",
			videoUrl: url
		};
	}
	async download(metadata, onProgress) {
		return new Promise((resolve) => {
			let p = 0;
			const interval = setInterval(() => {
				p += 2;
				onProgress(p);
				if (p >= 100) {
					clearInterval(interval);
					resolve();
				}
			}, 300);
		});
	}
};
//#endregion
//#region electron/providers/engine.ts
var EngineManager = class {
	constructor() {
		this.queue = [];
		this.activeDownloads = /* @__PURE__ */ new Map();
		this.providers = /* @__PURE__ */ new Map();
		this.sessions = /* @__PURE__ */ new Map();
		this.registerProvider(new CrunchyrollProvider());
		this.registerProvider(new NetflixProvider());
		this.registerProvider(new AmazonProvider());
	}
	registerProvider(provider) {
		this.providers.set(provider.id, provider);
	}
	setSession(provider, data) {
		this.sessions.set(provider, data);
		console.log(`Session updated for ${provider}`);
	}
	getSession(provider) {
		return this.sessions.get(provider);
	}
	addToQueue(item) {
		if (this.getSession(item.provider)) {}
		this.queue.push({
			...item,
			status: "queued",
			progress: 0
		});
		this.broadcastState();
		this.processQueue();
	}
	async processQueue() {
		const next = this.queue.find((item) => item.status === "queued");
		if (next && this.activeDownloads.size < 2) this.startDownload(next);
	}
	async startDownload(item) {
		const provider = this.providers.get(item.provider);
		if (!provider) {
			item.status = "failed";
			this.broadcastState();
			return;
		}
		item.status = "downloading";
		this.activeDownloads.set(item.id, provider);
		this.broadcastState();
		try {
			const session = this.getSession(item.provider);
			const metadataWithSession = {
				...item,
				session
			};
			await provider.download(metadataWithSession, (progress) => {
				item.progress = progress;
				this.broadcastProgress(item.id, progress);
			});
			item.status = "completed";
			item.progress = 100;
		} catch (error) {
			item.status = "failed";
			console.error(`Download failed: ${error}`);
		} finally {
			this.activeDownloads.delete(item.id);
			this.broadcastState();
			this.processQueue();
		}
	}
	broadcastState() {
		BrowserWindow.getAllWindows()[0]?.webContents.send("queue-update", this.queue);
	}
	broadcastProgress(id, progress) {
		BrowserWindow.getAllWindows()[0]?.webContents.send("download-progress", {
			id,
			progress
		});
	}
	getQueue() {
		return this.queue;
	}
};
//#endregion
//#region electron/main.ts
var __dirname = path.dirname(fileURLToPath(import.meta.url));
var engine = new EngineManager();
process.env.DIST = path.join(__dirname, "../dist");
process.env.VITE_PUBLIC = app.isPackaged ? process.env.DIST : path.join(process.env.DIST, "../public");
var win;
function createWindow() {
	win = new BrowserWindow({
		width: 1200,
		height: 800,
		frame: false,
		titleBarStyle: "hidden",
		backgroundColor: "#0a0a0a",
		show: false,
		webPreferences: {
			preload: path.join(__dirname, "preload.mjs"),
			nodeIntegration: false,
			contextIsolation: true
		}
	});
	if (process.env.VITE_DEV_SERVER_URL) win.loadURL(process.env.VITE_DEV_SERVER_URL);
	else win.loadFile(path.join(process.env.DIST, "index.html"));
	win.once("ready-to-show", () => {
		win?.show();
	});
	win.webContents.setWindowOpenHandler(({ url }) => {
		if (url.startsWith("https:")) shell.openExternal(url);
		return { action: "deny" };
	});
}
app.on("window-all-closed", () => {
	if (process.platform !== "darwin") {
		app.quit();
		win = null;
	}
});
app.on("activate", () => {
	if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
app.whenReady().then(createWindow);
ipcMain.on("open-login-window", (event, provider) => {
	const loginUrls = {
		crunchyroll: "https://www.crunchyroll.com/login",
		netflix: "https://www.netflix.com/login",
		amazon: "https://www.amazon.com/login"
	};
	const loginWin = new BrowserWindow({
		width: 800,
		height: 600,
		parent: win || void 0,
		modal: true,
		webPreferences: {
			nodeIntegration: false,
			contextIsolation: true
		}
	});
	loginWin.loadURL(loginUrls[provider]);
	loginWin.webContents.on("did-navigate", async (event, url) => {
		console.log("Login Navigated to:", url);
		if (provider === "crunchyroll") {
			const cookies = await loginWin.webContents.session.cookies.get({ name: "etp_rt" });
			if (cookies.length > 0) {
				const etpRt = cookies[0].value;
				console.log("Successfully captured etp_rt:", etpRt);
				engine.setSession(provider, { etp_rt: etpRt });
				win?.webContents.send("login-success", provider);
				setTimeout(() => {
					if (!loginWin.isDestroyed()) loginWin.close();
				}, 1500);
			}
		}
	});
});
ipcMain.on("window-close", () => {
	win?.close();
});
ipcMain.on("window-minimize", () => {
	win?.minimize();
});
ipcMain.on("window-maximize", () => {
	if (win?.isMaximized()) win.unmaximize();
	else win?.maximize();
});
ipcMain.on("start-download", (event, item) => {
	engine.addToQueue(item);
});
//#endregion
