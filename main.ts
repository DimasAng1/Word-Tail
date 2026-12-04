// Word Tail — entrypoint (Node 22)
// Serves the self-contained game in index.html on $PORT (default 3000).
// No build step, no dependencies, no network needed to play.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)));
const port = Number(process.env.PORT ?? 3000);

const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

const server = createServer(async (req, res) => {
  try {
    const path = normalize(join(root, decodeURIComponent(req.url ?? "/").split("?")[0]));
    if (!path.startsWith(root)) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    const file = path.endsWith("/") ? join(path, "index.html") : path;
    const data = await readFile(file);
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    res.end(data);
  } catch {
    try {
      const data = await readFile(join(root, "index.html"));
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(data);
    } catch {
      res.writeHead(404).end("Not found");
    }
  }
});

server.listen(port, () => {
  console.log(`Word Tail is running at http://localhost:${port}`);
});
