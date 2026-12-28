import { mkdir, writeFile } from "node:fs/promises";
import { ItemsResponseSchema, type ItemsResponse } from "@lab/contracts";
import { itemsDocument } from "./html";

const entryPath = "../dist/server/entry-server.js";
const { renderItems } = (await import(entryPath)) as {
  renderItems: (data: ItemsResponse) => string;
};

const response = await fetch("http://localhost:4000/items?count=50&delay=1500");
const data = ItemsResponseSchema.parse(await response.json());

const appHtml = renderItems(data);
const html = itemsDocument("SSR lab - SSG Items", appHtml, data);

await mkdir("dist/static", {recursive: true});
await writeFile("dist/static/items.html", html);
console.log("Static HTML wrote and generated at dist/static/items.html");
