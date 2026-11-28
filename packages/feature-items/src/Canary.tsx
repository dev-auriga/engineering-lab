import { useEffect, useState } from "react";

export function Canary() {
  const [n] = useState(0);
  useEffect(() => {
    document.title = String(n);
  }, []);
  return null;
}