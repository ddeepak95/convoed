import { upgradeWebSocket } from "@vercel/functions";
import { WebSocketServer, type WebSocket } from "ws";
import { once } from "node:events";
function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin)) return false;
  const url = new URL(origin);
  return (
    url.host === request.headers.get("host") &&
    (url.protocol === "https:" || (process.env.NODE_ENV === "development" && url.protocol === "http:"))
  );
}

export async function voiceSocketResponse(
  request: Request,
  maxPayload: number,
  prepare: () => Promise<(socket: WebSocket) => void>,
) {
  if (request.method === "GET") {
    if (!sameOrigin(request) || request.headers.get("upgrade")?.toLowerCase() !== "websocket")
      return new Response(null, { status: 403 });
    return upgradeWebSocket(await prepare(), { maxPayload });
  }

  // next dev does not expose HTTP upgrades. Bind a single-use, short-lived loopback
  // listener to the current request's authenticated client, using the same handler.

  if (process.env.NODE_ENV !== "development" || !sameOrigin(request))
    return new Response(null, { status: 404 });
  const attach = await prepare();
  const path = "/" + crypto.randomUUID();
  const server = new WebSocketServer({
    host: "127.0.0.1",
    port: 0,
    path,
    maxPayload,
    verifyClient: (info: { origin: string }) => info.origin === request.headers.get("origin"),
  });
  const timer = setTimeout(() => server.close(), 15000);
  server.once("connection", (socket) => {
    clearTimeout(timer);
    server.close();
    attach(socket);
  });
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Local socket unavailable.");
  return Response.json({ url: "ws://127.0.0.1:" + address.port + path });
}
