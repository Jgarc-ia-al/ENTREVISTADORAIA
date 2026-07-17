"use client";

import { useEffect, useRef, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { crearRol, type RolState } from "./actions";
import PermisosGrid from "./PermisosGrid";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary" disabled={pending}>
      {pending ? "Creando..." : "Crear rol"}
    </button>
  );
}

export default function NuevoRolForm() {
  const [state, action] = useFormState<RolState, FormData>(crearRol, {});
  const [abierto, setAbierto] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      setAbierto(false);
    }
  }, [state]);

  if (!abierto) {
    return (
      <button className="btn-primary" onClick={() => setAbierto(true)}>
        + Nuevo rol
      </button>
    );
  }

  return (
    <form ref={formRef} action={action} className="card space-y-4">
      <h2 className="text-lg font-semibold">Nuevo rol</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="label">Nombre *</label>
          <input name="nombre" className="input" required />
        </div>
        <div>
          <label className="label">Descripción</label>
          <input name="descripcion" className="input" />
        </div>
      </div>
      <PermisosGrid seleccionados={[]} />
      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}
      <div className="flex gap-2">
        <Submit />
        <button type="button" className="btn-secondary" onClick={() => setAbierto(false)}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
