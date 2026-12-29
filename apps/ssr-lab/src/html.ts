import type { ItemsResponse } from "@lab/contracts";

export function itemsDocument(title: string, appHtml: string, data: ItemsResponse) {
  const safeData = JSON.stringify(data).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${title}</title>
    <link rel="stylesheet" href="/style.css" />
  </head>
  <body>
    <div id="root">${appHtml}</div>
    <script>window.__ITEMS__ = ${safeData}</script>
    <script type="module" src="/items.js"></script>
  </body>
</html>`;
}