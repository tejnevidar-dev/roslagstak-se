import bla44png from "@/assets/roslagstak-logo-44.png";
import bla44webp from "@/assets/roslagstak-logo-44.webp";
import bla88png from "@/assets/roslagstak-logo-88.png";
import bla88webp from "@/assets/roslagstak-logo-88.webp";
import bla132png from "@/assets/roslagstak-logo-132.png";
import bla132webp from "@/assets/roslagstak-logo-132.webp";
import vit44png from "@/assets/roslagstak-logo-white-44.png";
import vit44webp from "@/assets/roslagstak-logo-white-44.webp";
import vit88png from "@/assets/roslagstak-logo-white-88.png";
import vit88webp from "@/assets/roslagstak-logo-white-88.webp";
import vit132png from "@/assets/roslagstak-logo-white-132.png";
import vit132webp from "@/assets/roslagstak-logo-white-132.webp";

/** Logotypen i visningsstorlek (prestanda 2026-12-08). Originalet är 1437×535 men visas högst 44 px högt, så
 *  filerna är nedskalade från originalen i src/assets (lanczos3) till 44, 88 och 132 px höjd (1x, 2x, 3x).
 *  WebP utan förlust med PNG som reserv. Rutan låses till originalets proportion (1437/535) så att bredden blir exakt som förut trots avrundade pixelmått.
 *  <picture className="contents"> gör att img behåller sin plats i layouten precis som förut. */
const FILER = {
  bla: { png: [bla44png, bla88png, bla132png], webp: [bla44webp, bla88webp, bla132webp] },
  vit: { png: [vit44png, vit88png, vit132png], webp: [vit44webp, vit88webp, vit132webp] },
} as const;

const srcSet = (filer: readonly string[]) => filer.map((f, i) => `${f} ${i + 1}x`).join(", ");

type Props = {
  variant?: "bla" | "vit";
  className?: string;
  loading?: "lazy" | "eager";
  alt?: string;
};

const Logotyp = ({ variant = "bla", className, loading, alt = "RoslagsTak logotyp" }: Props) => {
  const f = FILER[variant];
  return (
    <picture className="contents">
      <source type="image/webp" srcSet={srcSet(f.webp)} />
      <img
        src={f.png[0]}
        srcSet={srcSet(f.png)}
        alt={alt}
        width={1437}
        height={535}
        loading={loading}
        className={className}
        style={{ aspectRatio: "1437 / 535" }}
      />
    </picture>
  );
};

export default Logotyp;
