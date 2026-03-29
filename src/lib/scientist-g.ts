/**
 * Determines whether a scientist's designation qualifies as "Scientist G"
 * (Chief Scientist / Outstanding Scientist / Distinguished Scientist).
 * These scientists follow a direct Director review workflow with no
 * collegium or empowered committee evaluation.
 */
export function isScientistG(designation: string | null | undefined): boolean {
  if (!designation) return false;
  const d = designation.toLowerCase().trim();
  return (
    d.includes("scientist-g") ||
    d.includes("scientist g") ||
    d.includes("chief scientist") ||
    d.includes("outstanding scientist") ||
    d.includes("distinguished scientist") ||
    d === "os" ||
    d === "ds"
  );
}
