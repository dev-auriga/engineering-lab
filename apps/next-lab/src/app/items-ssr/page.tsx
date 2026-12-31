import { ItemsResponseSchema } from "@lab/contracts";
import { ItemsClient } from "./ItemsClient";

export default async function Page() {
  const response = await fetch("http://localhost:4000/items?count=50&delay=1500");
  const data = ItemsResponseSchema.parse(await response.json());
  return <ItemsClient apiBaseUrl="http://localhost:4000" count={50} initialData={data} />;
}

export const instant = false;