export type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  stock: number;
  minStock: number;
  price: number;
  status: "healthy" | "low" | "out";
  updatedAt: string;
};

export type Sale = {
  id: string;
  product: string;
  sku: string;
  quantity: number;
  total: number;
  channel: "Tienda" | "Online" | "Mayoreo";
  createdAt: string;
};

export type DashboardData = {
  metrics: { label: string; value: string; delta: string; direction: "up" | "down"; note: string }[];
  products: Product[];
  sales: Sale[];
  chart: { day: string; sales: number; orders: number }[];
};
