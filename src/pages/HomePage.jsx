import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export function HomePage() {
return (
    <div className="w-full -mt-6">
    
      {/* HERO SECTION - Estilo Editorial de Lujo */}
        <section className="relative w-full h-[80vh] md:h-[85vh] min-h-[550px] overflow-hidden flex flex-col justify-end items-center text-center">
            
            {/* Imagen de fondo en HD, centrada y cubriendo todo el hero */}
            <img 
            src="https://images.pexels.com/photos/7894422/pexels-photo-7894422.jpeg" 
            alt="Asesoría de imagen y colorimetría profesional" 
            className="absolute inset-0 w-full h-full object-cover object-center"
            />

            {/* Capa de gradiente oscuro inferior para asegurar legibilidad del texto blanco */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none z-10"></div>

            {/* Contenido centrado en la parte inferior */}
            <div className="relative z-20 max-w-4xl w-full mx-auto px-6 pb-16 md:pb-24 space-y-4 text-white">
                
                {/* Subtítulo / Categoría pequeña en mayúsculas */}
                <span className="text-xs md:text-sm tracking-[0.3em] uppercase font-light text-gray-300">
                    Morpho &bull; Asesoría de Imagen
                </span>

                {/* Título principal elegante */}
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-heading tracking-tight text-white font-normal">
                    Nourish & <span className="italic font-light text-gray-200">Transform</span>
                </h1>

                {/* Descripción breve centrada */}
                <p className="font-body text-gray-200 text-sm md:text-base max-w-xl mx-auto leading-relaxed font-light">
                    Bienvenido a nuestro sistema de asesoría de imagen y colorimetría, donde te ayudamos a descubrir tu estilo personal y resaltar tu belleza única.
                </p>

                {/* Botones de acción centrados */}
                <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
                    <Button size="lg" className="rounded-full px-8 bg-white text-black hover:bg-white/90 border-0 font-medium tracking-wide uppercase text-xs" asChild>
                        <Link to="events">
                            Ver especialidades
                        </Link>
                    </Button>

                    <Button size="lg" variant="outline" className="rounded-full px-8 border-white/80 text-white hover:bg-white/10 hover:text-white bg-transparent font-medium tracking-wide uppercase text-xs">
                        Crear especialidad
                    </Button>
                </div>
            </div>
        </section>

        {/* BARRA DE ICONOS / CARACTERÍSTICAS */}
        <div className="bg-primary text-primary-foreground py-3.5 px-4 overflow-x-auto whitespace-nowrap scrollbar-none">
            <div className="max-w-7xl mx-auto flex justify-between items-center text-xs tracking-[0.2em] uppercase font-medium opacity-95">
                <span>ASESORÍA</span> &bull; 
                <span>COLORIMETRÍA</span> &bull; 
                <span>ESTILO ÚNICO</span> &bull; 
                <span>ASESORÍA</span> &bull; 
                <span>COLORIMETRÍA</span> &bull; 
                <span>ESTILO ÚNICO</span> &bull; 
                <span>ASESORÍA</span> &bull; 
                <span>COLORIMETRÍA</span>
            </div>
        </div>

      {/* SECCIÓN: SHOP COLLECTIONS */}
    <section id="shop" className="py-20 px-6 max-w-7xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-heading mb-12 text-foreground font-bold">
        Especialidades
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
            { name: 'Colorimetria', img: 'https://images.pexels.com/photos/14299950/pexels-photo-14299950.jpeg' },
            { name: 'Asesoría de Imagen', img: 'https://images.pexels.com/photos/8485856/pexels-photo-8485856.jpeg' },
            { name: 'Presencia', img: 'https://images.pexels.com/photos/3765538/pexels-photo-3765538.jpeg' },
            { name: 'Morfología', img: 'https://images.pexels.com/photos/5253463/pexels-photo-5253463.jpeg' }
        ].map((collection, idx) => (
            <a key={idx} href="#" className="group block">
            <div className="bg-muted aspect-square rounded-2xl overflow-hidden mb-4 shadow-sm relative">
                <img src={collection.img} alt={collection.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <span className="font-heading text-sm font-semibold tracking-wider uppercase text-foreground group-hover:text-primary transition-colors">
                {collection.name}
            </span>
            </a>
        ))}
        </div>
    </section>

      {/* SECCIÓN: NOURISHING SKINCARE (SPLIT BANNER) */}
    <section className="grid grid-cols-1 md:grid-cols-2 w-full min-h-[500px] overflow-hidden my-12">
        <div className="relative min-h-[400px] bg-muted flex">
        <div className="w-1/2 h-full">
            <img src="https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=600&auto=format&fit=crop" alt="Model Skin 1" className="w-full h-full object-cover" />
        </div>
        <div className="w-1/2 h-full">
            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600&auto=format&fit=crop" alt="Model Skin 2" className="w-full h-full object-cover" />
        </div>
        </div>
        
        <div className="bg-secondary text-secondary-foreground flex flex-col items-center justify-center text-center p-12 md:p-16">
        <h2 className="text-3xl md:text-5xl font-heading mb-6 italic font-normal tracking-wide">
            No se <br /><span className="not-italic font-bold">Todavia</span>
        </h2>
        <Button asChild className="rounded-full uppercase tracking-widest text-xs px-8 py-6">
            <a href="#">SHOP NOW</a>
        </Button>
        </div>
    </section>

      {/* SECCIÓN: LATEST ARRIVALS */}
    <section className="py-20 px-6 max-w-7xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-heading mb-4 text-foreground font-bold">
        Promociones
        </h2>
        <p className="font-body text-muted-foreground text-sm md:text-base max-w-2xl mx-auto mb-12 leading-relaxed">
        BLALLALALALALBLAAL
        </p>
    </section>

    </div>
);
}