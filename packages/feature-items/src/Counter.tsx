import React, { useState } from "react";

type Props = {};

function Counter({}: Props) {
  const [count, setCount] = useState(0);
  return (
    <div>
      <h1>Counter </h1>
      <button onClick={() => setCount(count - 1)}>-</button>
      <span>{count}</span>
      <button onClick={() => setCount(count + 1)}>+</button>
    </div>
  );
}

export default Counter;
