import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Loader2,
    User,
    Mail,
    Phone,
    ShieldCheck,
    ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/components/context/AuthContext";
import { getUsuarioAutenticado } from "@/components/services/authService";

export function PerfilPage() {
    const { user: usuarioSesion, token } = useAuth();
    const [usuario, setUsuario] = useState(usuarioSesion);
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        async function cargarPerfil() {
            try {
                const data = await getUsuarioAutenticado(token);
                setUsuario(data.user ?? data);
            } catch (err) {
                if (!usuarioSesion) {
                    setError(err.message || "No se pudo cargar el perfil.");
                }
                setUsuario(usuarioSesion);
            } finally {
                setCargando(false);
            }
        }
        cargarPerfil();
        //Otra vez el disable para la proxima lineaaaaa
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (cargando) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
        );
    }

    const nombreCompleto = [
        usuario?.nombre,
        usuario?.primerApellido,
        usuario?.segundoApellido,
    ]
        .filter(Boolean)
        .join(" ");
    const rolNombre = usuario?.rol?.nombre ?? usuario?.rol ?? "—";
    const correo = usuario?.correo ?? "—";
    const telefono = usuario?.telefono || "No registrado";

    return (
        <div className="mx-auto max-w-3xl px-6 py-10">
            <div className="mb-8 space-y-2">
                <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                    Mi perfil
                </h1>
                <p className="text-muted-foreground">
                    Información de tu cuenta obtenida del sistema.
                </p>
            </div>

            {error && (
                <Alert variant="destructive" className="mb-6">
                    <AlertTitle>No se pudo actualizar la información</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <Card>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <User className="h-7 w-7" />
                        </span>
                        <div className="min-w-0">
                            <CardTitle className="truncate text-xl">
                                {nombreCompleto || "Usuario"}
                            </CardTitle>
                            <CardDescription>Perfil del usuario autenticado</CardDescription>
                        </div>
                        {usuario?.activo ? (
                            <Badge className="ml-auto bg-green-600 hover:bg-green-600">
                                <ShieldCheck /> Activo
                            </Badge>
                        ) : (
                            <Badge variant="destructive" className="ml-auto">
                                <ShieldAlert /> Inactivo
                            </Badge>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    <Separator className="mb-6" />
                    <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                        <div>
                            <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Nombre
                            </dt>
                            <dd className="mt-1 text-sm font-medium text-foreground">
                                {usuario?.nombre || "—"}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Apellidos
                            </dt>
                            <dd className="mt-1 text-sm font-medium text-foreground">
                                {[usuario?.primerApellido, usuario?.segundoApellido]
                                    .filter(Boolean)
                                    .join(" ") || "—"}
                            </dd>
                        </div>
                        <div>
                            <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                <Mail className="h-3.5 w-3.5" /> Correo electrónico
                            </dt>
                            <dd className="mt-1 break-all text-sm font-medium text-foreground">
                                {correo}
                            </dd>
                        </div>
                        <div>
                            <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                <Phone className="h-3.5 w-3.5" /> Teléfono
                            </dt>
                            <dd className="mt-1 text-sm font-medium text-foreground">
                                {telefono}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Rol asignado
                            </dt>
                            <dd className="mt-1">
                                <Badge variant="secondary">{rolNombre}</Badge>
                            </dd>
                        </div>
                    </dl>

                    <p className="mt-6 text-xs text-muted-foreground">
                        Los datos del perfil son administrados por el establecimiento.
                        Si necesitas corregirlos, contáctanos.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                        <Button asChild className="rounded-full">
                            <Link to="/">Volver al inicio</Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
