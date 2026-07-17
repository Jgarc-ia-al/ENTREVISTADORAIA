import PageHeader from "@/components/PageHeader";
import { requirePermiso } from "@/lib/session";
import { obtenerEmpresa } from "@/lib/empresa";
import { PERMISOS } from "@/lib/permissions";
import EmpresaForm from "./EmpresaForm";

export default async function EmpresaConfigPage() {
  await requirePermiso(PERMISOS.CONFIG_EMPRESA);
  const empresa = await obtenerEmpresa();

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Datos de la empresa"
        subtitle="Información fiscal usada en facturas FEL y reportes."
      />
      <EmpresaForm empresa={empresa} />
    </div>
  );
}
