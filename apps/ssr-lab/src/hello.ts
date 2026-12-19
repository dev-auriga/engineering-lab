import { createElement } from "react";
import { renderToString } from "react-dom/server";

const html = renderToString(createElement("h1", null, "Hello World!"));
console.log(html)