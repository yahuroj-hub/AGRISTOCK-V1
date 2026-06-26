import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { store } from "@/lib/store";
import { Trash2 } from "lucide-react";

export const Route = createFileRoute("/suppliers")({
  head: () => ({ meta: [{ title: "Suppliers — AgriStock" }] }),
  component: SuppliersPage,
});

function SuppliersPage() {
  const [, tick] = useState(0);
  useEffect(() => {
    const h = () => tick(n => n + 1);
    window.addEventListener("agri:change", h);
    return () => window.removeEventListener("agri:change", h);
  }, []);
  const [form, setForm] = useState({ name: "", contact: "", email: "", address: "" });
  const list = store.suppliers.list();
  const input = "w-full px-3 py-2 rounded-md border border-input bg-card focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <AppShell title="Suppliers">
      <div className="grid lg:grid-cols-3 gap-6">
        <form
          onSubmit={e => {
            e.preventDefault();
            if (!form.name.trim()) return;
            store.suppliers.add(form);
            setForm({ name: "", contact: "", email: "", address: "" });
          }}
          className="bg-card border border-border rounded-xl p-5 space-y-3 h-fit"
        >
          <h3 className="font-semibold">Add supplier</h3>
          <input className={input} placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          <input className={input} placeholder="Contact number" value={form.contact} onChange={e => setForm({ ...form, contact: e.target.value })} />
          <input className={input} placeholder="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          <input className={input} placeholder="Address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
          <button className="w-full py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">Add supplier</button>
        </form>

        <div className="lg:col-span-2 bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground bg-muted/50">
              <tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Contact</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Address</th><th></th></tr>
            </thead>
            <tbody>
              {list.map(s => (
                <tr key={s.id} className="border-t border-border">
                  <td className="px-5 py-3 font-medium">{s.name}</td>
                  <td className="px-5 py-3">{s.contact}</td>
                  <td className="px-5 py-3 text-muted-foreground">{s.email}</td>
                  <td className="px-5 py-3 text-muted-foreground">{s.address}</td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => { if (confirm("Delete supplier?")) store.suppliers.remove(s.id); }} className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={5} className="px-5 py-8 text-center text-muted-foreground">No suppliers yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
