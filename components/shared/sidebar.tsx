"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  TrendingUp,
  ShoppingCart,
  CreditCard,
  Zap,
  Smile,
  LogOut,
  Coins,
  LineChart,
  ChevronRight,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

const navItems = [
  { href: "/", label: "Panel de Control", icon: LayoutDashboard },
  { href: "/ingresos", label: "Flujo de Caja", icon: TrendingUp },
  { href: "/mercaderia", label: "Mercadería", icon: ShoppingCart },
  { href: "/deudas", label: "Deudas", icon: CreditCard },
  { href: "/servicios", label: "Servicios", icon: Zap },
  { href: "/fun-fund", label: "Fondo de Diversión", icon: Smile },
  { href: "/proyecciones", label: "Proyecciones", icon: LineChart },
];

function SidebarInner({ onNavClick }: { onNavClick?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Error al cerrar sesión");
      return;
    }
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Logo */}
      <div className="px-4 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15">
            <Coins size={16} className="text-primary" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-sidebar-foreground">
              Equinox
            </h1>
            <p className="text-[10px] text-muted-foreground">Finance Pro</p>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-4 border-t border-sidebar-border" />

      {/* Plan badge */}
      <div className="px-4 py-3">
        <div className="flex items-center justify-between rounded-lg bg-primary/10 px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span className="text-[11px] font-semibold text-primary">Plan Premium</span>
          </div>
          <span className="text-[10px] text-muted-foreground">ARS/USD</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 pb-2">
        <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Gestión
        </p>
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavClick}
              className={cn(
                "group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
              )}
            >
              <span className="flex items-center gap-3">
                <Icon
                  size={15}
                  className={cn(
                    "shrink-0 transition-colors",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground group-hover:text-sidebar-foreground"
                  )}
                />
                {label}
              </span>
              {isActive && (
                <ChevronRight size={13} className="text-primary/60" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="border-t border-sidebar-border px-3 py-3">
        {/* Dólar rápido */}
        <div className="mb-2 rounded-lg bg-sidebar-accent px-3 py-2.5">
          <p className="text-[10px] text-muted-foreground">Dólar MEP hoy</p>
          <p className="mt-0.5 text-base font-bold text-primary">$ 1.320</p>
          <p className="text-[10px] text-primary/60">+0.4% vs ayer</p>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut size={15} />
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden md:flex h-screen w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
      <SidebarInner />
    </aside>
  );
}

export function MobileSidebarTrigger() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center justify-center rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground md:hidden"
        aria-label="Abrir menú de navegación"
      >
        <Menu size={20} />
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="gap-0 p-0 bg-sidebar"
        >
          <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
          <SidebarInner onNavClick={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
