export const dynamic = "force-static";

export function GET() {
  // In static export mode, backend connectivity is assumed healthy.
  // Live check only works when running a Node.js server locally.
  return Response.json({ status: "online" });
}
