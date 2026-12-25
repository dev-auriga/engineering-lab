import { hydrateRoot } from "react-dom/client";
import type { ItemsResponse } from "@lab/contracts";
import { ItemsPage } from "@lab/feature-items";

declare global {
  interface Window { __ITEMS__: ItemsResponse }
}

hydrateRoot(
  document.getElementById("root")!,
  <ItemsPage apiBaseUrl="http://localhost:4000" count={50} initialData={window.__ITEMS__} />
);