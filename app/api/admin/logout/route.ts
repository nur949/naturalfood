import { NextRequest, NextResponse } from "next/server";
import { logoutAdmin } from "@/lib/auth";

export async function POST(request: NextRequest) {
  await logoutAdmin();
  return NextResponse.redirect(new URL("/admin/login", request.url));
}
