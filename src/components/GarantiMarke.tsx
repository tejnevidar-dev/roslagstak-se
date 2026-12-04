import { useId } from "react";

/* Garantimärket (Vidar 2026-12-04: "en liten garanti certifiering som db tak").
   Vidar 2026-12-04, kväll: märket säger bara "20 års garanti" (inte "utförandegaranti"); garantin är vår utförandegaranti
   (guarantee.ts, G1/G3 i tillåtna-listan), som står utskriven i heron och garantisektionen. Står i heron som hos Swedala.
   Inget ord om certifiering, auktorisation eller tillverkargaranti: vi har ingen sådan. Garantibevis är pausat tills
   det nya bolaget finns, så märket hänvisar inte till något bevis. Rent SVG, ärver inga bilder. */
const GarantiMarke = ({ className = "", size = 148 }: { className?: string; size?: number }) => {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      role="img"
      aria-label="20 års garanti från RoslagsTak"
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
    >
      <defs>
        <path id={`${id}-ring`} d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
      </defs>
      <circle cx="100" cy="100" r="97" fill="hsl(var(--primary))" />
      <circle cx="100" cy="100" r="89" fill="none" stroke="hsl(0 0% 100% / 0.35)" strokeWidth="1" />
      <circle cx="100" cy="100" r="58" fill="none" stroke="hsl(0 0% 100% / 0.35)" strokeWidth="1" />
      <text
        fill="#fff"
        fontSize="13.5"
        fontWeight="600"
        letterSpacing="2"
        style={{ fontFamily: "Karla, system-ui, sans-serif" }}
      >
        <textPath href={`#${id}-ring`} startOffset="0" textLength="458" lengthAdjust="spacing">
          GARANTI · ROSLAGSTAK · GARANTI · ROSLAGSTAK ·
        </textPath>
      </text>
      <text
        x="100"
        y="112"
        textAnchor="middle"
        fill="#fff"
        fontSize="50"
        fontWeight="600"
        style={{ fontFamily: "Fraunces, Georgia, serif" }}
      >
        20
      </text>
      <text
        x="100"
        y="134"
        textAnchor="middle"
        fill="#99DAFF"
        fontSize="13"
        fontWeight="700"
        letterSpacing="3"
        style={{ fontFamily: "Karla, system-ui, sans-serif" }}
      >
        ÅRS
      </text>
    </svg>
  );
};

export default GarantiMarke;
