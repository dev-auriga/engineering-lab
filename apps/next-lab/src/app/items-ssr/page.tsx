import { ItemsClient } from "./ItemsClient";
import { API_BASE_URL } from "@/lib/api";
import { getItems } from "@lab/api-client";

export default async function Page() {
  const data = await getItems({ baseUrl: API_BASE_URL, count: 50, delay: 1500 });
  return <ItemsClient apiBaseUrl={API_BASE_URL} count={50} initialData={data} />;
}

export const instant = false;