import { mkdir, writeFile } from "node:fs/promises";
import { type ItemsResponse } from "@lab/contracts";
import { itemsDocument } from "./html";
import { getItems } from "@lab/api-client";
import { API_BASE_URL } from "./config";

const entryPath = "../dist/server/entry-server.js";
const { renderItems } = (await import(entryPath)) as {
  renderItems: (data: ItemsResponse) => string;
};

const data = await getItems({baseUrl: API_BASE_URL, count: 50, delay: 1500});

const appHtml = renderItems(data);
const html = itemsDocument("SSR lab - SSG Items", appHtml, data);

await mkdir("dist/static", {recursive: true});
await writeFile("dist/static/items.html", html);
console.log("Static HTML wrote and generated at dist/static/items.html");
