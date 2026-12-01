import { desc } from "drizzle-orm";
import { getDb, hasPostgres } from "@/db";
import { products, sales } from "@/db/schema";

export type DashboardData = { metrics: unknown[]; products: unknown[]; sales: unknown[]; chart: unknown[]; mode: string };

export async function getDashboardData(): Promise<DashboardData> {
  if (!hasPostgres()) return { metrics: [], products: [], sales: [], chart: [], mode: "empty" };
  const db = getDb();
  const [productRows, saleRows] = await Promise.all([
    db.select().from(products).orderBy(desc(products.updatedAt)).limit(20),
    db.select().from(sales).orderBy(desc(sales.createdAt)).limit(10),
  ]);
  return { metrics: [], products: productRows, sales: saleRows, chart: [], mode: "postgresql" };
}
