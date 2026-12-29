import type { ItemsResponse } from "@lab/contracts";
import { ItemsPage } from "@lab/feature-items";

export function ItemsContent({ data }: { data: ItemsResponse }) {
  const safeData = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <>
      <ItemsPage apiBaseUrl="http://localhost:4000" count={50} initialData={data} />
      <script dangerouslySetInnerHTML={{ __html: `window.__ITEMS__ = ${safeData}` }} />
    </>
  );
}