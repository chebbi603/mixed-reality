"use client";

import { useEffect, useRef, useState } from "react";
import {
  IconArrowUpRight,
  IconBrandGithub,
  IconMoon,
  IconPalette,
  IconSun,
  IconSunrise,
  IconSunset,
} from "@tabler/icons-react";
import { TIME_OF_DAY_PALETTES, type TimeOfDay } from "@/lib/theme";

const PALETTE_OPTIONS: { value: TimeOfDay; label: string; Icon: typeof IconSun }[] = [
  { value: "morning", label: "Morning", Icon: IconSunrise },
  { value: "afternoon", label: "Afternoon", Icon: IconSun },
  { value: "evening", label: "Evening", Icon: IconSunset },
  { value: "night", label: "Night", Icon: IconMoon },
];

interface FloatingDockProps {
  theme: TimeOfDay;
  onThemeChange: (next: TimeOfDay) => void;
}

export function FloatingDock({ theme, onThemeChange }: FloatingDockProps) {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ right: number; bottom: number } | null>(null);
  const dockRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!dockRef.current?.contains(target) && !menuRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggleMenu = () => {
    if (open) {
      setOpen(false);
      return;
    }
    if (dockRef.current) {
      const rect = dockRef.current.getBoundingClientRect();
      setMenuPos({
        right: window.innerWidth - rect.right,
        bottom: window.innerHeight - rect.top + 8,
      });
    }
    setOpen(true);
  };

  return (
    <>
      {open && menuPos && (
        <div
          ref={menuRef}
          className="palette-menu"
          role="menu"
          aria-label="Time-of-day palette"
          style={{ right: menuPos.right, bottom: menuPos.bottom }}
        >
          {PALETTE_OPTIONS.map(({ value, label, Icon }) => {
            const active = value === theme;
            return (
              <button
                key={value}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                className={`btn justify-start h-10 px-3 whitespace-nowrap ${
                  active ? "btn--active" : ""
                }`}
                onClick={() => {
                  onThemeChange(value);
                  setOpen(false);
                }}
              >
                <Icon size={18} stroke={1.5} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      )}

      <div ref={dockRef} className="floating-dock" role="region" aria-label="Quick dock">
        <button
          type="button"
          className="btn btn--icon"
          aria-label="Switch color palette"
          aria-expanded={open}
          title={`Palette: ${TIME_OF_DAY_PALETTES[theme].label}`}
          onClick={toggleMenu}
        >
          <IconPalette size={19} stroke={1.5} />
        </button>

        <a
          href="https://github.com/chebbi603/mixed-reality"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn--icon"
          aria-label="GitHub repository"
          title="View source on GitHub"
        >
          <IconBrandGithub size={19} stroke={1.5} />
        </a>

        <a
          href="https://chebbimedayoub.com"
          target="_blank"
          rel="noopener noreferrer"
          className="btn h-10 px-4 whitespace-nowrap"
        >
          <span>chebbimedayoub.com</span>
          <IconArrowUpRight size={16} stroke={1.6} />
        </a>
      </div>
    </>
  );
}
