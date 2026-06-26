// Simple localStorage-backed store for the Smart Agri Inventory app.
// Frontend-only: data persists in the browser via localStorage. (rebuild marker)

export type Product = {
  id: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  reorderLevel: number;
  createdAt: string;
};

export type Supplier = {
  id: string;
  name: string;
  contact: string;
  email: string;
  address: string;
  createdAt: string;
};

export type Purchase = {
  id: string;
  productId: string;
  supplierId: string;
  quantity: number;
  unitCost: number;
  date: string;
};

export type Sale = {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  customer: string;
  date: string;
};

const KEYS = {
  products: "agri.products",
  suppliers: "agri.suppliers",
  purchases: "agri.purchases",
  sales: "agri.sales",
  seeded: "agri.seeded",
  auth: "agri.auth",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("agri:change", { detail: { key } }));
}

const uid = () => Math.random().toString(36).slice(2, 10);

export function seedIfNeeded() {
  if (typeof window === "undefined") return;
  if (localStorage.getItem(KEYS.seeded)) return;
  const now = new Date().toISOString();
  const products: Product[] = [
    { id: uid(), name: "Urea Fertilizer 50kg", category: "Fertilizer", unit: "bag", price: 28, reorderLevel: 20, createdAt: now },
    { id: uid(), name: "Hybrid Maize Seed", category: "Seeds", unit: "kg", price: 12, reorderLevel: 50, createdAt: now },
    { id: uid(), name: "Glyphosate Herbicide 1L", category: "Pesticide", unit: "bottle", price: 9, reorderLevel: 30, createdAt: now },
    { id: uid(), name: "Drip Irrigation Pipe 100m", category: "Equipment", unit: "roll", price: 75, reorderLevel: 10, createdAt: now },
    { id: uid(), name: "Tomato Seedling Tray", category: "Seeds", unit: "tray", price: 6, reorderLevel: 40, createdAt: now },
  ];
  const suppliers: Supplier[] = [
    { id: uid(), name: "GreenFields Co-op", contact: "+1 555 0142", email: "orders@greenfields.co", address: "Rural Rd 12, Springvale", createdAt: now },
    { id: uid(), name: "AgriSeed Traders", contact: "+1 555 0188", email: "sales@agriseed.com", address: "Market St 4, Harvestown", createdAt: now },
  ];
  const purchases: Purchase[] = [
    { id: uid(), productId: products[0].id, supplierId: suppliers[0].id, quantity: 100, unitCost: 22, date: now },
    { id: uid(), productId: products[1].id, supplierId: suppliers[1].id, quantity: 200, unitCost: 8, date: now },
    { id: uid(), productId: products[2].id, supplierId: suppliers[0].id, quantity: 60, unitCost: 6, date: now },
    { id: uid(), productId: products[3].id, supplierId: suppliers[0].id, quantity: 15, unitCost: 55, date: now },
    { id: uid(), productId: products[4].id, supplierId: suppliers[1].id, quantity: 80, unitCost: 4, date: now },
  ];
  const sales: Sale[] = [
    { id: uid(), productId: products[0].id, quantity: 85, unitPrice: 28, customer: "Hilltop Farm", date: now },
    { id: uid(), productId: products[1].id, quantity: 160, unitPrice: 12, customer: "Riverbend Estate", date: now },
    { id: uid(), productId: products[2].id, quantity: 45, unitPrice: 9, customer: "Sunrise Growers", date: now },
    { id: uid(), productId: products[4].id, quantity: 55, unitPrice: 6, customer: "Greenhouse Ltd", date: now },
  ];
  localStorage.setItem(KEYS.products, JSON.stringify(products));
  localStorage.setItem(KEYS.suppliers, JSON.stringify(suppliers));
  localStorage.setItem(KEYS.purchases, JSON.stringify(purchases));
  localStorage.setItem(KEYS.sales, JSON.stringify(sales));
  localStorage.setItem(KEYS.seeded, "1");
}

export const store = {
  products: {
    list: () => read<Product[]>(KEYS.products, []),
    add: (p: Omit<Product, "id" | "createdAt">) => {
      const list = read<Product[]>(KEYS.products, []);
      const item: Product = { ...p, id: uid(), createdAt: new Date().toISOString() };
      write(KEYS.products, [item, ...list]);
      return item;
    },
    remove: (id: string) => write(KEYS.products, read<Product[]>(KEYS.products, []).filter(x => x.id !== id)),
  },
  suppliers: {
    list: () => read<Supplier[]>(KEYS.suppliers, []),
    add: (s: Omit<Supplier, "id" | "createdAt">) => {
      const list = read<Supplier[]>(KEYS.suppliers, []);
      const item: Supplier = { ...s, id: uid(), createdAt: new Date().toISOString() };
      write(KEYS.suppliers, [item, ...list]);
      return item;
    },
    remove: (id: string) => write(KEYS.suppliers, read<Supplier[]>(KEYS.suppliers, []).filter(x => x.id !== id)),
  },
  purchases: {
    list: () => read<Purchase[]>(KEYS.purchases, []),
    add: (p: Omit<Purchase, "id">) => {
      const list = read<Purchase[]>(KEYS.purchases, []);
      const item: Purchase = { ...p, id: uid() };
      write(KEYS.purchases, [item, ...list]);
      return item;
    },
  },
  sales: {
    list: () => read<Sale[]>(KEYS.sales, []),
    add: (s: Omit<Sale, "id">) => {
      const list = read<Sale[]>(KEYS.sales, []);
      const item: Sale = { ...s, id: uid() };
      write(KEYS.sales, [item, ...list]);
      return item;
    },
  },
};

// Inventory = purchases - sales per product
export function getInventory() {
  const products = store.products.list();
  const purchases = store.purchases.list();
  const sales = store.sales.list();
  return products.map(p => {
    const inQty = purchases.filter(x => x.productId === p.id).reduce((s, x) => s + x.quantity, 0);
    const outQty = sales.filter(x => x.productId === p.id).reduce((s, x) => s + x.quantity, 0);
    const stock = inQty - outQty;
    return { product: p, stock, inQty, outQty, lowStock: stock <= p.reorderLevel };
  });
}

// Mock auth
export type AuthUser = { email: string; name: string };
export const auth = {
  current: (): AuthUser | null => read<AuthUser | null>(KEYS.auth, null),
  login: (email: string, _password: string) => {
    const user: AuthUser = { email, name: email.split("@")[0] };
    write(KEYS.auth, user);
    return user;
  },
  logout: () => {
    localStorage.removeItem(KEYS.auth);
    window.dispatchEvent(new CustomEvent("agri:change", { detail: { key: KEYS.auth } }));
  },
};
