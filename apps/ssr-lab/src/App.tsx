export function App({ value }: { value: number }) {
  return (
    <>
      <h1>Hello from the server</h1>
      <button onClick={() => alert("clicked")}>Click me</button>
      <p>Random number: {value}</p>
    </>
  );
}