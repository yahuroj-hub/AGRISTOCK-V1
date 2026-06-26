import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { getInventory, store } from "@/lib/store";
import { Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/inventory")({
  head: () => ({ meta: [{ title: "Inventory — AgriStock" }] }),
  component: InventoryPage,
});

function InventoryPage() {
  const [, tick] = useState(0);
  useEffect(() => {
    const h = () => tick(n => n + 1);
    window.addEventListener("agri:change", h);
    return () => window.removeEventListener("agri:change", h);
  }, []);
  const [q, setQ] = useState("");
  const items = getInventory().filter(i =>
    i.product.name.toLowerCase().includes(q.toLowerCase()) ||
    i.product.category.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <AppShell title="Inventory">
      <div className="flex items-center justify-between gap-3 mb-4">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search products or categories..."
          className="w-full max-w-sm px-3 py-2 rounded-md border border-input bg-card focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <Link to="/products/new" className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="w-4 h-4" /> Add Product
        </Link>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground bg-muted/50">
            <tr>
              <th className="px-5 py-3">Product</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">In</th>
              <th className="px-5 py-3">Out</th>
              <th className="px-5 py-3">Stock</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {items.map(i => (
              <tr key={i.product.id} className="border-t border-border hover:bg-muted/30">
                <td className="px-5 py-3 font-medium">{i.product.name}</td>
                <td className="px-5 py-3 text-muted-foreground">{i.product.category}</td>
                <td className="px-5 py-3">{i.inQty}</td>
                <td className="px-5 py-3">{i.outQty}</td>
                <td className="px-5 py-3 font-semibold">{i.stock} {i.product.unit}</td>
                <td className="px-5 py-3">
                  {i.lowStock ? (
                    <span className="inline-flex px-2 py-1 rounded-md bg-warning/20 text-warning-foreground text-xs font-medium">Low stock</span>
                  ) : (
                    <span className="inline-flex px-2 py-1 rounded-md bg-success/15 text-success text-xs font-medium">Healthy</span>
                  )}
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    onClick={() => { if (confirm("Delete this product?")) store.products.remove(i.product.id); }}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={7} className="px-5 py-8 text-center text-muted-foreground">No products found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
