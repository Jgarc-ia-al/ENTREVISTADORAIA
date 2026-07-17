"use client";

import { useEffect, useRef } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { crearProducto, type ProductoState } from "./actions";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary" disabled={pending}>
      {pending ? "Guardando..." : "Agregar producto"}
    </button>
  );
}

export default function ProductoForm() {
  const [state, action] = useFormState<ProductoState, FormData>(
    crearProducto,
    {}
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="card space-y-4">
      <h2 className="text-lg font-semibold">Nuevo producto</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label className="label">Código *</label>
          <input name="codigo" className="input" required />
        </div>
        <div className="md:col-span-2">
          <label className="label">Nombre *</label>
          <input name="nombre" className="input" required />
        </div>
        <div className="md:col-span-2">
          <label className="label">Descripción</label>
          <input name="descripcion" className="input" />
        </div>
        <div>
          <label className="label">Categoría</label>
          <input name="categoria" className="input" />
        </div>
        <div>
          <label className="label">Precio venta (GTQ, sin IVA)</label>
          <input name="precio" type="number" step="0.01" min="0" className="input" defaultValue="0" />
        </div>
        <div>
          <label className="label">Costo (GTQ)</label>
          <input name="costo" type="number" step="0.01" min="0" className="input" defaultValue="0" />
        </div>
        <div>
          <label className="label">Stock inicial</label>
          <input name="stock" type="number" step="1" min="0" className="input" defaultValue="0" />
        </div>
        <div>
          <label className="label">Stock mínimo</label>
          <input name="stockMinimo" type="number" step="1" min="0" className="input" defaultValue="0" />
        </div>
      </div>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          Producto agregado correctamente.
        </p>
      )}

      <Submit />
    </form>
  );
}
