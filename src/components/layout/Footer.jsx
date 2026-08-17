import { Link } from "react-router-dom";
import { Mail, MapPin, Phone, ArrowUpRight } from "lucide-react";

const SEASONS = [
    { name: "Primavera", token: "var(--chart-1)" },
    { name: "Verano", token: "var(--chart-2)" },
    { name: "Otoño", token: "var(--chart-3)" },
    { name: "Invierno", token: "var(--chart-4)" },
];

// lucide-react v1 eliminó todos los íconos de marcas registradas (Instagram, Facebook, etc.)
// por temas legales, así que estos dos se definen como SVG propio en vez de importarlos.
function InstagramIcon(props) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
    );
}

function FacebookIcon(props) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.51 1.49-3.9 3.77-3.9 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
        </svg>
    );
}

const SOCIALS = [
    { icon: InstagramIcon, href: "https://instagram.com", label: "Instagram" },
    { icon: FacebookIcon, href: "https://facebook.com", label: "Facebook" },
    { icon: Mail, href: "mailto:hola@morpho.com", label: "Correo" },
];

const NAV_COLUMNS = [
    {
        title: "Explorar",
        links: [
            { label: "Servicios", to: "/services-page" },
            { label: "Colorimetría", to: "/services-page#especialidad-colorimetria" },
            { label: "Asesoría de imagen", to: "/services-page#especialidad-asesoria-de-imagen" },
        ],
    },
    {
        title: "Cuenta",
        links: [
            { label: "Mis citas", to: "/mis-citas" },
            { label: "Mi perfil", to: "/perfil" },
            { label: "Iniciar sesión", to: "/login" },
        ],
    },
];

export function Footer() {
    return (
        <footer className="relative overflow-hidden border-t border-border bg-background">
            {/* Halo de color sutil, coherente con el hero */}
            <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

            <div className="relative max-w-7xl mx-auto px-6 pt-16 pb-8">
                <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr_1.2fr] gap-12 md:gap-8">
                    {/* Marca */}
                    <div className="space-y-4">
                        <Link to="/" className="inline-flex items-center gap-2 group">
                            <span className="h-9 w-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-heading font-bold text-sm transition-transform duration-300 group-hover:-rotate-6">
                                M
                            </span>
                            <span className="font-heading text-xl font-bold tracking-wider text-foreground">
                                MORPHO
                            </span>
                        </Link>
                        <p className="font-body text-sm text-muted-foreground leading-relaxed max-w-xs">
                            Asesoría de imagen y colorimetría personal — descubre la paleta,
                            las formas y el estilo que ya son tuyos.
                        </p>

                        {/* Swatches de estación — firma visual de la marca */}
                        <div className="flex items-center gap-2 pt-1">
                            {SEASONS.map((season) => (
                                <span
                                    key={season.name}
                                    title={season.name}
                                    className="h-3 w-3 rounded-full ring-1 ring-border/60 transition-transform duration-300 hover:scale-125"
                                    style={{ backgroundColor: season.token }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Columnas de navegación */}
                    {NAV_COLUMNS.map((col) => (
                        <div key={col.title}>
                            <h3 className="font-heading text-sm font-semibold tracking-wide text-foreground mb-4">
                                {col.title}
                            </h3>
                            <ul className="space-y-2.5">
                                {col.links.map((link) => (
                                    <li key={link.to}>
                                        <Link
                                            to={link.to}
                                            className="group inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                                        >
                                            <span>{link.label}</span>
                                            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}

                    {/* Contacto */}
                    <div>
                        <h3 className="font-heading text-sm font-semibold tracking-wide text-foreground mb-4">
                            Contacto
                        </h3>
                        <ul className="space-y-3 text-sm text-muted-foreground">
                            <li className="flex items-start gap-2">
                                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                                <span>San José, Costa Rica</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <Phone className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                                <span>+506 0000 0000</span>
                            </li>
                        </ul>

                        {/* Íconos sociales con transición de elevación y color */}
                        <div className="flex items-center gap-2 mt-5">
                            {SOCIALS.map(({ icon: Icon, href, label }) => (
                                <a
                                    key={label}
                                    href={href}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={label}
                                    className="h-9 w-9 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary-foreground hover:bg-primary hover:border-primary hover:-translate-y-0.5 transition-all duration-200"
                                >
                                    <Icon className="h-4 w-4" />
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Línea inferior */}
                <div className="mt-14 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-xs text-muted-foreground font-body">
                        &copy; {new Date().getFullYear()} Morpho. Todos los derechos reservados.
                    </p>
                    <div className="flex items-center gap-5 text-xs text-muted-foreground font-body">
                        <Link to="/privacidad" className="hover:text-foreground transition-colors duration-200">
                            Privacidad
                        </Link>
                        <Link to="/terminos" className="hover:text-foreground transition-colors duration-200">
                            Términos
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
