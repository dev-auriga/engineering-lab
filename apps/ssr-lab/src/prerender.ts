import { mkdir, writeFile } from "node:fs/promises";
import { ItemsResponseSchema, type ItemsResponse } from "@lab/contracts";

const entryPath = "../dist/server/entry-server.js";
const { renderItems } = (await import(entryPath)) as {
  renderItems: (data: ItemsResponse) => string;
};

const response = await fetch("http://localhost:4000/items?count=50&delay=1500");
const data = ItemsResponseSchema.parse(await response.json());

const appHtml = renderItems(data);
const html = `
    <!doctype html>
    <html lang="en">
    <head>
        <meta charset="UTF-8" />
        <title>SSR lab - Items (SSG)</title>
        <link rel="stylesheet" href="/items.css" />
    </head>
    <body>
        <div id="root">${appHtml}</div>
        <script>window.__ITEMS__ = ${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
        <script type="module" src="/items.js"></script>
    </body>
    </html>
`;

await mkdir("dist/static", {recursive: true});
await writeFile("dist/static/items.html", html);
console.log("Static HTML wrote and generated at dist/static/items.html");
