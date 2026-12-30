import { adminRequest } from "../api/client.ts";
import {
  encodeId,
  isRecord,
  readList,
  readMoney,
  readNullableMoney,
  readNullableString,
  readNumber,
  readString,
  unexpected,
  withQuery,
} from "../api/parse.ts";

export type OrderPerson = {
  publicId: string;
  name: string | null;
  phone: string;
};

export type OrderItem = {
  dishId: string | null;
  nameAr: string;
  unitPrice: string;
  quantity: number;
  lineTotal: string;
  notes: string | null;
};

export type OrderDelivery = {
  status: string | null;
  assignedAt: string | null;
  pickedUpAt: string | null;
  deliveredAt: string | null;
  driver: OrderPerson | null;
};

export type AdminOrder = {
  publicId: string;
  orderNumber: string;
  status: string;
  orderType: string | null;
  scheduledFor: string | null;
  deliveryMode: string | null;
  paymentMethod: string | null;
  subtotal: string;
  discount: string;
  kitchenPayable: string;
  deliveryFee: string;
  total: string;
  commissionAmount: string | null;
  customerNotes: string | null;
  estimatedReadyAt: string | null;
  placedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  delivery: OrderDelivery | null;
  address: Record<string, unknown> | null;
  kitchen: { publicId: string; nameAr: string } | null;
  items: OrderItem[];
  customer: OrderPerson | null;
};

export type OrderFilters = {
  status?: string;
  orderType?: string;
  deliveryStatus?: string;
  deliveryMode?: string;
  kitchenId?: string;
  customerId?: string;
  from?: string;
  to?: string;
  q?: string;
};

function parsePerson(value: unknown): OrderPerson | null {
  if (value === null || value === undefined) return null;
  if (!isRecord(value)) unexpected();
  return {
    publicId: readString(value.public_id),
    name: readNullableString(value.name),
    phone: readString(value.phone),
  };
}

function parseItem(value: unknown): OrderItem {
  if (!isRecord(value)) unexpected();
  return {
    dishId: readNullableString(value.dish_id),
    nameAr: readString(value.name_ar),
    unitPrice: readMoney(value.unit_price),
    quantity: readNumber(value.quantity),
    lineTotal: readMoney(value.line_total),
    notes: readNullableString(value.notes),
  };
}

function parseDelivery(value: unknown): OrderDelivery | null {
  if (value === null || value === undefined) return null;
  if (!isRecord(value)) unexpected();
  return {
    status: readNullableString(value.status),
    assignedAt: readNullableString(value.assigned_at),
    pickedUpAt: readNullableString(value.picked_up_at),
    deliveredAt: readNullableString(value.delivered_at),
    driver: parsePerson(value.driver),
  };
}

export function parseOrder(value: unknown): AdminOrder {
  if (!isRecord(value)) unexpected();
  const kitchen = value.kitchen;
  return {
    publicId: readString(value.public_id),
    orderNumber: readString(value.order_number),
    status: readString(value.status),
    orderType: readNullableString(value.order_type),
    scheduledFor: readNullableString(value.scheduled_for),
    deliveryMode: readNullableString(value.delivery_mode),
    paymentMethod: readNullableString(value.payment_method),
    subtotal: readMoney(value.subtotal),
    discount: readMoney(value.discount),
    kitchenPayable: readMoney(value.kitchen_payable),
    deliveryFee: readMoney(value.delivery_fee),
    total: readMoney(value.total),
    commissionAmount: readNullableMoney(value.commission_amount),
    customerNotes: readNullableString(value.customer_notes),
    estimatedReadyAt: readNullableString(value.estimated_ready_at),
    placedAt: readNullableString(value.placed_at),
    deliveredAt: readNullableString(value.delivered_at),
    cancelledAt: readNullableString(value.cancelled_at),
    delivery: parseDelivery(value.delivery),
    address: isRecord(value.address) ? value.address : null,
    kitchen:
      kitchen === null || kitchen === undefined
        ? null
        : isRecord(kitchen)
          ? { publicId: readString(kitchen.public_id), nameAr: readString(kitchen.name_ar) }
          : unexpected(),
    items: Array.isArray(value.items) ? value.items.map(parseItem) : [],
    customer: parsePerson(value.customer),
  };
}

export function ordersPath(filters: OrderFilters): string {
  return withQuery("/admin/orders", {
    status: filters.status,
    order_type: filters.orderType,
    delivery_status: filters.deliveryStatus,
    delivery_mode: filters.deliveryMode,
    kitchen_id: filters.kitchenId,
    customer_id: filters.customerId,
    from: filters.from,
    to: filters.to,
    q: filters.q,
  });
}

export async function fetchOrders(filters: OrderFilters, signal?: AbortSignal): Promise<AdminOrder[]> {
  return readList(await adminRequest(ordersPath(filters), { signal })).map(parseOrder);
}

export async function fetchOrder(publicId: string, signal?: AbortSignal): Promise<AdminOrder> {
  return parseOrder(await adminRequest(`/admin/orders/${encodeId(publicId)}`, { signal }));
}
