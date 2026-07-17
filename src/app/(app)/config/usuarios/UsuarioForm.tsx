"use client";

import { useEffect, useRef } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { crearUsuario, type UsuarioState } from "./actions";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary" disabled={pending}>
      {pending ? "Creando..." : "Crear usuario"}
    </button>
  );
}

export default function UsuarioForm({
  roles,
}: {
  roles: { id: string; nombre: string }[];
}) {
  const [state, action] = useFormState<UsuarioState, FormData>(crearUsuario, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="card space-y-4">
      <h2 className="text-lg font-semibold">Nuevo usuario</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="label">Nombre *</label>
          <input name="nombre" className="input" required />
        </div>
        <div>
          <label className="label">Correo *</label>
          <input name="email" type="email" className="input" required />
        </div>
        <div>
          <label className="label">Contraseña *</label>
          <input name="password" type="password" className="input" required minLength={6} />
        </div>
        <div>
          <label className="label">Rol</label>
          <select name="roleId" className="input" defaultValue="">
            <option value="">Sin rol (sin acceso)</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}
      {state.ok && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          Usuario creado correctamente.
        </p>
      )}

      <Submit />
    </form>
  );
}
