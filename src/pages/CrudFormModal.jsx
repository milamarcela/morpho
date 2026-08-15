import { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";
import { Button } from "../components/ui/button";

const valorVacio = { text: "", textarea: "", number: "", date: "", time: "" };

/**
 * Modal de creación/edición genérico: recibe la lista de `campos` desde
 * ADMIN_SECTIONS y renderiza el formulario correspondiente. Sirve tanto
 * para crear (initialValues = null) como para editar (initialValues = item).
 */
export function CrudFormModal({ titulo, campos, initialValues, submitting, error, onSubmit, onClose }) {
    const [valores, setValores] = useState({});

    useEffect(() => {
        const base = {};
        campos.forEach((campo) => {
            base[campo.name] = initialValues?.[campo.name] ?? valorVacio[campo.type] ?? "";
        });
        setValores(base);
    }, [campos, initialValues]);

    function handleChange(name, value) {
        setValores((prev) => ({ ...prev, [name]: value }));
    }

    function handleSubmit(e) {
        e.preventDefault();
        const payload = {};
        campos.forEach((campo) => {
            const raw = valores[campo.name];
            payload[campo.name] = campo.type === "number" ? Number(raw) : raw;
        });
        onSubmit(payload);
    }

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-2xl max-w-lg w-full p-6 shadow-xl relative space-y-6 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex justify-between items-center border-b border-border pb-4">
                    <h2 className="text-lg font-heading font-bold text-foreground">{titulo}</h2>
                    <button
                        onClick={onClose}
                        className="text-muted-foreground hover:text-foreground p-1 rounded-lg"
                        aria-label="Cerrar"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {error && (
                    <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-xs">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {campos.map((campo) => (
                        <div key={campo.name} className="space-y-1.5">
                            <label htmlFor={campo.name} className="text-sm font-medium text-foreground">
                                {campo.label}
                                {campo.required && <span className="text-destructive"> *</span>}
                            </label>

                            {campo.type === "textarea" ? (
                                <textarea
                                    id={campo.name}
                                    required={campo.required}
                                    value={valores[campo.name] ?? ""}
                                    onChange={(e) => handleChange(campo.name, e.target.value)}
                                    rows={3}
                                    className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                                />
                            ) : (
                                <input
                                    id={campo.name}
                                    type={campo.type}
                                    required={campo.required}
                                    pattern={campo.pattern}
                                    value={valores[campo.name] ?? ""}
                                    onChange={(e) => handleChange(campo.name, e.target.value)}
                                    className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                />
                            )}
                        </div>
                    ))}

                    <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" className="rounded-full" onClick={onClose}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={submitting} className="rounded-full px-6">
                            {submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                            {initialValues ? "Guardar cambios" : "Crear registro"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}