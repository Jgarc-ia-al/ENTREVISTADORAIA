import { GRUPOS_PERMISOS } from "@/lib/permissions";

export default function PermisosGrid({
  seleccionados,
  disabled = false,
}: {
  seleccionados: string[];
  disabled?: boolean;
}) {
  const set = new Set(seleccionados);
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {GRUPOS_PERMISOS.map((g) => (
        <fieldset key={g.grupo} className="rounded-lg border border-gray-200 p-3">
          <legend className="px-1 text-xs font-semibold uppercase text-gray-400">
            {g.grupo}
          </legend>
          <div className="space-y-1">
            {g.permisos.map((p) => (
              <label key={p.clave} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="permisos"
                  value={p.clave}
                  defaultChecked={set.has(p.clave)}
                  disabled={disabled}
                  className="h-4 w-4 rounded border-gray-300"
                />
                {p.label}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
