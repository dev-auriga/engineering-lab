import { renderToPipeableStream, renderToString } from "react-dom/server";
import { ItemsPage } from "@lab/feature-items";
import type { ItemsResponse } from "@lab/contracts";
import { Suspense, use } from "react";
import type { Writable } from "stream";
import { ItemsContent } from "./ItemsContent";

export function renderItems(data: ItemsResponse) {
  return renderToString(
    <ItemsPage
      apiBaseUrl="http://localhost:4000"
      count={50}
      initialData={data}
    />,
  );
}

function ItemsWithData({ promise }: { promise: Promise<ItemsResponse> }) {
  const data = use(promise);
  return (
    <ItemsContent
      data={data}
    />
  );
}

function ItemsDocument({ promise }: { promise: Promise<ItemsResponse> }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <title>Streamed items</title>
        <link rel="stylesheet" href="/style.css" />
        <script type="module" src="/items-stream.js"></script>
      </head>
      <body>
        <div id="root">
          <Suspense fallback={<p>Loading items...</p>}>
            <ItemsWithData promise={promise} />
          </Suspense>
        </div>
      </body>
    </html>
  );
}

export function streamItems(
  promise: Promise<ItemsResponse>,
  onShell: (pipe: (destination: Writable) => void) => void,
) {
  const { pipe } = renderToPipeableStream(<ItemsDocument promise={promise} />, {
    onShellReady() {
      onShell(pipe);
    },
  });
}
