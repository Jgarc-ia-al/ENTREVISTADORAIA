import { redirect } from "next/navigation";
import { obtenerSesion } from "@/lib/session";

export default async function Home() {
  const sesion = await obtenerSesion();
  redirect(sesion ? "/dashboard" : "/login");
}
