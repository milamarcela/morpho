import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Loader2, CheckCheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { registrarCliente } from "@/components/services/authService";
import { AuthSidePanel } from "./AuthSidePanel";

const VALORES_INICIALES = {
    nombre: "",
    primerApellido: "",
    segundoApellido: "",
    correo: "",
    telefono: "",
    password: "",
    confirmarPassword: "",
};

const ERRORES_INICIALES = {
    nombre: "",
    primerApellido: "",
    segundoApellido: "",
    correo: "",
    telefono: "",
    password: "",
    confirmarPassword: "",
};

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_TELEFONO = /^[0-9+\-()\s]+$/;

function validarCampo(id, valores) {
    const valor = (valores[id] ?? "").trim();

    switch (id) {
        case "nombre":
            if (!valor) return "El nombre es obligatorio.";
            if (valor.length < 2) return "El nombre debe tener al menos 2 caracteres.";
            if (valor.length > 100) return "El nombre no puede superar 100 caracteres.";
            return "";
        case "primerApellido":
            if (!valor) return "El primer apellido es obligatorio.";
            if (valor.length < 2) return "Debe tener al menos 2 caracteres.";
            if (valor.length > 100) return "No puede superar 100 caracteres.";
            return "";
        case "segundoApellido":
            if (!valor) return ""; // opcional
            if (valor.length < 2) return "Debe tener al menos 2 caracteres.";
            if (valor.length > 100) return "No puede superar 100 caracteres.";
            return "";
        case "correo":
            if (!valor) return "El correo electrónico es obligatorio.";
            if (!REGEX_CORREO.test(valor)) return "Ingresa un correo electrónico válido.";
            return "";
        case "telefono":
            if (!valor) return ""; // opcional
            if (valor.length < 8) return "El teléfono debe tener al menos 8 dígitos.";
            if (valor.length > 25) return "El teléfono no puede superar 25 caracteres.";
            if (!REGEX_TELEFONO.test(valor))
                return "Solo se permiten números, espacios y los símbolos + - ( ).";
            return "";
        case "password":
            if (!valores.password) return "La contraseña es obligatoria.";
            if (valores.password.length < 8)
                return "La contraseña debe tener al menos 8 caracteres.";
            if (valores.password.length > 100)
                return "La contraseña no puede superar 100 caracteres.";
            if (!/[A-Z]/.test(valores.password))
                return "Debe contener al menos una letra mayúscula.";
            if (!/[a-z]/.test(valores.password))
                return "Debe contener al menos una letra minúscula.";
            if (!/[0-9]/.test(valores.password))
                return "Debe contener al menos un número.";
            return "";
        case "confirmarPassword":
            if (!valores.confirmarPassword) return "Confirma tu contraseña.";
            if (valores.confirmarPassword !== valores.password)
                return "Las contraseñas no coinciden.";
            return "";
        default:
            return "";
    }
}

function validarFormulario(valores) {
    const errores = { ...ERRORES_INICIALES };
    let esValido = true;
    for (const id of Object.keys(ERRORES_INICIALES)) {
        const mensaje = validarCampo(id, valores);
        errores[id] = mensaje;
        if (mensaje) esValido = false;
    }
    return { errores, esValido };
}

