import { Suspense } from "react";
import { hydrateRoot } from "react-dom/client";
import type { ItemsResponse } from "@lab/contracts";
import { ItemsContent } from "./ItemsContent";

declare global {
    interface Window {
        __ITEMS__: ItemsResponse
    }
}

hydrateRoot(
    document.getElementById("root")!,
    <Suspense fallback={<p>Loading Items...</p>}>
        <ItemsContent data={window.__ITEMS__}/>
    </Suspense>
)