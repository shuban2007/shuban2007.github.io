import Link from "next/link";
import { AlertTriangle, GitBranch, Info } from "lucide-react";
import ArcadeSubpageShell from "@/components/ArcadeSubpageShell";

export default function NotFound() {
  return (
    <ArcadeSubpageShell
      windowTitle="ERROR_404.SYS — Route Sector Not Found"
      activeRoute="/about"
    >
      <div className="py-6 space-y-5 max-w-[56ch]">
        <div className="flex items-center gap-3 text-amber">
          <AlertTriangle size={28} className="shrink-0" />
          <div>
            <p className="font-mono text-xs text-cyan uppercase">FATAL READ FAULT // 404</p>
            <h1 className="font-display font-bold text-2xl text-amber">
              Sector Not Found on Disk
            </h1>
          </div>
        </div>
        <p className="font-ui text-sm text-putty leading-relaxed">
          The requested path does not exist inside SHUBAN_OS. Return to the main Arcade Desktop to inspect the interactive Dev Roadmap, play PIXEL_PLANE.EXE, or launch any of the six live project demos.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/" className="os-btn px-3 py-1.5 text-xs font-ui font-bold flex items-center gap-1.5">
            <GitBranch size={14} /> Return to Arcade OS
          </Link>
          <Link href="/about" className="os-btn px-3 py-1.5 text-xs font-ui font-semibold flex items-center gap-1.5">
            <Info size={14} /> View About &amp; Timeline
          </Link>
        </div>
      </div>
    </ArcadeSubpageShell>
  );
}
