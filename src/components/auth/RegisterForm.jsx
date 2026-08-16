import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Loader2, CheckCheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"; // <-- Tu archivo alert
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { registrarCliente } from "@/components/services/authService";

const VALORES_INICIALES = {
    nombre: "",
    primerApellido: "",
    segundoApellido: "",
    correo: "",
    telefono: "",
    password: "",
    confirmarPassword: "",
};

export function RegisterForm({ className, ...props }) {
    const navigate = useNavigate();
    const [valores, setValores] = useState(VALORES_INICIALES);
    const [error, setError] = useState("");
    const [exito, setExito] = useState(false);
    const [loading, setLoading] = useState(false);

    function handleChange(e) {
        const { id, value } = e.target;
        setValores((prev) => ({
            ...prev,
            [id]: value,
        }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        if (!valores.nombre.trim() || !valores.primerApellido.trim() || !valores.correo.trim() || !valores.password.trim()) {
            setError("Por favor completa los campos obligatorios.");
            return;
        }

        if (valores.password !== valores.confirmarPassword) {
            setError("Las contraseñas no coinciden.");
            return;
        }

        setLoading(true);
        try {
            await registrarCliente(valores);
            setLoading(false);
            setExito(true);
            
            setTimeout(() => {
                navigate("/login", { replace: true });
            }, 2500);
        } catch (err) {
            setError(err.message || "No se pudo completar el registro.");
            setLoading(false);
        }
    }

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <Card className="overflow-hidden p-0 border-border">
                <CardContent className="grid p-0 md:grid-cols-2">
                    <form onSubmit={handleSubmit} className="p-6 md:p-8">
                        <FieldGroup>
                            <div className="flex flex-col items-center gap-2 text-center mb-4">
                                <h1 className="text-2xl font-heading font-bold text-foreground">
                                    Crea tu cuenta
                                </h1>
                                <p className="text-balance text-sm text-muted-foreground">
                                    Regístrate en Morpho para comenzar
                                </p>
                            </div>

                            {/* Alerta de Éxito utilizando tu componente Alert */}
                            {exito && (
                                <Alert className="mb-4 border-green-600 bg-green-50 text-green-900 dark:border-green-500 dark:bg-green-950/50 dark:text-green-200">
                                    <CheckCheckIcon className="text-green-600 dark:text-green-400" />
                                    <AlertTitle className="font-bold">¡Cuenta creada con éxito!</AlertTitle>
                                    <AlertDescription className="text-green-700 dark:text-green-300">
                                        Todo listo. Redirigiendo al inicio de sesión...
                                    </AlertDescription>
                                </Alert>
                            )}

                            {/* Alerta de Error utilizando tu componente Alert (o la variante destructive si la prefieres) */}
                            {error && (
                                <Alert variant="destructive" className="mb-4">
                                    <AlertTitle className="font-bold">Error</AlertTitle>
                                    <AlertDescription>{error}</AlertDescription>
                                </Alert>
                            )}

                            {/* Campo de Nombre */}
                            <Field>
                                <FieldLabel htmlFor="nombre">Nombre</FieldLabel>
                                <Input
                                    id="nombre"
                                    type="text"
                                    placeholder="Tu nombre"
                                    value={valores.nombre}
                                    onChange={handleChange}
                                    required
                                />
                            </Field>

                            {/* Campo de Primer Apellido */}
                            <Field>
                                <FieldLabel htmlFor="primerApellido">Primer Apellido</FieldLabel>
                                <Input
                                    id="primerApellido"
                                    type="text"
                                    placeholder="Primer apellido"
                                    value={valores.primerApellido}
                                    onChange={handleChange}
                                    required
                                />
                            </Field>

                            {/* Campo de Segundo Apellido */}
                            <Field>
                                <FieldLabel htmlFor="segundoApellido">Segundo Apellido</FieldLabel>
                                <Input
                                    id="segundoApellido"
                                    type="text"
                                    placeholder="Segundo apellido"
                                    value={valores.segundoApellido}
                                    onChange={handleChange}
                                />
                            </Field>

                            {/* Campo de Correo */}
                            <Field>
                                <FieldLabel htmlFor="correo">Correo electrónico</FieldLabel>
                                <Input
                                    id="correo"
                                    type="email"
                                    placeholder="nombre@correo.com"
                                    value={valores.correo}
                                    onChange={handleChange}
                                    required
                                />
                            </Field>

                            {/* Campo de Teléfono */}
                            <Field>
                                <FieldLabel htmlFor="telefono">Teléfono</FieldLabel>
                                <Input
                                    id="telefono"
                                    type="tel"
                                    placeholder="Tu teléfono"
                                    value={valores.telefono}
                                    onChange={handleChange}
                                />
                            </Field>

                            {/* Campo de Contraseña */}
                            <Field>
                                <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                                <Input
                                    id="password"
                                    type="password"
                                    value={valores.password}
                                    onChange={handleChange}
                                    required
                                />
                            </Field>

                            {/* Campo de Confirmar Contraseña */}
                            <Field>
                                <FieldLabel htmlFor="confirmarPassword">Confirmar Contraseña</FieldLabel>
                                <Input
                                    id="confirmarPassword"
                                    type="password"
                                    value={valores.confirmarPassword}
                                    onChange={handleChange}
                                    required
                                />
                            </Field>

                            <Field>
                                <Button type="submit" disabled={loading || exito} className="rounded-full w-full">
                                    {loading && !exito && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                                    {loading && !exito ? "Creando cuenta..." : "Crear cuenta"}
                                </Button>
                            </Field>

                            <FieldDescription className="text-center">
                                ¿Ya tienes cuenta?{" "}
                                <Link to="/login" className="text-primary font-medium hover:underline">
                                    Inicia sesión
                                </Link>
                            </FieldDescription>
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}