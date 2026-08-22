import { Loader2, TriangleAlert } from "lucide-react";
import { Button } from "./button";

/**
 * Diálogo de confirmación reutilizable para acciones destructivas o
 * importantes (desactivar registros, cancelar citas, cambiar estado…).
 */
export function ConfirmDialog({
    abierto,
    titulo,
    descripcion,
    children,
    textoConfirmar = "Confirmar",
    textoCancelar = "Volver",
    varianteConfirmar = "default",
    procesando = false,
    confirmarDeshabilitado = false,
    onConfirmar,
    onCerrar,
}) {
    if (!abierto) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
            <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-destructive/10 text-destructive shrink-0">
                        <TriangleAlert className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                        <h2 className="text-lg font-heading font-bold text-foreground">{titulo}</h2>
                        {descripcion && <p className="text-sm text-muted-foreground">{descripcion}</p>}
                    </div>
                </div>

                {children}

                <div className="flex justify-end gap-2 pt-2">
                    <Button type="button" variant="outline" className="rounded-full" onClick={onCerrar} disabled={procesando}>
                        {textoCancelar}
                    </Button>
                    <Button type="button" variant={varianteConfirmar} className="rounded-full px-6" onClick={onConfirmar} disabled={procesando || confirmarDeshabilitado}>
                        {procesando && <Loader2 className="h-4 w-4 animate-spin" />}
                        {textoConfirmar}
                    </Button>
                </div>
            </div>
        </div>
    );
}
