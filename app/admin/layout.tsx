import Link from "next/link";
import { BarChart3, LogOut, Package, Settings } from "lucide-react";
import { getAdmin } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin();
  if (!admin) return <>{children}</>;
  return (
    <div className="min-h-svh bg-muted/40">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-white p-5 md:block overflow-y-auto">
        <Link href="/admin/dashboard" className="text-lg sm:text-xl font-black text-primary">COD Admin</Link>
        <p className="mt-1 text-xs sm:text-sm text-muted-foreground break-words">{admin.email}</p>
        <nav className="mt-8 grid gap-2">
          <Button asChild variant="ghost" className="justify-start text-sm"><Link href="/admin/dashboard"><BarChart3 className="h-4 w-4" /> Dashboard</Link></Button>
          <Button asChild variant="ghost" className="justify-start text-sm"><Link href="/admin/orders"><Package className="h-4 w-4" /> Orders</Link></Button>
          <Button asChild variant="ghost" className="justify-start text-sm"><Link href="/admin/settings"><Settings className="h-4 w-4" /> Settings</Link></Button>
        </nav>
        <form action="/api/admin/logout" method="post" className="absolute bottom-5 left-5 right-5">
          <Button variant="outline" className="w-full text-sm"><LogOut className="h-4 w-4" /> Logout</Button>
        </form>
      </aside>
      <div className="md:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-white/90 p-3 sm:p-4 backdrop-blur md:hidden">
          <Link href="/admin/dashboard" className="text-base sm:text-lg font-black text-primary">COD Admin</Link>
          <div className="flex gap-1">
            <Button asChild variant="ghost" size="icon" className="h-9 w-9 sm:h-10 sm:w-10"><Link href="/admin/orders"><Package className="h-4 w-4" /></Link></Button>
            <Button asChild variant="ghost" size="icon" className="h-9 w-9 sm:h-10 sm:w-10"><Link href="/admin/settings"><Settings className="h-4 w-4" /></Link></Button>
          </div>
        </header>
        <main className="p-3 sm:p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
