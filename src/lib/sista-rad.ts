/**
 * Linjerade rutnät (2 kolumner från sm/md, 3 från lg): sista posten spänner över de tomma cellerna i sista
 * raden, så att ingen post står ensam med tom yta bredvid sig. Genomgången före släpp 2026-12-04.
 * Klassnamnen står utskrivna i sin helhet så att Tailwind hittar dem.
 */
export const sistaRadSpann = (antal: number, index: number, tvaFran: "sm" | "md" = "sm"): string => {
  if (antal < 2 || index !== antal - 1) return "";
  const tva = antal % 2 === 1 ? (tvaFran === "sm" ? "sm:col-span-2" : "md:col-span-2") : "";
  const rest = antal % 3;
  const tre = rest === 1 ? "lg:col-span-3" : rest === 2 ? "lg:col-span-2" : tva ? "lg:col-span-1" : "";
  return [tva, tre].filter(Boolean).join(" ");
};
