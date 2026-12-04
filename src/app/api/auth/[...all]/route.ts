import { authHandler } from "@/server/convex";

const unavailable = () => Response.json({ error: "Convex non configuré" }, { status: 503 });

export const GET = (req: Request) => (authHandler ? authHandler.GET(req) : unavailable());
export const POST = (req: Request) => (authHandler ? authHandler.POST(req) : unavailable());
