import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export function HomePage() {
return (
    <div className="w-full -mt-6"> {/* Ajuste para compensar el padding del main general */}
    
      {/* HERO SECTION */}
        <section className="relative bg-card text-card-foreground pt-3 md:pt-10 overflow-hidden border-b border-border">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 items-center px-6 lg:px-12 gap-12">
        
          {/* Texto del Hero */}
        <div className="py-6 md:py-8 z-10 space-y-4 md:space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border bg-background px-4 py-2 text-sm text-muted-foreground shadow-xs">
            <Sparkles className="h-4 w-4 text-primary" />
            Morpho, web dedicada a la asesoría de imagen y colorimetría
            </div>

            <div className="space-y-3">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading mb-3 leading-tight tracking-tight">
                Nourish & <span className="text-primary">Transform</span>
            </h1>
            <p className="font-body text-muted-foreground text-base md:text-lg max-w-xl leading-relaxed">
                Bienvenido a nuestro sistema de asesoría de imagen y colorimetría, donde te ayudamos a descubrir tu estilo personal y resaltar tu belleza única.
            </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button size="lg" className="group rounded-full px-8" asChild>
                <Link to="events">
                Ver especialidades
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
            </Button>

            <Button size="lg" variant="outline" className="rounded-full px-8">
                Crear especialidad
            </Button>
            </div>
        </div>
        
          {/* Imagen Hero */}
        <div className="relative h-[400px] md:h-[550px] w-full flex items-end justify-center">
            <div className="absolute inset-0 bg-gradient-to-t from-card/40 to-transparent pointer-events-none z-10"></div>
            <img 
            src="https://i.pinimg.com/736x/b3/94/ce/b394ced72b827cd6018eb50f0432f391.jpg" 
            alt="Asesoría de imagen y colorimetría profesional" 
            className="absolute inset-0 w-full h-full object-cover object-top rounded-t-2xl shadow-xl"
            />
        </div>
        </div>

        {/* BARRA DE ICONOS / CARACTERÍSTICAS (VEGAN, NON-TOXIC...) */}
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
    </section>

      {/* SECCIÓN: SHOP COLLECTIONS */}
    <section id="shop" className="py-20 px-6 max-w-7xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-heading mb-12 text-foreground font-bold">
        Shop Collections
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
            { name: 'Cleansers', img: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=600&auto=format&fit=crop' },
            { name: 'Serums', img: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=600&auto=format&fit=crop' },
            { name: 'Moisturizers', img: 'https://images.unsplash.com/photo-1608248597359-974cb543f4f8?q=80&w=600&auto=format&fit=crop' },
            { name: 'Toners', img: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?q=80&w=600&auto=format&fit=crop' }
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
            NOURISHING <br /><span className="not-italic font-bold">Skincare</span>
        </h2>
        <Button asChild className="rounded-full uppercase tracking-widest text-xs px-8 py-6">
            <a href="#">SHOP NOW</a>
        </Button>
        </div>
    </section>

      {/* SECCIÓN: LATEST ARRIVALS */}
    <section className="py-20 px-6 max-w-7xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-heading mb-4 text-foreground font-bold">
        Latest Arrivals
        </h2>
        <p className="font-body text-muted-foreground text-sm md:text-base max-w-2xl mx-auto mb-12 leading-relaxed">
        Refresh your skincare routine with our latest arrivals! Discover hydrating moisturizers, vitamin-packed serums, balancing toners, and gentle cleansers—all designed to nourish, glow, and rejuvenate.
        </p>
    </section>

    </div>
);
}