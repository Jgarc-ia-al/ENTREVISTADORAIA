"use client";

import { useEffect, useRef } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { crearCliente, type ClienteState } from "./actions";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary" disabled={pending}>
      {pending ? "Guardando..." : "Agregar cliente"}
    </button>
  );
}

export default function ClienteForm() {
  const [state, action] = useFormState<ClienteState, FormData>(crearCliente, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="card space-y-4">
      <h2 className="text-lg font-semibold">Nuevo cliente</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="label">Nombre *</label>
          <input name="nombre" className="input" required />
        </div>
        <div>
          <label className="label">NIT (o CF)</label>
          <input name="nit" className="input" placeholder="CF" defaultValue="CF" />
        </div>
        <div>
          <label className="label">Correo</label>
          <input name="email" type="email" className="input" />
        </div>
        <div>
          <label className="label">Teléfono</label>
          <input name="telefono" className="input" />
        </div>
        <div className="md:col-span-2">
          <label className="label">Dirección</label>
          <input name="direccion" className="input" />
        </div>
      </div>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          Cliente agregado correctamente.
        </p>
      )}

      <Submit />
    </form>
  );
}
