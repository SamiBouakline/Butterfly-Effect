import { copyFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "dist");
const assets = [
  "index.html", "favicon.svg", "styles.css", "detail.css", "overlays.css",
  "community.css", "social.css", "app.js", "social.js", "agent.js",
  "model.js", "evaluation.js", "training-data.js", "community.js", "data.js"
];

await mkdir(output, { recursive: true });
await Promise.all(assets.map((file) => copyFile(join(root, file), join(output, file))));
console.log(`Built ${assets.length} static assets in dist/`);
