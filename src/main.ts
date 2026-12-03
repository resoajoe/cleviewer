import { Runtime } from "./core/runtime";
import { SynthAudio } from "./audio";
import { Framebuffer } from "./display/screen";
import { PALETTES, type PaletteProfile } from "./display/palette";
import { InputQueue, createRemote } from "./input";
import { createStorage } from "./storage";
import { createSystemProvider } from "./providers/system";
import { GuideView } from "./ui/guide";
import { SettingsView, type SettingsState } from "./ui/settings";
import clock from "./channels/clock";
import observatory from "./channels/observatory";
import jukebox from "./channels/jukebox";
import arcade from "./channels/arcade";
import gallery from "./channels/gallery";
import lab from "./channels/lab";
import hello from "../examples/hello-channel";

const STORAGE_KEY = "settings";
const DEFAULTS: SettingsState = {
  overscanX: 8,
  overscanY: 8,
  palette: "color",
  reduceMotion: false,
  idleMinutes: 0,
};

const IDLE_OPTIONS = [0, 1, 5, 10] as const;

function loadSettings(): SettingsState {
  const raw = storage.get<Partial<SettingsState>>(STORAGE_KEY, {});
  return {
    overscanX: validPercent(raw.overscanX) ? raw.overscanX : DEFAULTS.overscanX,
    overscanY: validPercent(raw.overscanY) ? raw.overscanY : DEFAULTS.overscanY,
    palette: isPalette(raw.palette) ? raw.palette : DEFAULTS.palette,
    reduceMotion: typeof raw.reduceMotion === "boolean" ? raw.reduceMotion : DEFAULTS.reduceMotion,
    idleMinutes: IDLE_OPTIONS.includes(raw.idleMinutes as (typeof IDLE_OPTIONS)[number])
      ? (raw.idleMinutes as number)
      : DEFAULTS.idleMinutes,
  };
}

function validPercent(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 15;
}

function isPalette(value: unknown): value is PaletteProfile {
  return typeof value === "string" && value in PALETTES;
}

const canvas = document.querySelector<HTMLCanvasElement>("#screen");
const status = document.querySelector<HTMLElement>("#status");
const title = document.querySelector<HTMLElement>("#channel-title");
const remoteHost = document.querySelector<HTMLElement>("#remote");
if (!canvas || !status || !title || !remoteHost) {
  throw new Error("Cleviewer shell is missing required elements");
}
const context = canvas.getContext("2d");
if (!context) throw new Error("2D canvas unavailable");
const screenCanvas: HTMLCanvasElement = canvas;
const screenContext: CanvasRenderingContext2D = context;

const storage = createStorage("app");
const settings = loadSettings();
const framebuffer = new Framebuffer({ overscanX: settings.overscanX, overscanY: settings.overscanY, palette: PALETTES[settings.palette] });
const audio = new SynthAudio();

const runtime = new Runtime({
  screen: framebuffer,
  audio,
  storage,
  channels: [clock, observatory, jukebox, arcade, gallery, lab, hello],
  providers: [
    {
      id: "settings",
      read: async () => ({ ...settings }),
    },
    createSystemProvider(),
  ],
  playIdent: true,
  onStationChange: (_station, name) => {
    title.textContent = name;
    document.title = `cleviewer — ${name}`;
  },
  onStatus: (message) => {
    status.textContent = message;
  },
  onError: (id, error) => {
    console.error(`Channel ${id} failed`, error);
    status.textContent = `Channel ${id} recovered`;
  },
});

const guide = new GuideView(
  () => runtime.channelList,
  (station) => runtime.tune(station),
);
const settingsView = new SettingsView(
  settings,
  (next) => {
    Object.assign(settings, next);
    storage.set(STORAGE_KEY, settings);
    framebuffer.setProfile({
      overscanX: settings.overscanX,
      overscanY: settings.overscanY,
      palette: PALETTES[settings.palette],
    });
    applyIdleDim();
  },
  {
    onExport: () => {
      const payload = {
        app: "cleviewer",
        version: 1,
        settings,
        highScore: storage.get("arcade:highScore", 0),
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "cleviewer-config.json";
      link.click();
      URL.revokeObjectURL(url);
      status.textContent = "Config exported";
    },
    onReset: () => {
      Object.assign(settings, DEFAULTS);
      storage.set(STORAGE_KEY, settings);
      framebuffer.setProfile({
        overscanX: settings.overscanX,
        overscanY: settings.overscanY,
        palette: PALETTES[settings.palette],
      });
      applyIdleDim();
      status.textContent = "Settings reset";
    },
  },
);
runtime.setGuideView(guide);
runtime.setSettingsView(settingsView);

const input = new InputQueue(window);
input.attach();
remoteHost.appendChild(createRemote((action) => runtime.dispatch(action)));

// Enable audio only after a genuine user gesture.
const enableAudio = () => {
  audio.enable();
  window.removeEventListener("keydown", enableAudio);
  window.removeEventListener("pointerdown", enableAudio);
};
window.addEventListener("keydown", enableAudio);
window.addEventListener("pointerdown", enableAudio);

function present(): void {
  for (const action of input.drain()) runtime.dispatch(action);
  framebuffer.present(screenCanvas, screenContext);
  requestAnimationFrame(present);
}

// Idle dimming is a shell concern; channels keep running normally.
let lastActivity = performance.now();
function noteActivity(): void {
  lastActivity = performance.now();
  screenCanvas.style.filter = "";
}
function applyIdleDim(): void {
  if (settings.idleMinutes === 0) {
    screenCanvas.style.filter = "";
    return;
  }
  const idleMs = performance.now() - lastActivity;
  screenCanvas.style.filter = idleMs > settings.idleMinutes * 60_000 ? "brightness(0.35)" : "";
}
window.addEventListener("keydown", noteActivity);
window.addEventListener("pointerdown", noteActivity);
window.setInterval(applyIdleDim, 1000);

runtime.start();
present();

// Debug/test hooks, intentionally read-only and local.
Object.assign(window, {
  __cleviewer: {
    tune: (n: number) => runtime.tune(n),
    station: () => runtime.currentStation,
    channels: () => runtime.channelList,
    identDone: () => runtime.identComplete,
  },
});
