import { useEffect, useState } from "react";
import { ItemsResponseSchema, type ItemsResponse } from "@lab/contracts";
import styles from "./ItemsPage.module.css";
import Counter from "./Counter";

type Props = { apiBaseUrl: string; count?: number; delay?: number; initialData?: ItemsResponse };

type ApiState =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "success"; data: ItemsResponse };

function ItemsPage({ apiBaseUrl, count = 50, delay = 0, initialData }: Props) {
  // state: the data, an error message, the click count
  const [click, setClick] = useState(0);
  const [apiState, setApiState] = useState<ApiState>(
  initialData ? { status: "success", data: initialData } : { status: "loading" }
);

  // useEffect: fetch `${apiBaseUrl}/items?count=${count}`, then check the JSON
  //            with the schema (data from the network is a stranger: parse or safeParse?)
  useEffect(() => {
    if (initialData) return;
    const fetchData = async () => {
      try {
        const response = await fetch(
          `${apiBaseUrl}/items?count=${count}&delay=${delay}`,
        );
        // Error handling for non-200 responses
        if (!response.ok) {
          setApiState({
            status: "error",
            error: `HTTP error! status: ${response.status}`,
          });
          return;
        }
        const json = await response.json();
        // Validate the JSON against the schema
        const parsed = ItemsResponseSchema.safeParse(json);
        if (parsed.success) {
          setApiState({
            status: "success",
            data: parsed.data,
          });
        } else {
          setApiState({
            status: "error",
            error: "Invalid data format",
          });
        }
      } catch (error) {
        setApiState({
          status: "error",
          error: (error as Error).message,
        });
      }
    };
    fetchData();
  }, [apiBaseUrl, count, delay, initialData]);

  useEffect(() => {
    if (apiState.status === "success") {
      performance.mark("items-rendered");
    }
  }, [apiState.status]);

  return (
    // render: loading / error / a header with version and generatedAt / the list / the counter button

    <div className={styles.page} data-status={apiState.status}>
      <h1>Items </h1>
      <button onClick={() => setClick(click + 1)}>Clicked {click} times</button>
      <br />
      <Counter />
      {apiState.status === "loading" && (
        <>
          <p>API Status: {apiState.status}</p>
          <p style={{ color: "white" }}>Loading...</p>
        </>
      )}
      {apiState.status === "error" && (
        <>
          <p>API Status: {apiState.status}</p>
          <p style={{ color: "red" }}>Error: {apiState.error}</p>
        </>
      )}
      {apiState.status === "success" && (
        <div>
          <p>API Status: {apiState.status}</p>
          <p>Version: {apiState.data?.version}</p>
          <p>Generated At: {apiState.data?.generatedAt}</p>
          <ul>
            {apiState.data?.items.map((item) => (
              <li key={item.id}>{item.name}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export { ItemsPage };
