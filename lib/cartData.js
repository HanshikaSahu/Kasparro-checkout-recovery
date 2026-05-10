export const cart = {
  items: [
    {
      id: 1,
      name: "Nike Air Max 90",
      size: "US 10",
      color: "White",
      price: 120,
      quantity: 1,
      image: "👟"
    }
  ],
  subtotal: 120,
  shippingThreshold: 150,
  shippingCost: 12.99,
  discount: 0,
  couponCodes: {
    SAVE10: 10,
    SHIPFREE: 0,
    FIRST20: 20
  }
};

export function getCartSummary(cart) {
  return `
Items: ${cart.items.map(i => `${i.name} (${i.size}, ${i.color})`).join(", ")}
Subtotal: $${cart.subtotal}
Shipping: $${cart.shippingCost} (Free above $${cart.shippingThreshold})
Coupons: ${Object.keys(cart.couponCodes).join(", ")}
`;
}