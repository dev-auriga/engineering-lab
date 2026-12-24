import { renderToString } from "react-dom/server";
import { ItemsPage } from "@lab/feature-items";
import type { ItemsResponse } from "@lab/contracts";

export function renderItems(data: ItemsResponse) {
  return renderToString(<ItemsPage apiBaseUrl="http://localhost:4000" count={50} initialData={data}/>);
}