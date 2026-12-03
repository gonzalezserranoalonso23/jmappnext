import {
  boolean,
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const movementTypeEnum = pgEnum('movement_type', ['ENTRY', 'ISSUE']);
export const paymentMethodEnum = pgEnum('payment_method', ['CARD', 'CASH']);

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  fullName: varchar('full_name', { length: 160 }).notNull(),
  username: varchar('username', { length: 80 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  isAdmin: boolean('is_admin').notNull().default(false),
  isScheduled: boolean('is_scheduled').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const pushSubscriptions = pgTable(
  'push_subscriptions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    endpoint: text('endpoint').notNull(),
    p256dh: text('p256dh').notNull(),
    auth: text('auth').notNull(),
    userAgent: text('user_agent'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    endpointUnique: uniqueIndex('push_subscriptions_endpoint_unique').on(table.endpoint),
    userIdIdx: index('push_subscriptions_user_id_idx').on(table.userId),
  }),
);

export const userSchedules = pgTable('user_schedules', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  dayOfWeek: integer('day_of_week').notNull(),
  entryTime: time('entry_time').notNull(),
  exitTime: time('exit_time').notNull(),
  isActive: boolean('is_active').notNull().default(true),
});

export const suppliers = pgTable('suppliers', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 180 }).notNull(),
  contact: varchar('contact', { length: 160 }),
  phone: varchar('phone', { length: 40 }),
  orderDay: varchar('order_day', { length: 100 }),
  deliveryDay: varchar('delivery_day', { length: 100 }),
  isActive: boolean('is_active').notNull().default(true),
});

export const categories = pgTable('categories', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
});

export const products = pgTable('products', {
  id: uuid('id').defaultRandom().primaryKey(),
  sku: varchar('sku', { length: 80 }).notNull().unique(),
  name: varchar('name', { length: 180 }).notNull(),
  supplierId: uuid('supplier_id').references(() => suppliers.id, { onDelete: 'set null' }),
  categoryId: uuid('category_id').references(() => categories.id, { onDelete: 'set null' }),
  stock: integer('stock').notNull().default(0),
  minStock: integer('min_stock').notNull().default(0),
  purchasePriceCents: integer('purchase_price_cents').notNull().default(0),
  priceCents: integer('price_cents').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const sales = pgTable('sales', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  paymentMethod: paymentMethodEnum('payment_method').notNull().default('CASH'),
  subtotalCents: integer('subtotal_cents').notNull().default(0),
  totalCents: integer('total_cents').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const saleItems = pgTable(
  'sale_items',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    saleId: uuid('sale_id')
      .notNull()
      .references(() => sales.id, { onDelete: 'cascade' }),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id),
    quantity: integer('quantity').notNull(),
    unitPriceCents: integer('unit_price_cents').notNull(),
    totalCents: integer('total_cents').notNull(),
  },
  (table) => ({
    quantityPositiveCheck: check('sale_items_quantity_positive_check', sql`${table.quantity} > 0`),
    pricesNonNegativeCheck: check(
      'sale_items_prices_non_negative_check',
      sql`${table.unitPriceCents} >= 0 AND ${table.totalCents} >= 0`,
    ),
  }),
);

export const attendance = pgTable('attendance', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  attendanceDate: date('attendance_date').notNull(),
  checkIn: time('check_in'),
  checkOut: time('check_out'),
  status: varchar('status', { length: 30 }).notNull().default('PRESENT'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const purchases = pgTable('purchases', {
  id: uuid('id').defaultRandom().primaryKey(),
  supplierId: uuid('supplier_id').references(() => suppliers.id, { onDelete: 'set null' }),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  paymentMethod: paymentMethodEnum('payment_method').notNull().default('CASH'),
  subtotalCents: integer('subtotal_cents').notNull().default(0),
  totalCents: integer('total_cents').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const purchaseItems = pgTable(
  'purchase_items',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    purchaseId: uuid('purchase_id')
      .notNull()
      .references(() => purchases.id, { onDelete: 'cascade' }),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id),
    quantity: integer('quantity').notNull(),
    unitCostCents: integer('unit_cost_cents').notNull(),
    totalCents: integer('total_cents').notNull(),
  },
  (table) => ({
    quantityPositiveCheck: check(
      'purchase_items_quantity_positive_check',
      sql`${table.quantity} > 0`,
    ),
    costsNonNegativeCheck: check(
      'purchase_items_costs_non_negative_check',
      sql`${table.unitCostCents} >= 0 AND ${table.totalCents} >= 0`,
    ),
  }),
);

export const inventoryMovements = pgTable(
  'inventory_movements',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id),
    movementType: movementTypeEnum('movement_type').notNull(),
    paymentMethod: paymentMethodEnum('payment_method').notNull(),
    quantity: integer('quantity').notNull(),
    unitPriceCents: integer('unit_price_cents').notNull().default(0),
    totalCents: integer('total_cents').notNull().default(0),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    productCreatedAtIdx: index('inventory_movements_product_created_at_idx').on(
      table.productId,
      table.createdAt,
    ),
    movementTypeIdx: index('inventory_movements_type_idx').on(table.movementType),
    quantityPositiveCheck: check(
      'inventory_movements_quantity_positive_check',
      sql`${table.quantity} > 0`,
    ),
    pricesNonNegativeCheck: check(
      'inventory_movements_prices_non_negative_check',
      sql`${table.unitPriceCents} >= 0 AND ${table.totalCents} >= 0`,
    ),
  }),
);
