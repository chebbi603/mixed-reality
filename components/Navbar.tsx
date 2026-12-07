import Link from "next/link";
import { withBasePath } from "@/lib/basePath";
import { ScrollProgress } from "./ScrollProgress";

export function Navbar() {
  return (
    <header className="navbar">
      <Link href="/" className="flex items-center gap-3" aria-label="Mixed Reality home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={withBasePath("/logo_small.svg")} alt="" width={40} height={26} className="h-[26px] w-auto" />
        <span className="wordmark hidden sm:inline">
          <span className="font-light">MEDAYOUB</span>
          <span className="font-extrabold">CHEBBI.</span>
        </span>
      </Link>
      <ScrollProgress />
    </header>
  );
}
