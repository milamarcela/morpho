import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/** Colores por estado de cita. */
const ESTILOS_ESTADO = {
    pendiente: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/40",
    confirmada: "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-500/15 dark:text-blue-400 dark:border-blue-500/40",
    "en proceso": "bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-500/15 dark:text-purple-400 dark:border-purple-500/40",
    finalizada: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/40",
    cancelada: "bg-red-100 text-red-700 border-red-300 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/40",
};

export function StatusBadge({ estado, className }) {
    const nombre = typeof estado === "string" ? estado : estado?.nombre;
    if (!nombre) return <span className="text-muted-foreground">—</span>;
    return (
        <Badge variant="outline" className={cn("h-auto py-1 px-2.5 font-semibold", ESTILOS_ESTADO[nombre.toLowerCase()] ?? "", className)}>
            {nombre}
        </Badge>
    );
}

export function ActivoBadge({ activo }) {
    return (
        <Badge
            variant="outline"
            className={cn(
                "h-auto py-1 px-2.5 font-semibold",
                activo
                    ? "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/40"
                    : "bg-zinc-200 text-zinc-600 border-zinc-300 dark:bg-zinc-500/15 dark:text-zinc-400 dark:border-zinc-500/40"
            )}
        >
            {activo ? "Activo" : "Inactivo"}
        </Badge>
    );
}
