import { query } from "../../lib/store.mjs";
export const dynamic = "force-dynamic";
export function GET() {
  query("SELECT id FROM posts LIMIT 1");
  return Response.json({ ok: true });
}
