import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { registrarCliente } from "@/services/authService";

const VALORES_INICIALES = {
    nombre: "",
    apellido: "",
    email: "",
    telefono: "",
    password: "",
    confirmarPassword: "",
};

// Ajusta este set de campos a lo que realmente pida tu API (Swagger de api-citas)
// para crear un cliente. No se envía "rol" a propósito: el registro público
// solo debe poder crear Clientes, según el enunciado.
export function RegisterForm({ className, ...props }) {
    const navigate = useNavigate();
    const [valores, setValores] = useState(VALORES_INICIALES);
    const [errores, setErrores] = useState({});
    const [errorApi, setErrorApi] = useState("");
    const [loading, setLoading] = useState(false);

    function handleChange(campo, valor) {
        setValores((prev) => ({ ...prev, [campo]: valor }));
        setErrores((prev) => ({ ...prev, [campo]: undefined }));
    }

    function validar() {
        const nuevosErrores = {};

        if (!valores.nombre.trim()) nuevosErrores.nombre = "El nombre es obligatorio.";
        if (!valores.apellido.trim()) nuevosErrores.apellido = "El apellido es obligatorio.";

        if (!valores.email.trim()) {
            nuevosErrores.email = "El correo es obligatorio.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valores.email)) {
            nuevosErrores.email = "Ingresa un correo válido.";
        }

        if (!valores.telefono.trim()) {
            nuevosErrores.telefono = "El teléfono es obligatorio.";
        } else if (!/^\d{8,}$/.test(valores.telefono.replace(/[\s-]/g, ""))) {
            nuevosErrores.telefono = "Ingresa un teléfono válido (solo números).";
        }

        if (!valores.password) {
            nuevosErrores.password = "La contraseña es obligatoria.";
        } else if (valores.password.length < 8) {
            nuevosErrores.password = "Debe tener al menos 8 caracteres.";
        }

        if (valores.confirmarPassword !== valores.password) {
            nuevosErrores.confirmarPassword = "Las contraseñas no coinciden.";
        }

        setErrores(nuevosErrores);
        return Object.keys(nuevosErrores).length === 0;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setErrorApi("");

        if (!validar()) return;

        setLoading(true);
        try {
            const { confirmarPassword, ...payload } = valores;
            await registrarCliente(payload);
            navigate("/login", {
                replace: true,
                state: { registroExitoso: true },
            });
        } catch (err) {
            setErrorApi(err.message || "No se pudo completar el registro.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <Card className="overflow-hidden p-0 border-border">
                <CardContent className="grid p-0 md:grid-cols-2">
                    <form onSubmit={handleSubmit} className="p-6 md:p-8" noValidate>
                        <FieldGroup>
                            <div className="flex flex-col items-center gap-2 text-center">
                                <span className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-heading font-bold">
                                    M
                                </span>
                                <h1 className="text-2xl font-heading font-bold text-foreground">
                                    Crea tu cuenta
                                </h1>
                                <p className="text-balance text-sm text-muted-foreground">
                                    Regístrate como cliente de Morpho
                                </p>
                            </div>

                            {errorApi && (
                                <div className="bg-destructive/10 border border-destructive/30 text-destructive text-sm px-4 py-2.5 rounded-xl">
                                    {errorApi}
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <Field>
                                    <FieldLabel htmlFor="nombre">Nombre</FieldLabel>
                                    <Input
                                        id="nombre"
                                        value={valores.nombre}
                                        onChange={(e) => handleChange("nombre", e.target.value)}
                                        aria-invalid={!!errores.nombre}
                                    />
                                    {errores.nombre && (
                                        <p className="text-xs text-destructive">{errores.nombre}</p>
                                    )}
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="apellido">Apellido</FieldLabel>
                                    <Input
                                        id="apellido"
                                        value={valores.apellido}
                                        onChange={(e) => handleChange("apellido", e.target.value)}
                                        aria-invalid={!!errores.apellido}
                                    />
                                    {errores.apellido && (
                                        <p className="text-xs text-destructive">{errores.apellido}</p>
                                    )}
                                </Field>
                            </div>

                            <Field>
                                <FieldLabel htmlFor="email">Correo electrónico</FieldLabel>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="nombre@correo.com"
                                    value={valores.email}
                                    onChange={(e) => handleChange("email", e.target.value)}
                                    aria-invalid={!!errores.email}
                                />
                                {errores.email && <p className="text-xs text-destructive">{errores.email}</p>}
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="telefono">Teléfono</FieldLabel>
                                <Input
                                    id="telefono"
                                    type="tel"
                                    placeholder="8888-8888"
                                    value={valores.telefono}
                                    onChange={(e) => handleChange("telefono", e.target.value)}
                                    aria-invalid={!!errores.telefono}
                                />
                                {errores.telefono && (
                                    <p className="text-xs text-destructive">{errores.telefono}</p>
                                )}
                            </Field>

                            <div className="grid grid-cols-2 gap-4">
                                <Field>
                                    <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                                    <Input
                                        id="password"
                                        type="password"
                                        value={valores.password}
                                        onChange={(e) => handleChange("password", e.target.value)}
                                        aria-invalid={!!errores.password}
                                    />
                                    {errores.password && (
                                        <p className="text-xs text-destructive">{errores.password}</p>
                                    )}
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="confirmarPassword">Confirmar</FieldLabel>
                                    <Input
                                        id="confirmarPassword"
                                        type="password"
                                        value={valores.confirmarPassword}
                                        onChange={(e) => handleChange("confirmarPassword", e.target.value)}
                                        aria-invalid={!!errores.confirmarPassword}
                                    />
                                    {errores.confirmarPassword && (
                                        <p className="text-xs text-destructive">{errores.confirmarPassword}</p>
                                    )}
                                </Field>
                            </div>

                            <Field>
                                <Button type="submit" disabled={loading} className="rounded-full">
                                    {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                                    {loading ? "Creando cuenta..." : "Crear cuenta"}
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

                    <div className="relative hidden md:flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-primary via-primary to-berry-700 p-10 text-primary-foreground">
                        <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-accent/30 blur-2xl" />
                        <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-sapphire-500/20 blur-3xl" />

                        <div className="relative flex items-center gap-3 mb-8">
                            <span className="h-3 w-3 rounded-full bg-chart-1" />
                            <span className="h-3 w-3 rounded-full bg-chart-2" />
                            <span className="h-3 w-3 rounded-full bg-chart-3" />
                            <span className="h-3 w-3 rounded-full bg-chart-4" />
                        </div>

                        <p className="relative font-heading text-xl font-semibold text-center leading-snug">
                            Tu primera cita
                            <br />
                            empieza aquí.
                        </p>
                        <p className="relative text-sm text-primary-foreground/80 text-center mt-3 max-w-xs">
                            Crea tu cuenta de cliente y agenda tu asesoría de imagen.
                        </p>
                    </div>
                </CardContent>
            </Card>
            <FieldDescription className="px-6 text-center">
                Al registrarte, aceptas nuestros{" "}
                <a href="#" className="underline">Términos de servicio</a> y{" "}
                <a href="#" className="underline">Política de privacidad</a>.
            </FieldDescription>
        </div>
    );
}