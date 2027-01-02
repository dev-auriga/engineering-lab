import express from "express";
import { renderToString, renderToPipeableStream } from "react-dom/server";
import { App } from "./App";
import { type ItemsResponse } from "@lab/contracts";
import { itemsDocument } from "./html";
import { StreamPage } from "./StreamPage";
import type { Writable } from "node:stream";
import { ApiError, getItems } from "@lab/api-client";
import { API_BASE_URL } from "./config";

const entryPath = "../dist/server/entry-server.js";
const { renderItems, streamItems } = (await import(entryPath)) as {
  renderItems: (data: ItemsResponse) => string;
  streamItems: (
    promise: Promise<ItemsResponse>,
    onShell: (pipe: (destination: Writable) => void) => void,
  ) => void;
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
  const data = await getItems({baseUrl: API_BASE_URL, count: 50, delay: 1500});
  const appHtml = renderItems(data);
  return itemsDocument("SSR lab - ISR Items", appHtml, data);
}

app.get("/", (_req, res) => {
  const value = Math.random();
  const html = renderToString(<App value={value} />);
  res.send(
    `<!doctype html>
      <html lang="en">
        <head>
          <meta charSet="UTF-8" />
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
  try {
    const data = await getItems({baseUrl: API_BASE_URL, count: 50, delay: 1500});
    res.send(itemsDocument("SSR lab - Items", renderItems(data), data));
  }
  catch (error) {
    if (error instanceof ApiError) {
      res.status(502).send(`Items are unavailable right now (${error.kind}).`);
      return;
    }
    throw error;
  }
});

app.get("/stream-demo", (_req,res)=> {
  res.setHeader("Content-Type", "text/html; charSet=utf-8");
  res.write("<!doctype html><html><body><h1>Sent at once</h1>\n");
  setTimeout(() => {
    res.write("<p>Sent 2 seconds later</p>\n");
    res.end("</body></html>\n");
  }, 2000);
})

app.get("/stream-react", (_req, res)=> {
  // const start = Date.now();
  // const promise = new Promise<string[]>((resolve)=>{
  //    setTimeout(() => {console.log(`data ready after ${Date.now() - start} ms`);
  //    resolve(["one", "two", "three"])}, 2000);
  // });
  const delay = (ms: number, items: string[]) =>
    new Promise<string[]>((resolve) => setTimeout(() => resolve(items), ms));

  const {pipe} = renderToPipeableStream(
  // <StreamPage promise={promise}/>
  <StreamPage slow={delay(3000, ["slow"])} fast={delay(1000, ["fast"])} />
  , {
    
  onShellReady() {
      //  console.log(`shell ready after ${Date.now() - start} ms`);
      res.setHeader("Content-Type", "text/html; charSet=utf-8");
      pipe(res)
    }
  })
})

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

app.get("/stream-items", (_req, res) => {
  const promise = getItems({baseUrl: API_BASE_URL, count: 50, delay: 1500});
  streamItems(promise, (pipe) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    pipe(res);
  });
});