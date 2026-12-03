import { and, desc, eq, sql } from 'drizzle-orm';
import { getDb, hasPostgres } from '@/db';
import { products, sales, suppliers } from '@/db/schema';
import { mockProducts, mockSales } from '@/lib/mock-data';

export type SupplierToday = {
  id: string;
  name: string;
  orderDay: string | null;
  deliveryDay: string | null;
};

export type DashboardData = {
  metrics: unknown[];
  products: unknown[];
  sales: unknown[];
  chart: unknown[];
  today: string;
  suppliersOrderingToday: SupplierToday[];
  suppliersDeliveringToday: SupplierToday[];
  mode: string;
};

const dayAliases: Record<string, string[]> = {
  lunes: ['lunes'],
  martes: ['martes'],
  miércoles: ['miércoles', 'miercoles'],
  jueves: ['jueves'],
  viernes: ['viernes'],
  sábado: ['sábado', 'sabado'],
  domingo: ['domingo'],
};

function getTodayName() {
  return new Intl.DateTimeFormat('es-MX', {
    timeZone: 'America/Mexico_City',
    weekday: 'long',
  })
    .format(new Date())
    .toLocaleLowerCase('es-MX');
}

function getDayRegex(day: string) {
  const aliases = dayAliases[day] || [day];
  return `(^|[^[:alnum:]_])(${aliases.join('|')})([^[:alnum:]_]|$)`;
}

function getMockDashboard(): DashboardData {
  return {
    metrics: [
      { label: 'Productos', value: mockProducts.length },
      { label: 'Ventas', value: mockSales.length },
      {
        label: 'Stock total',
        value: mockProducts.reduce((total, product) => total + product.stock, 0),
      },
    ],
    products: mockProducts,
    sales: mockSales,
    chart: [],
    today: getTodayName(),
    suppliersOrderingToday: [],
    suppliersDeliveringToday: [],
    mode: 'mock',
  };
}

export async function getDashboardData(): Promise<DashboardData> {
  if (!hasPostgres()) return getMockDashboard();
  const db = getDb();
  const today = getTodayName();
  const dayRegex = getDayRegex(today);
  try {
    const [productRows, saleRows, orderingToday, deliveringToday] = await Promise.all([
      db.select().from(products).orderBy(desc(products.updatedAt)).limit(20),
      db.select().from(sales).orderBy(desc(sales.createdAt)).limit(10),
      db
        .select({
          id: suppliers.id,
          name: suppliers.name,
          orderDay: suppliers.orderDay,
          deliveryDay: suppliers.deliveryDay,
        })
        .from(suppliers)
        .where(and(eq(suppliers.isActive, true), sql`${suppliers.orderDay} ~* ${dayRegex}`))
        .orderBy(suppliers.name),
      db
        .select({
          id: suppliers.id,
          name: suppliers.name,
          orderDay: suppliers.orderDay,
          deliveryDay: suppliers.deliveryDay,
        })
        .from(suppliers)
        .where(and(eq(suppliers.isActive, true), sql`${suppliers.deliveryDay} ~* ${dayRegex}`))
        .orderBy(suppliers.name),
    ]);
    return {
      metrics: [],
      products: productRows,
      sales: saleRows,
      chart: [],
      today,
      suppliersOrderingToday: orderingToday,
      suppliersDeliveringToday: deliveringToday,
      mode: 'postgresql',
    };
  } catch {
    return getMockDashboard();
  }
}
