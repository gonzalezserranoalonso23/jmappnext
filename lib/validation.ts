import * as v from 'valibot';

export const paymentMethodSchema = v.picklist(['CARD', 'CASH']);
export const timeSchema = v.pipe(
  v.string(),
  v.regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Usa el formato HH:mm'),
);

export const scheduleSchema = v.pipe(
  v.object({
    dayOfWeek: v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(6)),
    entryTime: timeSchema,
    exitTime: timeSchema,
  }),
  v.check(
    (schedule) => schedule.entryTime < schedule.exitTime,
    'La salida debe ser después de la entrada',
  ),
);

export const userSchema = v.object({
  fullName: v.pipe(v.string(), v.trim(), v.minLength(2)),
  username: v.pipe(v.string(), v.trim(), v.minLength(3)),
  password: v.pipe(v.string(), v.minLength(8)),
  isAdmin: v.optional(v.boolean(), false),
  isScheduled: v.optional(v.boolean(), false),
  schedules: v.optional(v.array(scheduleSchema), []),
});

export const userUpdateSchema = v.object({
  fullName: v.pipe(v.string(), v.trim(), v.minLength(2)),
  username: v.pipe(v.string(), v.trim(), v.minLength(3)),
  password: v.optional(v.pipe(v.string(), v.minLength(8))),
  isAdmin: v.optional(v.boolean(), false),
  isScheduled: v.optional(v.boolean(), false),
  schedules: v.optional(v.array(scheduleSchema), []),
});

export const saleItemSchema = v.object({
  productId: v.pipe(v.string(), v.minLength(1)),
  quantity: v.pipe(v.number(), v.integer(), v.minValue(1)),
});

export const saleSchema = v.union([
  v.object({
    productId: v.pipe(v.string(), v.minLength(1)),
    quantity: v.pipe(v.number(), v.integer(), v.minValue(1)),
    paymentMethod: v.optional(paymentMethodSchema, 'CASH'),
  }),
  v.object({
    items: v.pipe(v.array(saleItemSchema), v.minLength(1)),
    paymentMethod: v.optional(paymentMethodSchema, 'CASH'),
  }),
]);

export const purchaseSchema = v.object({
  productId: v.pipe(v.string(), v.minLength(1)),
  quantity: v.pipe(v.number(), v.integer(), v.minValue(1)),
  unitCostCents: v.pipe(v.number(), v.integer(), v.minValue(0)),
  paymentMethod: v.optional(paymentMethodSchema, 'CASH'),
  supplierId: v.optional(v.nullable(v.string())),
});

export const attendanceSchema = v.object({
  userId: v.optional(v.string()),
  attendanceDate: v.pipe(v.string(), v.regex(/^\d{4}-\d{2}-\d{2}$/)),
  checkIn: v.optional(timeSchema),
  checkOut: v.optional(timeSchema),
  status: v.optional(v.string(), 'PRESENT'),
});

export const inventoryMovementSchema = v.object({
  productId: v.pipe(v.string(), v.minLength(1)),
  movementType: v.picklist(['ENTRY', 'ISSUE']),
  quantity: v.pipe(v.number(), v.integer(), v.minValue(1)),
  paymentMethod: v.optional(paymentMethodSchema, 'CASH'),
  unitPriceCents: v.pipe(v.number(), v.integer(), v.minValue(0)),
});

export const pushSubscriptionSchema = v.object({
  endpoint: v.pipe(v.string(), v.url()),
  keys: v.object({
    p256dh: v.pipe(v.string(), v.minLength(1)),
    auth: v.pipe(v.string(), v.minLength(1)),
  }),
});

export const categorySchema = v.object({
  name: v.pipe(v.string(), v.trim(), v.minLength(1)),
});

export const supplierSchema = v.object({
  name: v.pipe(v.string(), v.trim(), v.minLength(1)),
  contact: v.optional(v.nullable(v.pipe(v.string(), v.trim()))),
  phone: v.optional(v.nullable(v.pipe(v.string(), v.trim()))),
  orderDay: v.optional(v.nullable(v.pipe(v.string(), v.trim()))),
  deliveryDay: v.optional(v.nullable(v.pipe(v.string(), v.trim()))),
  isActive: v.optional(v.boolean(), true),
});

export const productSchema = v.object({
  sku: v.pipe(v.string(), v.trim(), v.minLength(1)),
  name: v.pipe(v.string(), v.trim(), v.minLength(1)),
  supplierId: v.optional(v.nullable(v.string())),
  categoryId: v.optional(v.nullable(v.string())),
  stock: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0)), 0),
  minStock: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0)), 0),
  purchasePriceCents: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0)), 0),
  priceCents: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0)), 0),
});

export function parseBody<T extends v.GenericSchema>(schema: T, body: unknown) {
  const result = v.safeParse(schema, body);
  return result.success ? result.output : null;
}
