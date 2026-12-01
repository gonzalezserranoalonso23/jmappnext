import { desc } from "drizzle-orm";
import { getDb, hasPostgres } from "@/db";
import { products, sales } from "@/db/schema";
import { mockProducts, mockSales } from "@/lib/mock-data";

export type DashboardData = { metrics: unknown[]; products: unknown[]; sales: unknown[]; chart: unknown[]; mode: string };

function getMockDashboard(): DashboardData {
  return { metrics: [{ label: "Productos", value: mockProducts.length }, { label: "Ventas", value: mockSales.length }, { label: "Stock total", value: mockProducts.reduce((total, product) => total + product.stock, 0) }], products: mockProducts, sales: mockSales, chart: [], mode: "mock" };
}

export async function getDashboardData(): Promise<DashboardData> {
  if (!hasPostgres()) return getMockDashboard();
  const db = getDb();
  try {
    const [productRows, saleRows] = await Promise.all([
      db.select().from(products).orderBy(desc(products.updatedAt)).limit(20),
      db.select().from(sales).orderBy(desc(sales.createdAt)).limit(10),
    ]);
    return { metrics: [], products: productRows, sales: saleRows, chart: [], mode: "postgresql" };
  } catch {
    return getMockDashboard();
  }
}
