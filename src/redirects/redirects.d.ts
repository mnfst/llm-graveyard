// dist/redirects.json is written by the build; this says its shape where it is not built yet.
declare module "*/dist/redirects.json" {
  const settled: { site: string; map: Record<string, string> };
  export default settled;
}
