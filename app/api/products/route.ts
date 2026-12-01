import { getDb, hasPostgres } from "@/db";
import { products } from "@/db/schema";
import { methodNotAllowed, withErrorHandling } from "@/lib/handle-errors";
import { mockProducts } from "@/lib/mock-data";

export const GET = withErrorHandling(async () => Response.json({ products: hasPostgres() ? await getDb().select().from(products) : mockProducts, mode: hasPostgres() ? "postgresql" : "mock" }));
export function POST() { return methodNotAllowed(["GET"]); }
