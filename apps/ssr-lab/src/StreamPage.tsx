import { Suspense, use } from "react";

function SlowList({ promise }: { promise: Promise<string[]> }) {
  const items = use(promise);
  return (
    <ul>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function StreamPage({
  slow,
  fast,
}: {
  slow: Promise<string[]>;
  fast: Promise<string[]>;
}) {
  return (
    <div>
      <Suspense fallback={<p>Loading both...</p>}>
        <SlowList promise={slow} />
        <SlowList promise={fast} />
      </Suspense>
    </div>
  );
  // return (
  //   <html lang="en">
  //     <head>
  //       <meta charSet="UTF-8" />
  //       <title>Streaming demo</title>
  //     </head>
  //     <body>
  //       <h1>Streaming Demo</h1>
  //       <Suspense fallback={<p>Loading list...</p>}>
  //         <SlowList promise={promise} />
  //       </Suspense>
  //     </body>
  //   </html>
  // );
}
