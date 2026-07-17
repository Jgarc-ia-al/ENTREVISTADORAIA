"use client";

import { useFormState, useFormStatus } from "react-dom";
import { guardarEmpresa, type EmpresaState } from "./actions";
import type { EmpresaConfig } from "@/lib/empresa";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary" disabled={pending}>
      {pending ? "Guardando..." : "Guardar cambios"}
    </button>
  );
}

export default function EmpresaForm({ empresa }: { empresa: EmpresaConfig }) {
  const [state, action] = useFormState<EmpresaState, FormData>(guardarEmpresa, {});

  return (
    <form action={action} className="card space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="label">Razón social *</label>
          <input name="nombre" className="input" defaultValue={empresa.nombre} required />
        </div>
        <div>
          <label className="label">Nombre comercial</label>
          <input
            name="nombreComercial"
            className="input"
            defaultValue={empresa.nombreComercial ?? ""}
          />
        </div>
        <div>
          <label className="label">NIT</label>
          <input name="nit" className="input" defaultValue={empresa.nit} />
        </div>
        <div>
          <label className="label">Régimen ISR</label>
          <select name="regimenIsr" className="input" defaultValue={empresa.regimenIsr}>
            <option value="General">General</option>
            <option value="Pequeño Contribuyente">Pequeño Contribuyente</option>
          </select>
        </div>
        <div>
          <label className="label">Teléfono</label>
          <input name="telefono" className="input" defaultValue={empresa.telefono ?? ""} />
        </div>
        <div>
          <label className="label">Correo</label>
          <input
            name="email"
            type="email"
            className="input"
            defaultValue={empresa.email ?? ""}
          />
        </div>
        <div className="md:col-span-2">
          <label className="label">Dirección fiscal</label>
          <input name="direccion" className="input" defaultValue={empresa.direccion ?? ""} />
        </div>
        <div>
          <label className="label">Serie de factura</label>
          <input name="serieFactura" className="input" defaultValue={empresa.serieFactura} />
        </div>
      </div>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}
      {state.ok && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          Configuración guardada correctamente.
        </p>
      )}

      <Submit />
    </form>
  );
}
