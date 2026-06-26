import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { getInventory, store } from "@/lib/store";
import { AlertTriangle, Package, IndianRupee, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — AgriStock" }] }),
  component: Dashboard,
});

function useTick() {
  const [, set] = useState(0);
  useEffect(() => {
    const h = () => set(n => n + 1);
    window.addEventListener("agri:change", h);
    return () => window.removeEventListener("agri:change", h);
  }, []);
}

function Dashboard() {
  useTick();
  const inv = getInventory();
  const sales = store.sales.list();
  const purchases = store.purchases.list();
  const lowStock = inv.filter(i => i.lowStock);
  const totalRevenue = sales.reduce((s, x) => s + x.quantity * x.unitPrice, 0);
  const totalSpend = purchases.reduce((s, x) => s + x.quantity * x.unitCost, 0);
  const totalUnits = inv.reduce((s, x) => s + Math.max(0, x.stock), 0);

  const stats = [
    { label: "Products tracked", value: inv.length, icon: Package, tone: "bg-accent text-accent-foreground" },
    { label: "Units in stock", value: totalUnits.toLocaleString(), icon: TrendingUp, tone: "bg-secondary text-secondary-foreground" },
    { label: "Revenue", value: `₹${totalRevenue.toLocaleString()}`, icon: IndianRupee, tone: "bg-primary/10 text-primary" },
    { label: "Low stock items", value: lowStock.length, icon: AlertTriangle, tone: "bg-warning/20 text-warning-foreground" },
  ];

  return (
    <AppShell title="Dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-card border border-border rounded-xl p-5">
              <div className={`w-10 h-10 rounded-lg ${s.tone} flex items-center justify-center`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="mt-4 text-2xl font-semibold text-foreground">{s.value}</div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
            </div>
          );
        })}
      </div>

      {lowStock.length > 0 && (
        <div className="mt-8 bg-card border border-warning/40 rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-border bg-warning/10 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-warning-foreground" />
            <span className="font-medium">Low stock alerts ({lowStock.length})</span>
          </div>
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr><th className="px-5 py-2">Product</th><th className="px-5 py-2">Stock</th><th className="px-5 py-2">Reorder at</th><th className="px-5 py-2">Category</th></tr>
            </thead>
            <tbody>
              {lowStock.map(i => (
                <tr key={i.product.id} className="border-t border-border">
                  <td className="px-5 py-2 font-medium">{i.product.name}</td>
                  <td className="px-5 py-2 text-destructive font-semibold">{i.stock} {i.product.unit}</td>
                  <td className="px-5 py-2">{i.product.reorderLevel} {i.product.unit}</td>
                  <td className="px-5 py-2 text-muted-foreground">{i.product.category}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-8 grid lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold mb-3">Recent sales</h3>
          <ul className="space-y-2 text-sm">
            {sales.slice(0, 5).map(s => {
              const p = store.products.list().find(x => x.id === s.productId);
              return (
                <li key={s.id} className="flex justify-between border-b border-border pb-2 last:border-0">
                  <span>{p?.name ?? "—"} <span className="text-muted-foreground">× {s.quantity}</span></span>
                  <span className="font-medium">₹{(s.quantity * s.unitPrice).toLocaleString()}</span>
                </li>
              );
            })}
            {sales.length === 0 && <li className="text-muted-foreground">No sales yet.</li>}
          </ul>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold mb-3">Spend overview</h3>
          <div className="text-3xl font-semibold text-foreground">₹{totalSpend.toLocaleString()}</div>
          <p className="text-sm text-muted-foreground mt-1">Total purchase cost across {purchases.length} orders.</p>
        </div>
      </div>
    </AppShell>
  );
}
