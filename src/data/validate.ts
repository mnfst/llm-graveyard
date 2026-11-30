// npm run validate: every file of the catalogue against its schema.
import { resolve } from "node:path";
import { CatalogError, loadCatalog } from "./load.js";

try {
  const catalog = loadCatalog(resolve(process.argv[2] ?? "."));
  console.log(`${catalog.models.length} models on ${catalog.providers.size} providers: all valid`);
} catch (err) {
  console.error(err instanceof CatalogError ? err.message : err);
  process.exit(1);
}
