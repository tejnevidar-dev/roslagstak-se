import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  /** Används inte längre (redesign 2026-12). Behålls så att befintliga anrop fungerar. */
  delay?: number;
  y?: number;
  className?: string;
}

/** Redesign "Trappan" (2026-12): ingen scroll-intoning. Innehållet syns direkt, även för sökmotorer och skärmbilder.
    Komponenten finns kvar som en vanlig wrapper så att sektionerna inte behöver skrivas om. */
const Reveal = ({ children, className }: RevealProps) => <div className={className}>{children}</div>;

export default Reveal;
