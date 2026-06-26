import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { store } from "@/lib/store";

export const Route = createFileRoute("/purchases")({
  head: () => ({ meta: [{ title: "Purchases — AgriStock" }] }),
  component: PurchasesPage,
});

function PurchasesPage() {
  const [, tick] = useState(0);
  useEffect(() => {
    const h = () => tick(n => n + 1);
    window.addEventListener("agri:change", h);
    return () => window.removeEventListener("agri:change", h);
  }, []);
  const products = store.products.list();
  const suppliers = store.suppliers.list();
  const list = store.purchases.list();
  const [form, setForm] = useState({ productId: products[0]?.id ?? "", supplierId: suppliers[0]?.id ?? "", quantity: 1, unitCost: 0 });
  const input = "w-full px-3 py-2 rounded-md border border-input bg-card focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <AppShell title="Purchase Entry">
      <div className="grid lg:grid-cols-3 gap-6">
        <form
          onSubmit={e => {
            e.preventDefault();
            if (!form.productId || !form.supplierId) return;
            store.purchases.add({ ...form, quantity: Number(form.quantity), unitCost: Number(form.unitCost), date: new Date().toISOString() });
            setForm({ ...form, quantity: 1, unitCost: 0 });
          }}
          className="bg-card border border-border rounded-xl p-5 space-y-3 h-fit"
        >
          <h3 className="font-semibold">Record purchase</h3>
          <select className={input} value={form.productId} onChange={e => setForm({ ...form, productId: e.target.value })}>
            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select className={input} value={form.supplierId} onChange={e => setForm({ ...form, supplierId: e.target.value })}>
            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input className={input} type="number" min={1} placeholder="Quantity" value={form.quantity} onChange={e => setForm({ ...form, quantity: Number(e.target.value) })} />
          <input className={input} type="number" min={0} step="0.01" placeholder="Unit cost" value={form.unitCost} onChange={e => setForm({ ...form, unitCost: Number(e.target.value) })} />
          <button className="w-full py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">Add purchase</button>
        </form>

        <div className="lg:col-span-2 bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground bg-muted/50">
              <tr><th className="px-5 py-3">Date</th><th className="px-5 py-3">Product</th><th className="px-5 py-3">Supplier</th><th className="px-5 py-3">Qty</th><th className="px-5 py-3">Unit</th><th className="px-5 py-3">Total</th></tr>
            </thead>
            <tbody>
              {list.map(p => {
                const product = products.find(x => x.id === p.productId);
                const supplier = suppliers.find(x => x.id === p.supplierId);
                return (
                  <tr key={p.id} className="border-t border-border">
                    <td className="px-5 py-3 text-muted-foreground">{new Date(p.date).toLocaleDateString()}</td>
                    <td className="px-5 py-3 font-medium">{product?.name ?? "—"}</td>
                    <td className="px-5 py-3">{supplier?.name ?? "—"}</td>
                    <td className="px-5 py-3">{p.quantity}</td>
                    <td className="px-5 py-3">₹{p.unitCost.toFixed(2)}</td>
                    <td className="px-5 py-3 font-semibold">₹{(p.quantity * p.unitCost).toFixed(2)}</td>
                  </tr>
                );
              })}
              {list.length === 0 && <tr><td colSpan={6} className="px-5 py-8 text-center text-muted-foreground">No purchases yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