export function RegisterForm({ className, ...props }) {
    const navigate = useNavigate();
    const [valores, setValores] = useState(VALORES_INICIALES);
    const [errores, setErrores] = useState(ERRORES_INICIALES);
    const [error, setError] = useState("");
    const [exito, setExito] = useState(false);
    const [loading, setLoading] = useState(false);

    function handleChange(e) {
        const { id, value } = e.target;
        setValores((prev) => ({
            ...prev,
            [id]: value,
        }));
        // Si el campo ya tenía un error, lo revalidamos al escribir
        setErrores((prev) =>
            prev[id] ? { ...prev, [id]: validarCampo(id, { ...valores, [id]: value }) } : prev
        );
    }

    function handleBlur(e) {
        const { id } = e.target;
        setErrores((prev) => ({ ...prev, [id]: validarCampo(id, valores) }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        const { errores: nuevosErrores, esValido } = validarFormulario(valores);
        setErrores(nuevosErrores);
        if (!esValido) {
            setError("Revisa los campos marcados antes de continuar.");
            return;
        }

        setLoading(true);
        try {
            // El API solo acepta null u omite los campos opcionales;
            // una cadena vacía sería rechazada por sus validaciones.
            await registrarCliente({
                nombre: valores.nombre.trim(),
                primerApellido: valores.primerApellido.trim(),
                segundoApellido: valores.segundoApellido.trim() || null,
                correo: valores.correo.trim(),
                telefono: valores.telefono.trim() || null,
                password: valores.password,
            });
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

    const tieneError = (id) => Boolean(errores[id]);

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <Card className="overflow-hidden p-0 border-border">
                <CardContent className="grid p-0 md:grid-cols-2">
                    <form onSubmit={handleSubmit} noValidate className="p-6 md:p-8">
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
                            <Field data-invalid={tieneError("nombre")}>
                                <FieldLabel htmlFor="nombre">
                                    Nombre <span className="text-destructive">*</span>
                                </FieldLabel>
                                <Input
                                    id="nombre"
                                    type="text"
                                    placeholder="Tu nombre"
                                    value={valores.nombre}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    aria-required="true"
                                    aria-invalid={tieneError("nombre")}
                                />
                                {tieneError("nombre") && (
                                    <p className="text-xs font-medium text-destructive">{errores.nombre}</p>
                                )}
                            </Field>

                            {/* Campo de Primer Apellido */}
                            <Field data-invalid={tieneError("primerApellido")}>
                                <FieldLabel htmlFor="primerApellido">
                                    Primer Apellido <span className="text-destructive">*</span>
                                </FieldLabel>
                                <Input
                                    id="primerApellido"
                                    type="text"
                                    placeholder="Primer apellido"
                                    value={valores.primerApellido}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    aria-required="true"
                                    aria-invalid={tieneError("primerApellido")}
                                />
                                {tieneError("primerApellido") && (
                                    <p className="text-xs font-medium text-destructive">{errores.primerApellido}</p>
                                )}
                            </Field>

                            {/* Campo de Segundo Apellido */}
                            <Field data-invalid={tieneError("segundoApellido")}>
                                <FieldLabel htmlFor="segundoApellido">Segundo Apellido</FieldLabel>
                                <Input
                                    id="segundoApellido"
                                    type="text"
                                    placeholder="Segundo apellido (opcional)"
                                    value={valores.segundoApellido}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    aria-invalid={tieneError("segundoApellido")}
                                />
                                {tieneError("segundoApellido") && (
                                    <p className="text-xs font-medium text-destructive">{errores.segundoApellido}</p>
                                )}
                            </Field>

                            {/* Campo de Correo */}
                            <Field data-invalid={tieneError("correo")}>
                                <FieldLabel htmlFor="correo">
                                    Correo electrónico <span className="text-destructive">*</span>
                                </FieldLabel>
                                <Input
                                    id="correo"
                                    type="email"
                                    placeholder="nombre@correo.com"
                                    value={valores.correo}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    aria-required="true"
                                    aria-invalid={tieneError("correo")}
                                />
                                {tieneError("correo") && (
                                    <p className="text-xs font-medium text-destructive">{errores.correo}</p>
                                )}
                            </Field>

                            {/* Campo de Teléfono */}
                            <Field data-invalid={tieneError("telefono")}>
                                <FieldLabel htmlFor="telefono">Teléfono</FieldLabel>
                                <Input
                                    id="telefono"
                                    type="tel"
                                    placeholder="8888-8888 (opcional)"
                                    value={valores.telefono}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    aria-invalid={tieneError("telefono")}
                                />
                                {tieneError("telefono") && (
                                    <p className="text-xs font-medium text-destructive">{errores.telefono}</p>
                                )}
                            </Field>

                            {/* Campo de Contraseña */}
                            <Field data-invalid={tieneError("password")}>
                                <FieldLabel htmlFor="password">
                                    Contraseña <span className="text-destructive">*</span>
                                </FieldLabel>
                                <Input
                                    id="password"
                                    type="password"
                                    value={valores.password}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    aria-required="true"
                                    aria-invalid={tieneError("password")}
                                />
                                {tieneError("password") ? (
                                    <p className="text-xs font-medium text-destructive">{errores.password}</p>
                                ) : (
                                    <FieldDescription>
                                        Mínimo 8 caracteres, con mayúscula, minúscula y un número.
                                    </FieldDescription>
                                )}
                            </Field>

                            {/* Campo de Confirmar Contraseña */}
                            <Field data-invalid={tieneError("confirmarPassword")}>
                                <FieldLabel htmlFor="confirmarPassword">
                                    Confirmar Contraseña <span className="text-destructive">*</span>
                                </FieldLabel>
                                <Input
                                    id="confirmarPassword"
                                    type="password"
                                    value={valores.confirmarPassword}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    aria-required="true"
                                    aria-invalid={tieneError("confirmarPassword")}
                                />
                                {tieneError("confirmarPassword") && (
                                    <p className="text-xs font-medium text-destructive">{errores.confirmarPassword}</p>
                                )}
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

                    {/* Panel lateral con imagen de marca */}
                    <AuthSidePanel />
                </CardContent>
            </Card>
        </div>
    );
}
