import { Cursor } from "./Cursor";
import { Footer } from "./Footer";
import { Motion } from "./Motion";
import { Navbar } from "./Navbar";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Motion />
      <Cursor />
      <Navbar />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
    </div>
  );
}
