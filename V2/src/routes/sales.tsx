import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { getInventory, store } from "@/lib/store";

export const Route = createFileRoute("/sales")({
  head: () => ({ meta: [{ title: "Sales — AgriStock" }] }),
  component: SalesPage,
});

function SalesPage() {
  const [, tick] = useState(0);
  useEffect(() => {
    const h = () => tick(n => n + 1);
    window.addEventListener("agri:change", h);
    return () => window.removeEventListener("agri:change", h);
  }, []);
  const products = store.products.list();
  const list = store.sales.list();
  const inv = getInventory();
  const [form, setForm] = useState({ productId: products[0]?.id ?? "", quantity: 1, unitPrice: products[0]?.price ?? 0, customer: "" });
  const [error, setError] = useState("");
  const input = "w-full px-3 py-2 rounded-md border border-input bg-card focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <AppShell title="Sales Entry">
      <div className="grid lg:grid-cols-3 gap-6">
        <form
          onSubmit={e => {
            e.preventDefault();
            setError("");
            const stock = inv.find(i => i.product.id === form.productId)?.stock ?? 0;
            if (form.quantity > stock) { setError(`Only ${stock} in stock.`); return; }
            store.sales.add({ ...form, quantity: Number(form.quantity), unitPrice: Number(form.unitPrice), date: new Date().toISOString() });
            setForm({ ...form, quantity: 1, customer: "" });
          }}
          className="bg-card border border-border rounded-xl p-5 space-y-3 h-fit"
        >
          <h3 className="font-semibold">Record sale</h3>
          <select
            className={input}
            value={form.productId}
            onChange={e => {
              const p = products.find(x => x.id === e.target.value);
              setForm({ ...form, productId: e.target.value, unitPrice: p?.price ?? 0 });
            }}
          >
            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input className={input} placeholder="Customer" value={form.customer} onChange={e => setForm({ ...form, customer: e.target.value })} />
          <input className={input} type="number" min={1} placeholder="Quantity" value={form.quantity} onChange={e => setForm({ ...form, quantity: Number(e.target.value) })} />
          <input className={input} type="number" min={0} step="0.01" placeholder="Unit price" value={form.unitPrice} onChange={e => setForm({ ...form, unitPrice: Number(e.target.value) })} />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button className="w-full py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">Add sale</button>
        </form>

        <div className="lg:col-span-2 bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground bg-muted/50">
              <tr><th className="px-5 py-3">Date</th><th className="px-5 py-3">Product</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Qty</th><th className="px-5 py-3">Price</th><th className="px-5 py-3">Total</th></tr>
            </thead>
            <tbody>
              {list.map(s => {
                const product = products.find(x => x.id === s.productId);
                return (
                  <tr key={s.id} className="border-t border-border">
                    <td className="px-5 py-3 text-muted-foreground">{new Date(s.date).toLocaleDateString()}</td>
                    <td className="px-5 py-3 font-medium">{product?.name ?? "—"}</td>
                    <td className="px-5 py-3">{s.customer || "—"}</td>
                    <td className="px-5 py-3">{s.quantity}</td>
                    <td className="px-5 py-3">₹{s.unitPrice.toFixed(2)}</td>
                    <td className="px-5 py-3 font-semibold">₹{(s.quantity * s.unitPrice).toFixed(2)}</td>
                  </tr>
                );
              })}
              {list.length === 0 && <tr><td colSpan={6} className="px-5 py-8 text-center text-muted-foreground">No sales yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
