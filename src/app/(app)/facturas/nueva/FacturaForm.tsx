"use client";

import { useMemo, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { crearFactura, type FacturaState } from "../actions";
import { calcularTotalesFactura } from "@/lib/factura";
import { formatearGTQ } from "@/lib/gt";

interface ClienteOpt {
  id: string;
  nombre: string;
  nit: string;
}
interface ProductoOpt {
  id: string;
  nombre: string;
  precio: number;
  stock: number;
}
interface Linea {
  productoId: string;
  cantidad: number;
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary" disabled={pending}>
      {pending ? "Emitiendo..." : "Emitir factura"}
    </button>
  );
}

export default function FacturaForm({
  clientes,
  productos,
}: {
  clientes: ClienteOpt[];
  productos: ProductoOpt[];
}) {
  const [state, action] = useFormState<FacturaState, FormData>(crearFactura, {});
  const [clienteId, setClienteId] = useState("");
  const [lineas, setLineas] = useState<Linea[]>([]);
  const [productoSel, setProductoSel] = useState("");
  const [cantidad, setCantidad] = useState(1);

  const prodMap = useMemo(
    () => new Map(productos.map((p) => [p.id, p])),
    [productos]
  );

  const totales = useMemo(
    () =>
      calcularTotalesFactura(
        lineas.map((l) => ({
          cantidad: l.cantidad,
          precioUnit: prodMap.get(l.productoId)?.precio ?? 0,
        }))
      ),
    [lineas, prodMap]
  );

  function agregarLinea() {
    if (!productoSel || cantidad < 1) return;
    setLineas((prev) => {
      const existe = prev.find((l) => l.productoId === productoSel);
      if (existe) {
        return prev.map((l) =>
          l.productoId === productoSel
            ? { ...l, cantidad: l.cantidad + cantidad }
            : l
        );
      }
      return [...prev, { productoId: productoSel, cantidad }];
    });
    setProductoSel("");
    setCantidad(1);
  }

  function quitarLinea(id: string) {
    setLineas((prev) => prev.filter((l) => l.productoId !== id));
  }

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="clienteId" value={clienteId} />
      <input type="hidden" name="lineas" value={JSON.stringify(lineas)} />

      <div className="card space-y-4">
        <h2 className="text-lg font-semibold">Datos de la factura</h2>
        <div>
          <label className="label">Cliente *</label>
          <select
            className="input"
            value={clienteId}
            onChange={(e) => setClienteId(e.target.value)}
          >
            <option value="">Selecciona un cliente...</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} — NIT {c.nit}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_120px_auto]">
          <div>
            <label className="label">Producto</label>
            <select
              className="input"
              value={productoSel}
              onChange={(e) => setProductoSel(e.target.value)}
            >
              <option value="">Selecciona un producto...</option>
              {productos.map((p) => (
                <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                  {p.nombre} — {formatearGTQ(p.precio)} (stock: {p.stock})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Cantidad</label>
            <input
              type="number"
              min={1}
              className="input"
              value={cantidad}
              onChange={(e) => setCantidad(Math.max(1, parseInt(e.target.value) || 1))}
            />
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={agregarLinea}
          >
            + Agregar
          </button>
        </div>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">Cantidad</th>
              <th className="px-4 py-3">Precio</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {lineas.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  Agrega productos a la factura.
                </td>
              </tr>
            )}
            {lineas.map((l) => {
              const p = prodMap.get(l.productoId);
              if (!p) return null;
              return (
                <tr key={l.productoId} className="border-b border-gray-100">
                  <td className="px-4 py-3 font-medium">{p.nombre}</td>
                  <td className="px-4 py-3">{l.cantidad}</td>
                  <td className="px-4 py-3">{formatearGTQ(p.precio)}</td>
                  <td className="px-4 py-3">
                    {formatearGTQ(p.precio * l.cantidad)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      className="text-xs font-medium text-red-600 hover:underline"
                      onClick={() => quitarLinea(l.productoId)}
                    >
                      Quitar
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="card ml-auto max-w-xs space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Subtotal</span>
          <span>{formatearGTQ(totales.subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">IVA (12%)</span>
          <span>{formatearGTQ(totales.iva)}</span>
        </div>
        <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold">
          <span>Total</span>
          <span>{formatearGTQ(totales.total)}</span>
        </div>
      </div>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="flex justify-end">
        <Submit />
      </div>
    </form>
  );
}
