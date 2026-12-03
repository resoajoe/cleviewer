import type { InputAction } from "../sdk";

const KEY_MAP: Readonly<Record<string, InputAction | undefined>> = {
  ArrowUp: { type: "up" },
  ArrowDown: { type: "down" },
  ArrowLeft: { type: "left" },
  ArrowRight: { type: "right" },
  Enter: { type: "ok" },
  " ": { type: "ok" },
  Escape: { type: "back" },
  Backspace: { type: "back" },
  g: { type: "guide" },
  G: { type: "guide" },
  PageUp: { type: "channelUp" },
  PageDown: { type: "channelDown" },
  m: { type: "mute" },
  M: { type: "mute" },
  "+": { type: "volumeUp" },
  "=": { type: "volumeUp" },
  "-": { type: "volumeDown" },
};

export function actionFromKey(key: string): InputAction | undefined {
  if (/^[0-9]$/.test(key)) return { type: "digit", digit: Number(key) };
  return KEY_MAP[key];
}

/**
 * Queue-based input. Global controls are consumed by the runtime before
 * channel actions, so guide/back/mute always work.
 */
export class InputQueue {
  private actions: InputAction[] = [];
  private readonly target: EventTarget;

  constructor(target: EventTarget) {
    this.target = target;
    this.onKeyDown = this.onKeyDown.bind(this);
  }

  private onKeyDown(event: Event): void {
    const key = (event as KeyboardEvent).key;
    const action = actionFromKey(key);
    if (!action) return;
    event.preventDefault();
    this.push(action);
  }

  push(action: InputAction): void {
    // Bound memory if a key is held down.
    if (this.actions.length < 64) this.actions.push(action);
  }

  drain(): InputAction[] {
    const out = this.actions;
    this.actions = [];
    return out;
  }

  attach(): void {
    this.target.addEventListener("keydown", this.onKeyDown);
  }

  detach(): void {
    this.target.removeEventListener("keydown", this.onKeyDown);
  }
}

/** Accessible on-screen remote. Emits the same normalized actions. */
export function createRemote(onAction: (action: InputAction) => void): HTMLElement {
  const root = document.createElement("div");
  root.className = "cleviewer-remote";
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", "On-screen remote control");

  const buttons: Array<[string, InputAction]> = [
    ["CH ▲", { type: "channelUp" }],
    ["CH ▼", { type: "channelDown" }],
    ["▲", { type: "up" }],
    ["▼", { type: "down" }],
    ["◀", { type: "left" }],
    ["▶", { type: "right" }],
    ["OK", { type: "ok" }],
    ["Guide", { type: "guide" }],
    ["Back", { type: "back" }],
    ["Mute", { type: "mute" }],
    ["Vol −", { type: "volumeDown" }],
    ["Vol +", { type: "volumeUp" }],
  ];

  for (const [label, action] of buttons) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", () => onAction(action));
    root.appendChild(button);
  }

  const digits = document.createElement("div");
  digits.className = "cleviewer-remote-digits";
  digits.setAttribute("role", "group");
  digits.setAttribute("aria-label", "Channel digits");
  for (let d = 0; d <= 9; d++) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(d);
    button.setAttribute("aria-label", `Digit ${d}`);
    button.addEventListener("click", () => onAction({ type: "digit", digit: d }));
    digits.appendChild(button);
  }
  root.appendChild(digits);
  return root;
}
