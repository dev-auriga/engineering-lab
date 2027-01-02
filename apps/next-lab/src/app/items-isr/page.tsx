import { cacheLife } from "next/cache";
import { ItemsClient } from "../items-ssr/ItemsClient";
import { API_BASE_URL } from "@/lib/api";
import { getItems as getApiItems} from "@lab/api-client";

async function getItems() {
  "use cache";
  cacheLife({ revalidate: 10, expire: 3600 });
  return await getApiItems({ baseUrl: API_BASE_URL, count: 50, delay: 1500 });
}

export default async function Page() {
  const data = await getItems();
  return <ItemsClient apiBaseUrl={API_BASE_URL} count={50} initialData={data} />;
}