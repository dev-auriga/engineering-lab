import { ItemsClient } from "../items-ssr/ItemsClient";
import { Suspense } from "react";
import { API_BASE_URL } from "@/lib/api";
import { getItems } from "@lab/api-client";

async function ItemsWithData() {
    const data = await getItems({ baseUrl: API_BASE_URL, count: 50, delay: 1500 });
    return <ItemsClient apiBaseUrl={API_BASE_URL} count={50} initialData={data} />;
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