import express from "express";
import { renderToString } from "react-dom/server";
import { App } from "./App";


const app = express();
app.use(express.static("dist/client"));

app.get("/", (_req, res) => {
  const html = renderToString(<App />);
  res.send(
    `<!doctype html>
        <html lang="en">
        <head><meta charset="UTF-8" /><title>SSR lab</title></head>
        <body><div id="root">${html}</div></body>
        <script type="module" src="/client.js"></script>
        </html>`,
  );
});

app.listen(3001, () => {
  console.log("ssr-lab on http://localhost:3001");
});
