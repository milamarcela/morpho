import { useEffect, useState } from "react";
import carouselImg1 from "@/assets/images/12.jfif";
import carouselImg2 from "@/assets/images/11.jpg";
import carouselImg3 from "@/assets/images/10.jpg";
import carouselImg4 from "@/assets/images/5.jfif";

const IMAGENES = [
    { src: carouselImg1, alt: "Asesoría de imagen Morpho" },
    { src: carouselImg2, alt: "Colorimetría personal Morpho" },
    { src: carouselImg3, alt: "Análisis de estilo Morpho" },
    { src: carouselImg4, alt: "Experiencia Morpho" },
];

const INTERVALO_MS = 5500;

/**
 * Panel lateral para las páginas de autenticación (login / registro).
 * Carrusel con crossfade automático de imágenes de marca + velo degradado.
 */
export function AuthSidePanel() {
    const [actual, setActual] = useState(0);
    const [pausado, setPausado] = useState(false);

    useEffect(() => {
        if (pausado) return undefined;
        const id = setInterval(() => {
            setActual((i) => (i + 1) % IMAGENES.length);
        }, INTERVALO_MS);
        return () => clearInterval(id);
    }, [pausado]);

    return (
        <div
            className="relative hidden md:block overflow-hidden bg-muted"
            onMouseEnter={() => setPausado(true)}
            onMouseLeave={() => setPausado(false)}
        >
            {/* Imágenes apiladas con crossfade */}
            {IMAGENES.map((img, i) => (
                <img
                    key={img.src}
                    src={img.src}
                    alt={i === actual ? img.alt : ""}
                    aria-hidden={i !== actual}
                    decoding="async"
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms] ease-out ${
                        i === actual ? "opacity-100 animate-kenburns" : "opacity-0"
                    }`}
                />
            ))}

            {/* Velo para legibilidad del texto */}
            <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-transparent pointer-events-none" />

            {/* Contenido sobre la imagen */}
            <div className="relative z-10 flex h-full flex-col justify-end p-8 lg:p-10 text-primary-foreground">
                <div className="flex items-center gap-2 mb-4">
                    <span className="h-3 w-3 rounded-full bg-chart-1" />
                    <span className="h-3 w-3 rounded-full bg-chart-2" />
                    <span className="h-3 w-3 rounded-full bg-chart-3" />
                    <span className="h-3 w-3 rounded-full bg-chart-4" />
                </div>

                <p className="font-heading text-xl font-semibold leading-snug">
                    Encuentra tu paleta,
                    <br />
                    encuentra tu estilo.
                </p>
                <p className="font-body text-sm text-primary-foreground/85 mt-2 max-w-xs">
                    Asesoría de imagen y colorimetría personalizada.
                </p>

                {/* Indicadores del carrusel */}
                <div className="flex items-center gap-2 mt-6" role="tablist" aria-label="Imágenes del carrusel">
                    {IMAGENES.map((img, i) => (
                        <button
                            key={img.src}
                            type="button"
                            role="tab"
                            aria-selected={i === actual}
                            aria-label={`Imagen ${i + 1} de ${IMAGENES.length}`}
                            onClick={() => setActual(i)}
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                                i === actual
                                    ? "w-6 bg-white"
                                    : "w-1.5 bg-white/50 hover:bg-white/80"
                            }`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
