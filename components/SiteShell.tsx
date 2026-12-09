"use client";

import { useEffect, useState } from "react";
import { Dock } from "./Dock";
import { Footer } from "./Footer";
import { IPadCursor } from "./IPadCursor";
import { Motion } from "./Motion";
import { Navbar } from "./Navbar";
import { Preloader } from "./Preloader";

// The preloader + wordmark intro play once per page load, not on in-app navigation.
let booted = false;

export function SiteShell({ children }: { children: React.ReactNode }) {
  const [first] = useState(() => !booted);
  const [ready, setReady] = useState(!first);
  useEffect(() => {
    booted = true;
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      {first && <Preloader onLoadComplete={() => setReady(true)} />}
      <Motion ready={ready} />
      <IPadCursor />
      <Navbar intro={first ? ready : undefined} />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
      <Dock />
    </div>
  );
}
