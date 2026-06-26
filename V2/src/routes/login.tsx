import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { auth, seedIfNeeded } from "@/lib/store";
import { Sprout } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — AgriStock" }] }),
  component: LoginPage,
});

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@agristock.farm");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@") || password.length < 4) {
      setError("Enter a valid email and a password of 4+ characters.");
      return;
    }
    seedIfNeeded();
    auth.login(email, password);
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-sidebar text-sidebar-foreground relative overflow-hidden">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-primary/90 flex items-center justify-center">
            <Sprout className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-semibold text-lg">AgriStock</span>
        </div>
        <div className="relative z-10">
          <h2 className="text-4xl font-semibold leading-tight max-w-md">
            Smart inventory for the modern farm.
          </h2>
          <p className="mt-4 text-sidebar-foreground/70 max-w-md">
            Track stock, suppliers, purchases and sales — and get alerted the moment essentials run low.
          </p>
        </div>
        <div className="text-xs text-sidebar-foreground/50">© {new Date().getFullYear()} AgriStock Inventory System</div>
        <div className="absolute -right-32 -bottom-32 w-[28rem] h-[28rem] rounded-full bg-primary/20 blur-3xl" />
      </div>

      <div className="flex items-center justify-center p-8">
        <form onSubmit={onSubmit} className="w-full max-w-sm space-y-6">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Welcome back</h1>
            <p className="text-sm text-muted-foreground mt-1">Sign in to manage your agricultural inventory.</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-md border border-input bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="you@farm.com"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-md border border-input bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <button
            type="submit"
            className="w-full py-2.5 rounded-md bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition"
          >
            Sign in
          </button>

          <p className="text-xs text-muted-foreground text-center">
            Demo mode — any email/password is accepted.
          </p>
        </form>
      </div>
    </div>
  );
}
