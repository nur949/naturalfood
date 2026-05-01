import { redirect } from "next/navigation";
import { loginAdmin } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

async function login(formData: FormData) {
  "use server";
  const parsed = loginSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return;
  const user = await loginAdmin(parsed.data.email, parsed.data.password);
  if (user) redirect("/admin/dashboard");
}

export default function LoginPage() {
  return (
    <main className="min-h-svh grid place-items-center bg-[#073f2b] px-5 py-10">
      <Card className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white text-slate-900 shadow-2xl shadow-slate-950/30">
        <CardHeader className="gap-3 px-8 pt-8">
          <div className="space-y-2 text-center">
            <CardTitle className="text-3xl">Admin Login</CardTitle>
            <p className="text-sm text-slate-500">Secure access to your dashboard and order management.</p>
          </div>
        </CardHeader>
        <CardContent className="px-8 pb-8 pt-0">
          <form action={login} className="grid gap-5">
            <div className="grid gap-3">
              <Label htmlFor="email" className="text-slate-700">
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="border-slate-200 bg-white text-slate-900 shadow-sm"
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="password" className="text-slate-700">
                Password
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="border-slate-200 bg-white text-slate-900 shadow-sm"
              />
            </div>
            <Button className="w-full bg-[#0f4f36] text-white shadow-lg shadow-[#0f4f36]/15 hover:bg-[#0e4531]">
              Login
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
