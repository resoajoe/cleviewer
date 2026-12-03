import type { InputAction, Screen } from "../sdk";

/** Runtime-owned full-screen views (guide and settings). Not SDK channels. */
export interface BuiltInView {
  render(screen: Screen, wallTime: Date): void;
  action(action: InputAction): void;
}

export type StationId = number;
