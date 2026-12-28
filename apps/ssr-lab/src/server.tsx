import express from "express";
import { renderToString } from "react-dom/server";
import { App } from "./App";
import { ItemsResponseSchema, type ItemsResponse } from "@lab/contracts";

const entryPath = "../dist/server/entry-server.js";
const { renderItems } = (await import(entryPath)) as {
  renderItems: (data: ItemsResponse) => string;
};

const REVALIDATE_MS = 10_000;
let cache: { html: string; builtAt: number } | null = null;
let regenerating: Promise<void> | null = null;

function regenerate() {
  if (regenerating) return;
  regenerating = buildItemHtml()
    .then((html) => {
      cache = { html, builtAt: Date.now() };
    })
    .catch((error) => {
      console.error("ISR regeneration failed", error);
    })
    .finally(() => {
      regenerating = null;
    });
}

const app = express();
app.use(express.static("dist/client"));

async function buildItemHtml() {
  const response = await fetch(
    "http://localhost:4000/items?count=50&delay=1500",
  );
  const data = ItemsResponseSchema.parse(await response.json());
  const appHtml = renderItems(data);
  return `
    <!doctype html>
    <html lang="en">
    <head>
        <meta charset="UTF-8" />
        <title>SSR lab - Items (ISR)</title>
        <link rel="stylesheet" href="/items.css" />
    </head>
    <body>
        <div id="root">${appHtml}</div>
        <script>window.__ITEMS__ = ${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
        <script type="module" src="/items.js"></script>
    </body>
    </html>
  `;
}

app.get("/", (_req, res) => {
  const value = Math.random();
  const html = renderToString(<App value={value} />);
  res.send(
    `<!doctype html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <title>SSR lab</title>
        </head>
        <body><div id="root">${html}</div>
          <script>window.__INITIAL__ = ${JSON.stringify({ value })}</script>
          <script type="module" src="/client.js"></script>
        </body>
      </html>`,
  );
});

app.get("/items", async (_req, res) => {
  const response = await fetch(
    "http://localhost:4000/items?count=50&delay=1500",
  );
  const parsed = ItemsResponseSchema.safeParse(await response.json());
  if (!parsed.success) {
    res
      .status(502)
      .json({ error: "Invalid data from API", issues: parsed.error.issues });
    return;
  }
  const html = renderItems(parsed.data);
  res.send(
    `<!doctype html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <title>SSR lab - Items</title>
          <link rel="stylesheet" href="/items.css" />
        </head>
        <body><div id="root">${html}</div>
          <script>window.__ITEMS__ = ${JSON.stringify(parsed.data).replace(/</g, "\\u003c")}</script>
          <script type="module" src="/items.js"></script>
        </body>
      </html>`,
  );
});

app.listen(3001, () => {
  console.log("ssr-lab on http://localhost:3001");
});

app.get("/static-items", (_req, res) => {
  res.sendFile("items.html", { root: "dist/static" });
});

app.get("/isr-items", async (_req, res) => {
  if (!cache) {
    cache = {
      html: await buildItemHtml(),
      builtAt: Date.now(),
    };
    res.setHeader("X-Cache", "MISS");
  } else if (Date.now() - cache.builtAt > REVALIDATE_MS) {
    regenerate();
    res.setHeader("X-Cache", "STALE");
  } else {
    res.setHeader("X-Cache", "HIT");
  }
  res.send(cache.html);
});
