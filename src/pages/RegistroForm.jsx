import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { User, Mail, Lock, ArrowRight, ShieldCheck } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export function RegistroForm() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        nombre: "",
        email: "",
        password: "",
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/auth/registro`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Error al registrarse en el sistema.");
            }

            // Redirigir al usuario (por ejemplo, a la página de inicio o login)
            navigate("/");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center px-6 py-12 bg-[#FDFBF7]">
            <div className="max-w-md w-full bg-white border border-stone-200/80 rounded-3xl p-8 md:p-10 shadow-xs space-y-8">
                
                {/* Cabecera del Formulario */}
                <div className="text-center space-y-2">
                    <span className="text-[10px] tracking-[0.3em] uppercase font-mono text-stone-400">
                        Morpho &bull; Nuevo Usuario
                    </span>
                    <h1 className="text-3xl font-heading font-normal tracking-tight text-stone-900">
                        Crear <span className="italic font-light text-stone-600">Cuenta</span>
                    </h1>
                    <p className="text-xs text-stone-500 font-light tracking-wide">
                        Únete para gestionar tus citas y experiencias de asesoría.
                    </p>
                </div>

                {/* Mensaje de Error si existe */}
                {error && (
                    <div className="p-3.5 bg-rose-50 border border-rose-200/60 rounded-xl text-xs text-rose-700 text-center font-medium">
                        {error}
                    </div>
                )}

                {/* Formulario */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    
                    {/* Campo Nombre */}
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold uppercase tracking-widest text-stone-500">
                            Nombre completo
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                                <User className="h-4 w-4" />
                            </div>
                            <input
                                type="text"
                                name="nombre"
                                required
                                value={formData.nombre}
                                onChange={handleChange}
                                placeholder="Tu nombre"
                                className="w-full pl-10 pr-4 py-3 bg-stone-50/50 border border-stone-200/80 rounded-xl text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-black transition-all"
                            />
                        </div>
                    </div>

                    {/* Campo Correo */}
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold uppercase tracking-widest text-stone-500">
                            Correo electrónico
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                                <Mail className="h-4 w-4" />
                            </div>
                            <input
                                type="email"
                                name="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="tu@correo.com"
                                className="w-full pl-10 pr-4 py-3 bg-stone-50/50 border border-stone-200/80 rounded-xl text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-black transition-all"
                            />
                        </div>
                    </div>

                    {/* Campo Contraseña */}
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold uppercase tracking-widest text-stone-500">
                            Contraseña
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                                <Lock className="h-4 w-4" />
                            </div>
                            <input
                                type="password"
                                name="password"
                                required
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                className="w-full pl-10 pr-4 py-3 bg-stone-50/50 border border-stone-200/80 rounded-xl text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-black transition-all"
                            />
                        </div>
                    </div>

                    {/* Botón de Envío */}
                    <Button 
                        type="submit" 
                        disabled={loading}
                        className="w-full rounded-full py-6 bg-black hover:bg-black/90 text-white font-medium tracking-widest uppercase text-xs shadow-sm transition-all flex items-center justify-center gap-2 mt-2"
                    >
                        {loading ? "Registrando..." : "Completar Registro"}
                        <ArrowRight className="h-4 w-4" />
                    </Button>
                </form>

                {/* Pie de Enlace */}
                <div className="text-center pt-2 border-t border-stone-100">
                    <p className="text-xs text-stone-500 font-light">
                        ¿Ya tienes una cuenta?{" "}
                        <Link to="/login" className="text-stone-900 font-semibold hover:underline">
                            Inicia sesión
                        </Link>
                    </p>
                </div>

            </div>
        </div>
    );
}