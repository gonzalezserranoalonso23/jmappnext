export type MockProduct = {
  id: string;
  sku: string;
  name: string;
  stock: number;
  minStock: number;
  priceCents: number;
  updatedAt: string;
};

export type MockSale = {
  id: string;
  userId: string;
  paymentMethod: 'CARD' | 'CASH';
  totalCents: number;
  createdAt: string;
  items: Array<{ productId: string; quantity: number; unitPriceCents: number; totalCents: number }>;
};

export type MockPurchase = {
  id: string;
  supplierId: string | null;
  paymentMethod: 'CARD' | 'CASH';
  totalCents: number;
  createdAt: string;
  items: Array<{ productId: string; quantity: number; unitCostCents: number; totalCents: number }>;
};

const now = '2026-12-01T09:30:00-06:00';

export const mockProducts: MockProduct[] = [
  {
    id: 'product-cafe',
    sku: 'CAF-001',
    name: 'Café de altura 1kg',
    stock: 42,
    minStock: 10,
    priceCents: 18500,
    updatedAt: now,
  },
  {
    id: 'product-libreta',
    sku: 'LIB-001',
    name: 'Libreta de notas A5',
    stock: 18,
    minStock: 8,
    priceCents: 12900,
    updatedAt: now,
  },
  {
    id: 'product-taza',
    sku: 'TAZ-001',
    name: 'Taza cerámica',
    stock: 7,
    minStock: 10,
    priceCents: 9900,
    updatedAt: now,
  },
];

export const mockSales: MockSale[] = [
  {
    id: 'sale-001',
    userId: 'demo',
    paymentMethod: 'CARD',
    totalCents: 18500,
    createdAt: '2026-12-01T08:45:00-06:00',
    items: [{ productId: 'product-cafe', quantity: 1, unitPriceCents: 18500, totalCents: 18500 }],
  },
];

export const mockPurchases: MockPurchase[] = [];

export const mockAttendance: Array<{
  id: string;
  userId: string;
  attendanceDate: string;
  checkIn: string | null;
  checkOut: string | null;
  status: string;
  createdAt: string;
}> = [
  {
    id: 'attendance-001',
    userId: 'demo',
    attendanceDate: '2026-12-01',
    checkIn: '08:02',
    checkOut: null,
    status: 'PRESENT',
    createdAt: now,
  },
];

function mockId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createMockSale(input: {
  productId: string;
  quantity: number;
  paymentMethod: 'CARD' | 'CASH';
  userId: string;
}) {
  const product = mockProducts.find((item) => item.id === input.productId);
  if (!product) throw new Error('Producto no encontrado');
  if (product.stock < input.quantity) throw new Error('Stock insuficiente');
  const totalCents = product.priceCents * input.quantity;
  product.stock -= input.quantity;
  product.updatedAt = new Date().toISOString();
  const sale: MockSale = {
    id: mockId('sale'),
    userId: input.userId,
    paymentMethod: input.paymentMethod,
    totalCents,
    createdAt: new Date().toISOString(),
    items: [
      {
        productId: product.id,
        quantity: input.quantity,
        unitPriceCents: product.priceCents,
        totalCents,
      },
    ],
  };
  mockSales.unshift(sale);
  return sale;
}

export function createMockBulkSale(input: {
  items: Array<{ productId: string; quantity: number }>;
  paymentMethod: 'CARD' | 'CASH';
  userId: string;
}) {
  const productsToSell = input.items.map((item) => {
    const product = mockProducts.find((candidate) => candidate.id === item.productId);
    if (!product) throw new Error('Producto no encontrado');
    if (product.stock < item.quantity) throw new Error(`Stock insuficiente para ${product.name}`);
    return { product, quantity: item.quantity };
  });
  const items = productsToSell.map(({ product, quantity }) => ({
    productId: product.id,
    quantity,
    unitPriceCents: product.priceCents,
    totalCents: product.priceCents * quantity,
  }));
  const totalCents = items.reduce((total, item) => total + item.totalCents, 0);
  productsToSell.forEach(({ product, quantity }) => {
    product.stock -= quantity;
    product.updatedAt = new Date().toISOString();
  });
  const sale: MockSale = {
    id: mockId('sale'),
    userId: input.userId,
    paymentMethod: input.paymentMethod,
    totalCents,
    createdAt: new Date().toISOString(),
    items,
  };
  mockSales.unshift(sale);
  return sale;
}

export function createMockPurchase(input: {
  productId: string;
  quantity: number;
  unitCostCents: number;
  paymentMethod: 'CARD' | 'CASH';
  supplierId?: string | null;
  userId: string;
}) {
  const product = mockProducts.find((item) => item.id === input.productId);
  if (!product) throw new Error('Producto no encontrado');
  const totalCents = input.quantity * input.unitCostCents;
  product.stock += input.quantity;
  product.updatedAt = new Date().toISOString();
  const purchase: MockPurchase = {
    id: mockId('purchase'),
    supplierId: input.supplierId || null,
    paymentMethod: input.paymentMethod,
    totalCents,
    createdAt: new Date().toISOString(),
    items: [
      {
        productId: product.id,
        quantity: input.quantity,
        unitCostCents: input.unitCostCents,
        totalCents,
      },
    ],
  };
  mockPurchases.unshift(purchase);
  return purchase;
}

export function createMockAttendance(input: {
  userId: string;
  attendanceDate: string;
  checkIn?: string;
  checkOut?: string;
  status?: string;
}) {
  const record = {
    id: mockId('attendance'),
    userId: input.userId,
    attendanceDate: input.attendanceDate,
    checkIn: input.checkIn || null,
    checkOut: input.checkOut || null,
    status: input.status || 'PRESENT',
    createdAt: new Date().toISOString(),
  };
  mockAttendance.unshift(record);
  return record;
}
