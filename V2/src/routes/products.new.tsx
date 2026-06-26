import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { store } from "@/lib/store";

export const Route = createFileRoute("/products/new")({
  head: () => ({ meta: [{ title: "Add Product — AgriStock" }] }),
  component: AddProduct,
});

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function AddProduct() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", category: "Fertilizer", unit: "bag", price: 0, reorderLevel: 10 });

  const input = "w-full px-3 py-2 rounded-md border border-input bg-card focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <AppShell title="Add Product">
      <form
        onSubmit={e => {
          e.preventDefault();
          if (!form.name.trim()) return;
          store.products.add({ ...form, price: Number(form.price), reorderLevel: Number(form.reorderLevel) });
          navigate({ to: "/inventory" });
        }}
        className="max-w-2xl bg-card border border-border rounded-xl p-6 space-y-4"
      >
        <Field label="Product name">
          <input className={input} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. NPK Fertilizer 25kg" required />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Category">
            <select className={input} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
              {["Fertilizer", "Seeds", "Pesticide", "Equipment", "Feed", "Other"].map(c => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Unit">
            <select className={input} value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
              {["bag", "kg", "liter", "bottle", "tray", "roll", "unit"].map(c => <option key={c}>{c}</option>)}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Selling price (₹)">
            <input type="number" min={0} step="0.01" className={input} value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} />
          </Field>
          <Field label="Reorder level">
            <input type="number" min={0} className={input} value={form.reorderLevel} onChange={e => setForm({ ...form, reorderLevel: Number(e.target.value) })} />
          </Field>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={() => navigate({ to: "/inventory" })} className="px-4 py-2 rounded-md border border-input">Cancel</button>
          <button type="submit" className="px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">Save product</button>
        </div>
      </form>
    </AppShell>
  );
}
