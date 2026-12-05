"use client";

// GTM DataLayer Event Dispatcher
export const sendGTMEvent = (eventData: Record<string, any>) => {
  if (typeof window !== "undefined") {
    (window as any).dataLayer = (window as any).dataLayer || [];
    (window as any).dataLayer.push({ ecommerce: null }); // Clear previous ecommerce object
    (window as any).dataLayer.push(eventData);
    console.log("[GTM DataLayer]", eventData);
  }
};

export const trackViewItem = (product: {
  id: string;
  name: string;
  price: number;
  category: string;
}) => {
  sendGTMEvent({
    event: "view_item",
    ecommerce: {
      currency: "BDT",
      value: product.price,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          price: product.price,
          item_category: product.category,
          quantity: 1,
        },
      ],
    },
  });
};

export const trackAddToCart = (item: {
  id: string;
  name: string;
  price: number;
  category: string;
  quantity: number;
  size?: string;
}) => {
  sendGTMEvent({
    event: "add_to_cart",
    ecommerce: {
      currency: "BDT",
      value: item.price * item.quantity,
      items: [
        {
          item_id: item.id,
          item_name: item.name,
          price: item.price,
          item_category: item.category,
          item_variant: item.size,
          quantity: item.quantity,
        },
      ],
    },
  });
};

export const trackBeginCheckout = (value: number, items: any[]) => {
  sendGTMEvent({
    event: "begin_checkout",
    ecommerce: {
      currency: "BDT",
      value: value,
      items: items.map((i) => ({
        item_id: i.id,
        item_name: i.name,
        price: i.price,
        quantity: i.quantity || 1,
      })),
    },
  });
};

export const trackPurchase = (order: {
  orderNumber: string;
  totalAmount: number;
  advanceAmount: number;
  items: any[];
}) => {
  sendGTMEvent({
    event: "purchase",
    ecommerce: {
      transaction_id: order.orderNumber,
      currency: "BDT",
      value: order.totalAmount,
      advance_paid: order.advanceAmount,
      items: order.items.map((i) => ({
        item_id: i.id || i.productId,
        item_name: i.name || i.productName,
        price: i.price,
        quantity: i.quantity || 1,
      })),
    },
  });
};
