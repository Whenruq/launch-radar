// Launch Radar local server. Zero dependencies, plain Node.js.
// Serves the static dashboard in ../public so the exact same files
// can also be hosted on GitHub Pages. All data is fetched by the
// browser from the DefiLlama public API; this server only serves
// files. Built for Kiroween 2026 following .kiro/specs/launch-radar.md.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, normalize } from "node:path";

const root = dirname(fileURLToPath(import.meta.url));
const publicDir = join(root, "..", "public");
const port = process.env.PORT || 3000;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === "/") pathname = "/index.html";

    // Keep requests inside the public folder.
    const filePath = normalize(join(publicDir, pathname));
    if (!filePath.startsWith(publicDir)) {
      res.writeHead(403, { "content-type": "text/plain" });
      res.end("Forbidden");
      return;
    }

    const ext = pathname.slice(pathname.lastIndexOf("."));
    const body = await readFile(filePath);
    res.writeHead(200, { "content-type": TYPES[ext] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("Not found");
  }
});

server.listen(port, () => {
  console.log(`Launch Radar listening on http://localhost:${port}`);
});
