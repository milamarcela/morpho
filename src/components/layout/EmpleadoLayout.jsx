import { NavLink, Outlet } from "react-router-dom";
import {
    CalendarCheck,
    CalendarClock,
    Scissors,
    PlusCircle,
    Users,
    Clock,
    Ban,
} from "lucide-react";
import { cn } from "@/lib/utils";

// El empleado no gestiona catálogos ni la agenda global: solo consulta
// servicios, adicionales, colegas y horarios; y administra SUS citas.
const SECCIONES = [
    { to: "/empleado/citas", label: "Mis citas", icon: CalendarCheck },
    { to: "/empleado/agenda", label: "Mi agenda", icon: CalendarClock },
    { to: "/empleado/servicios", label: "Servicios", icon: Scissors },
    { to: "/empleado/adicionales", label: "Servicios adicionales", icon: PlusCircle },
    { to: "/empleado/empleados", label: "Empleados", icon: Users },
    { to: "/empleado/horarios", label: "Horarios", icon: Clock },
    { to: "/empleado/restricciones", label: "Restricciones", icon: Ban },
];

export function EmpleadoLayout() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-8">
            <header className="mb-6">
                <h1 className="text-3xl font-heading font-bold">Mi espacio</h1>
                <p className="text-sm text-muted-foreground">
                    Gestiona tus citas asignadas y consulta los catálogos del establecimiento.
                </p>
            </header>

            <div className="flex flex-col lg:flex-row gap-6 items-start">
                <nav className="lg:w-56 lg:shrink-0 lg:sticky lg:top-24 w-full">
                    <ul className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
                        {SECCIONES.map(({ to, label, icon: Icon }) => (
                            <li key={to} className="shrink-0 lg:shrink">
                                <NavLink
                                    to={to}
                                    className={({ isActive }) =>
                                        cn(
                                            "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                                            isActive
                                                ? "bg-primary text-primary-foreground shadow-sm"
                                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                        )
                                    }
                                >
                                    <Icon className="h-4 w-4" />
                                    {label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                <main className="flex-1 min-w-0 w-full">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
