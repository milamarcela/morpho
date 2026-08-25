import { useState } from "react"; //hook que permite agregar variables de estado a un componente funcional
import { useLocation, useNavigate, Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card"; 
import { cn } from "@/lib/utils.js"

import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"; //conjunto de componentes
import { Input } from "@/components/ui/input";

import { useAuth } from "../context/AuthContext";
import { AuthSidePanel } from "./AuthSidePanel";

export function LoginForm({ className, ...props }) {
    const { login } = useAuth(); //extrae login de useAuth
    const navigate = useNavigate(); //cambio de pagina
    const location = useLocation(); //datos de navegacion, guarda location actual
    const from = location.state?.from?.pathname || "/"; // a donde redirigir al usuario tras un inicio de sesión exitoso

    //guarda los datos
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [errorEmail, setErrorEmail] = useState("");
    const [loading, setLoading] = useState(false);

    const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    async function handleSubmit(p) {
        p.preventDefault(); //para q no se recargue 
        setError("");
        setErrorEmail("");

        const correoTrim = email.trim();
        if (!correoTrim || !password.trim()) {
            setError("Completa correo y contraseña.");
            return;
        }
        if (!REGEX_CORREO.test(correoTrim)) {
            setErrorEmail("Ingresa un correo electrónico válido.");
            return;
        }

        setLoading(true); 
        try {
            await login(correoTrim, password); //espera respuesta, el login es de useAuth
            navigate(from, { replace: true }); //redirige al usuario
        } catch (err) {
            setError(err.message || "No se pudo iniciar sesión.");
        } finally {
            setLoading(false);
        }
    }

    return (
        //Ingresar a la cuenta, formulario
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <Card className="overflow-hidden p-0 border-border">
                <CardContent className="grid p-0 md:grid-cols-2">
                    <form onSubmit={handleSubmit} className="p-6 md:p-8">
                        <FieldGroup>
                            <div className="flex flex-col items-center gap-2 text-center">
                                <span className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-heading font-bold">
                                    M
                                </span>
                                <h1 className="text-2xl font-heading font-bold text-foreground">
                                    Bienvenido de vuelta
                                </h1>
                                <p className="text-balance text-sm text-muted-foreground">
                                    Ingresa a tu cuenta de Morpho
                                </p>
                            </div>

                            {error && (
                                <div className="bg-destructive/10 border border-destructive/30 text-destructive text-sm px-4 py-2.5 rounded-xl">
                                    {error}
                                </div>
                            )}

                            <Field>
                                <FieldLabel htmlFor="email">Correo electrónico</FieldLabel>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="nombre@correo.com"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        if (errorEmail) setErrorEmail("");
                                    }}
                                    aria-invalid={Boolean(errorEmail)}
                                    required
                                />
                                {errorEmail && (
                                    <p className="text-xs font-medium text-destructive">{errorEmail}</p>
                                )}
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                                <Input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </Field>

                            <Field>
                                <Button type="submit" disabled={loading} className="rounded-full">
                                    {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                                    {loading ? "Ingresando..." : "Ingresar"}
                                </Button>
                            </Field>

                            <FieldDescription className="text-center">
                                ¿No tienes cuenta?{" "}
                                <Link to="/registro" className="text-primary font-medium hover:underline">
                                    Regístrate
                                </Link>
                            </FieldDescription>
                        </FieldGroup>
                    </form>

                    {/* Panel lateral con imagen de marca */}
                    <AuthSidePanel />
                </CardContent>
            </Card>
            <FieldDescription className="px-6 text-center">
                Al continuar, aceptas nuestros{" "}
                <a href="#" className="underline">Términos de servicio</a> y{" "}
                <a href="#" className="underline">Política de privacidad</a>.
            </FieldDescription>
        </div>
    );
}