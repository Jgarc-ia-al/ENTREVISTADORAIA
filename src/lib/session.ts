import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { tienePermiso, type Permiso } from "@/lib/permissions";

const COOKIE_NAME = "erp_session";
const MAX_AGE = 60 * 60 * 8; // 8 horas

export interface SessionData {
  userId: string;
  nombre: string;
  email: string;
  rol: string;
  permisos: string[];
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
      permisos: Array.isArray(payload.permisos)
        ? (payload.permisos as unknown[]).map((p) => String(p))
        : [],
    };
  } catch {
    return null;
  }
}

export function cerrarSesion(): void {
  cookies().delete(COOKIE_NAME);
}

/** Obtiene la sesión o redirige a /login si no hay. */
export async function requireSesion(): Promise<SessionData> {
  const sesion = await obtenerSesion();
  if (!sesion) redirect("/login");
  return sesion;
}

/** Exige un permiso concreto; redirige a /dashboard si no lo tiene. */
export async function requirePermiso(permiso: Permiso): Promise<SessionData> {
  const sesion = await requireSesion();
  if (!tienePermiso(sesion.permisos, permiso)) redirect("/dashboard");
  return sesion;
}

/** Lanza un error si la sesión no tiene el permiso (para server actions). */
export function assertPermiso(sesion: SessionData | null, permiso: Permiso): void {
  if (!sesion || !tienePermiso(sesion.permisos, permiso)) {
    throw new Error("No tienes permiso para realizar esta acción.");
  }
}
