import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

const COOKIE_NAME = "erp_session";
const MAX_AGE = 60 * 60 * 8; // 8 horas

export interface SessionData {
  userId: string;
  nombre: string;
  email: string;
  rol: string;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "AUTH_SECRET no está configurado o es demasiado corto (mínimo 16 caracteres)."
    );
  }
  return new TextEncoder().encode(secret);
}

export async function crearSesion(data: SessionData): Promise<void> {
  const token = await new SignJWT({ ...data })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(getSecretKey());

  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: MAX_AGE,
    path: "/",
  });
}

export async function obtenerSesion(): Promise<SessionData | null> {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return {
      userId: String(payload.userId),
      nombre: String(payload.nombre),
      email: String(payload.email),
      rol: String(payload.rol),
    };
  } catch {
    return null;
  }
}

export function cerrarSesion(): void {
  cookies().delete(COOKIE_NAME);
}
