import { writable } from "svelte/store";
import finderImage from "$/assets/finder.webp";
import musicImage from "$/assets/music.webp";
import xcodeImage from "$/assets/xcode.webp";
import clockImage from "$/assets/clock.webp";

export interface App {
  name: string;
  id: string;
  icon: string;
  isOpen: boolean;
  /** Hidden but still mounted, so a half-filled form is not lost. */
  isMinimized: boolean;
  /** Stacking order. The window used last is on top. */
  order: number;
  inDock: boolean;
  onDesktop: boolean;
}

type AppsState = Record<string, App>;

const closed = { isOpen: false, isMinimized: false, order: 0 };

const initialApps: AppsState = {
  finder: {
    ...closed,
    name: "Finder",
    id: "finder",
    icon: finderImage,
    isOpen: true,
    inDock: true,
    onDesktop: false,
  },
  music: {
    ...closed,
    name: "Music",
    id: "music",
    icon: musicImage,
    inDock: false,
    onDesktop: true,
  },
  clock: {
    ...closed,
    name: "Clock",
    id: "clock",
    icon: clockImage,
    inDock: true,
    onDesktop: false,
  },
  xcode: {
    ...closed,
    name: "Xcode",
    id: "xcode",
    icon: xcodeImage,
    inDock: true,
    onDesktop: false,
  },
};

export const apps = writable<AppsState>(initialApps);

let topOrder = 0;

const patch = (id: string, change: Partial<App>) =>
  apps.update((current) => ({
    ...current,
    [id]: { ...current[id], ...change },
  }));

/** Open an app, or bring it back to the front if it is already open. */
export const open = (id: string) =>
  patch(id, { isOpen: true, isMinimized: false, order: ++topOrder });

export const focus = (id: string) => patch(id, { order: ++topOrder });

export const minimize = (id: string) => patch(id, { isMinimized: true });

export const close = (id: string) =>
  patch(id, { isOpen: false, isMinimized: false });
