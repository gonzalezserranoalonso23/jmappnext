import { getDb, hasPostgres } from "@/db";
import { products } from "@/db/schema";
import { methodNotAllowed, withErrorHandling } from "@/lib/handle-errors";

export const GET = withErrorHandling(async () => Response.json({ products: hasPostgres() ? await getDb().select().from(products) : [] }));
export function POST() { return methodNotAllowed(["GET"]); }
