const KNOWN_PROVIDERS: Array<[string, string]> = [
  ["linkedin.", "LinkedIn"],
  ["github.", "GitHub"],
  ["instagram.", "Instagram"],
  ["youtube.", "YouTube"],
  ["youtu.be", "YouTube"],
  ["facebook.", "Facebook"],
  ["x.com", "X"],
  ["twitter.", "X / Twitter"],
  ["researchgate.", "ResearchGate"],
  ["orcid.org", "ORCID"],
  ["scholar.google.", "Google Scholar"],
];

export function getTeacherLinkLabel(value: string) {
  const hostname = value
    .match(/^https?:\/\/([^/:?#]+)/i)?.[1]
    ?.replace(/^www\./i, "");
  if (!hostname) return "Perfil público";

  return (
    KNOWN_PROVIDERS.find(([domain]) => hostname.includes(domain))?.[1] ??
    hostname
  );
}
