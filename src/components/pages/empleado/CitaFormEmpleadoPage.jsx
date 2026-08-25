import { Loader2 } from "lucide-react";
import { CitaFormPage } from "@/components/pages/admin/CitaFormPage";
import { useEmpleadoActual } from "@/components/hooks/useEmpleadoActual";

/**
 * Envoltorio del formulario de citas para el panel del empleado:
 * redirige al listado propio y solo permite editar citas asignadas a él.
 */
export function CitaFormEmpleadoPage() {
    const { empleado, loading, error } = useEmpleadoActual();

    if (loading) {
        return (
            <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Preparando formulario…
            </div>
        );
    }

    if (!empleado) {
        return (
            <div className="py-16 flex flex-col items-center gap-2 text-center rounded-2xl border border-dashed border-border">
                <p className="text-sm font-medium">No se encontró tu registro de empleado.</p>
                <p className="text-xs text-muted-foreground">{error || "Contacta al administrador del establecimiento."}</p>
            </div>
        );
    }

    return (
        <CitaFormPage
            key={empleado.id}
            destino="/empleado/citas"
            empleadoIdRestringido={empleado.id}
        />
    );
}
