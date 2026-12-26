import { describe, expect, it } from "vitest";
import { toDarnaOrder } from "../../convex/darnaOrders";

const order = {
  number: "CZ26-1001",
  token: "secret",
  createdAt: 1798250000000,
  customer: { name: "Test Client", phone: "+212600000000", city: "Rabat", zoneId: "rabat", address: "1 rue Test", notes: "Après 18h" },
  items: [
    { name: "Four", sku: "FOUR-1", slug: "four", image: "", unitPrice: 1990, qty: 2 },
    { name: "Hotte", sku: "HOT-1", slug: "hotte", image: "", unitPrice: 1000, qty: 1 },
  ],
  subtotal: 4980,
  discount: 100,
  deliveryFee: 40,
  total: 4920,
  paymentMethod: "cod" as const,
};

describe("toDarnaOrder", () => {
  it("maps the order to the Electro Darna body, without internal fields", () => {
    expect(toDarnaOrder(order)).toStrictEqual({
      number: "CZ26-1001",
      createdAt: 1798250000000,
      customer: { name: "Test Client", phone: "+212600000000", city: "Rabat", address: "1 rue Test", note: "Après 18h" },
      items: [
        { name: "Four", sku: "FOUR-1", quantity: 2, unitPrice: 1990, lineTotal: 3980 },
        { name: "Hotte", sku: "HOT-1", quantity: 1, unitPrice: 1000, lineTotal: 1000 },
      ],
      subtotal: 4980,
      discount: 100,
      deliveryFee: 40,
      total: 4920,
      paymentMethod: "cod",
    });
  });

  it("leaves the note out when the customer wrote none", () => {
    expect(toDarnaOrder({ ...order, customer: { ...order.customer, notes: undefined } }).customer).not.toHaveProperty("note");
  });
});
