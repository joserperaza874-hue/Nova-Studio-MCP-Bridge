
import express from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

const app = express();
app.use(express.json());

const API_KEY = process.env.MCP_KEY;

const server = new McpServer({
  name: "Nova Studio MCP Bridge",
  version: "1.0.0"
});

server.tool(
  "ping",
  "Comprueba la conexión con Nova Studio",
  {},
  async () => ({
    content: [{
      type: "text",
      text: "¡Nova Studio MCP está funcionando!"
    }]
  })
);

app.post("/mcp", async (req, res) => {
  if (!API_KEY || req.headers.authorization !== `Bearer ${API_KEY}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined
  });

  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});

app.get("/", (req, res) => {
  res.send("Nova Studio MCP Bridge is running");
});

app.listen(process.env.PORT || 3000, "0.0.0.0", () => {
  console.log("Nova Studio MCP Bridge started");
});
