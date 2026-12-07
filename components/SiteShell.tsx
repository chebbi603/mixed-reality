"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getAutoTimeOfDay, TIME_OF_DAY_PALETTES, type TimeOfDay } from "@/lib/theme";
import { IPadCursor } from "./IPadCursor";
import { Navbar } from "./Navbar";
import { FloatingDock } from "./FloatingDock";
import { Footer } from "./Footer";

const STORAGE_KEY = "mr-blog-palette";
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getClientSnapshot(): TimeOfDay {
  const saved = window.localStorage.getItem(STORAGE_KEY) as TimeOfDay | null;
  if (saved && saved in TIME_OF_DAY_PALETTES) return saved;
  return getAutoTimeOfDay();
}

function getServerSnapshot(): TimeOfDay {
  return "afternoon";
}

function setStoredTheme(next: TimeOfDay) {
  window.localStorage.setItem(STORAGE_KEY, next);
  listeners.forEach((fn) => fn());
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  useEffect(() => {
    const palette = TIME_OF_DAY_PALETTES[theme];
    const root = document.documentElement;
    root.style.setProperty("--page-bg", palette.base);
    root.style.setProperty("--section-bg", palette.section);
    root.style.setProperty("--about-bg", palette.about);
    root.style.setProperty("--glow", palette.glow);
  }, [theme]);

  return (
    <div className="relative min-h-screen flex flex-col" data-theme={theme}>
      <IPadCursor />
      <div className="bottom-blur-veil" aria-hidden="true" />
      <Navbar />
      <main className="flex-1 flex flex-col">{children}</main>
      <Footer />
      <FloatingDock theme={theme} onThemeChange={setStoredTheme} />
    </div>
  );
}
