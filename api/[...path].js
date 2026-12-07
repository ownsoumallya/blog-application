import jsonServer from "json-server";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const seed = require("../db.json");
const server = jsonServer.create();
const router = jsonServer.router(structuredClone(seed));

server.use(jsonServer.defaults());
server.use(jsonServer.bodyParser);
server.use((req, res, next) => {
  const content = req.body?.content;
  if (typeof content === "string" && content.trim().split(/\s+/).filter(Boolean).length > 1000) {
    return res.status(400).json({ message: "Post content cannot exceed 1,000 words." });
  }
  next();
});
server.use(router);

export default function handler(req, res) {
  req.url = (req.url || "/api/blogs").replace(/^\/api(?=\/|$)/, "") || "/";
  return server(req, res);
}
