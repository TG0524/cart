import next from "next";
import http from "http";
import { registerSocket } from "./socket";

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = http.createServer((req, res) => handle(req, res));
  const io = registerSocket(server);
  const port = process.env.PORT || 3000;
  
  server.listen(port, () => {
    console.log(`> Ready on http://localhost:${port}`);
  });
});
