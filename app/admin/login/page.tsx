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
    <main className="grid min-h-svh place-items-center bg-[#073f2b] p-5">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Admin Login</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={login} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" autoComplete="email" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" autoComplete="current-password" required />
            </div>
            <Button className="w-full">Login</Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
