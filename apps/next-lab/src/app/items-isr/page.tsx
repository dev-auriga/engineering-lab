import { cacheLife } from "next/cache";
import { ItemsResponseSchema } from "@lab/contracts";
import { ItemsClient } from "../items-ssr/ItemsClient";

async function getItems() {
  "use cache";
  cacheLife({ revalidate: 10, expire: 3600 });
  const response = await fetch("http://localhost:4000/items?count=50&delay=1500");
  return ItemsResponseSchema.parse(await response.json());
}

export default async function Page() {
  const data = await getItems();
  return <ItemsClient apiBaseUrl="http://localhost:4000" count={50} initialData={data} />;
}