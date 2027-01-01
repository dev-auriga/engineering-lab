import { ItemsResponseSchema } from "@lab/contracts";
import { ItemsClient } from "../items-ssr/ItemsClient";
import { Suspense } from "react";

async function ItemsWithData() {
    const response = await fetch("http://localhost:4000/items?count=50&delay=1500");
    const data = ItemsResponseSchema.parse(await response.json());
    return <ItemsClient apiBaseUrl="http://localhost:4000" count={50} initialData={data} />;
}

export default async function Page() {
    return (
        <main>
            <h1>Streamed Items (Next)</h1>
            <Suspense fallback={<p>Loading items...</p>}>
                <ItemsWithData />
            </Suspense>
        </main>
    )
}