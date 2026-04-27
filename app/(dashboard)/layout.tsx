import { Sidebar, MobileSidebarTrigger } from "@/components/shared/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background/80 px-4 md:px-6 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <MobileSidebarTrigger />
            <div className="hidden md:flex gap-1">
              {["Panel", "Análisis", "Reportes"].map((tab, i) => (
                <button
                  key={tab}
                  className={
                    i === 0
                      ? "rounded-md px-3 py-1.5 text-xs font-semibold text-foreground bg-secondary"
                      : "rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                  }
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden md:block text-xs text-muted-foreground">
              Gestión Business
            </span>
            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
              E
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
