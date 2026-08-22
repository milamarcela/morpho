import { useEffect, useState } from "react";
import { Loader2, Clock } from "lucide-react";
import { getHorariosAtencion } from "@/components/services/catalogosService";

export function HorariosAdminPage() {
    const [horarios, setHorarios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        getHorariosAtencion()
            .then((lista) => setHorarios(Array.isArray(lista) ? lista : []))
            .catch((err) => setError(err.message || "No se pudieron cargar los horarios."))
            .finally(() => setLoading(false));
    }, []);

    // Agrupar por día respetando el orden del catálogo.
    const porDia = horarios.reduce((acc, h) => {
        const key = h.diaSemana?.nombre ?? `Día ${h.diaSemanaId}`;
        (acc[key] ??= []).push(h);
        return acc;
    }, {});

    return (
        <div className="space-y-6">
            <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Clock className="h-4 w-4" /> Horarios de atención del establecimiento (solo lectura).
            </p>

            {error && (
                <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-sm">{error}</div>
            )}

            {loading ? (
                <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Cargando horarios…
                </div>
            ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {Object.entries(porDia).map(([dia, rangos]) => (
                        <div key={dia} className="bg-card border border-border rounded-2xl p-5 shadow-xs space-y-2">
                            <h3 className="font-heading font-bold">{dia}</h3>
                            {rangos.length === 0 ? (
                                <p className="text-sm text-muted-foreground">Cerrado</p>
                            ) : (
                                <ul className="space-y-1">
                                    {rangos.map((h) => (
                                        <li key={h.id} className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">Atención</span>
                                            <span className="font-mono font-semibold text-primary">
                                                {h.horaInicio} – {h.horaFin}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    ))}
                    {!loading && horarios.length === 0 && (
                        <p className="text-sm text-muted-foreground sm:col-span-2 lg:col-span-3 py-8 text-center border border-dashed border-border rounded-2xl">
                            No hay horarios de atención registrados.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
