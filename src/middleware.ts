import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "erp_session";

async function esSesionValida(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const secret = process.env.AUTH_SECRET;
  if (!secret) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return true;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE_NAME)?.value;
  const autenticado = await esSesionValida(token);

  const esRutaLogin = pathname === "/login";

  if (!autenticado && !esRutaLogin) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (autenticado && esRutaLogin) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/clientes/:path*",
    "/productos/:path*",
    "/facturas/:path*",
    "/config/:path*",
    "/login",
  ],
};
