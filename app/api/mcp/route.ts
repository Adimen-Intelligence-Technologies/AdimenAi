import { createHash, timingSafeEqual } from "crypto";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createMcpServer } from "@/lib/mcp/server";

/**
 * MCP server to edit the site's content from Claude (texts, contact details, projects).
 *
 * Connector URL: https://www.adimenai.com/api/mcp?token=<token>
 * (or send `Authorization: Bearer <token>`). Valid tokens: MCP_TOKENS env var,
 * comma-separated, so each person/team can get one and it can be revoked alone.
 *
 * Stateless: every request builds its own server + transport (fine on serverless).
 */
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function isAuthorized(request: Request): boolean {
  const tokens = (process.env.MCP_TOKENS ?? "")
    .split(",")
    .map((token) => token.trim())
    .filter((token) => token.length >= 24);
  if (tokens.length === 0) return false;

  const header = request.headers.get("authorization") ?? "";
  const provided = header.toLowerCase().startsWith("bearer ")
    ? header.slice(7).trim()
    : new URL(request.url).searchParams.get("token") ?? "";
  if (!provided) return false;

  // Compare hashes so the comparison is constant-time regardless of length.
  const providedDigest = digest(provided);
  return tokens.some((token) => timingSafeEqual(digest(token), providedDigest));
}

async function handle(request: Request): Promise<Response> {
  if (!isAuthorized(request)) {
    return Response.json(
      { jsonrpc: "2.0", error: { code: -32001, message: "Unauthorized" }, id: null },
      { status: 401 },
    );
  }
  if (!process.env.MONGODB_URI) {
    return Response.json(
      { jsonrpc: "2.0", error: { code: -32603, message: "MONGODB_URI is not configured" }, id: null },
      { status: 503 },
    );
  }

  const server = createMcpServer({ origin: new URL(request.url).origin });
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined, // stateless
    enableJsonResponse: true,
  });
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    await server.close();
  }
}

export { handle as GET, handle as POST, handle as DELETE };
