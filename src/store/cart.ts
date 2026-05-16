import { atom, computed } from "nanostores";

export type CartItem = {
  id: string;
  name: string;
  brand: string;
  size: string;
  price: number;
  quantity: number;
};

export const cartItems = atom<CartItem[]>([]);
export const cartOpen = atom<boolean>(false);

export const cartTotal = computed(cartItems, items =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0),
);

export const cartCount = computed(cartItems, items =>
  items.reduce((sum, item) => sum + item.quantity, 0),
);

export function addToCart(item: Omit<CartItem, "quantity">) {
  const current = cartItems.get();
  const existing = current.find(
    i => i.id === item.id && i.size === item.size,
  );
  if (existing) {
    cartItems.set(
      current.map(i =>
        i.id === item.id && i.size === item.size
          ? { ...i, quantity: i.quantity + 1 }
          : i,
      ),
    );
  } else {
    cartItems.set([...current, { ...item, quantity: 1 }]);
  }
}

export function removeFromCart(id: string, size: string) {
  cartItems.set(cartItems.get().filter(i => !(i.id === id && i.size === size)));
}

export function updateQuantity(id: string, size: string, qty: number) {
  if (qty <= 0) {
    removeFromCart(id, size);
    return;
  }
  cartItems.set(
    cartItems.get().map(i =>
      i.id === id && i.size === size ? { ...i, quantity: qty } : i,
    ),
  );
}

export function clearCart() {
  cartItems.set([]);
}
