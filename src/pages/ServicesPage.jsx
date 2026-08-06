import { useEffect, useState } from "react";
import { SpecialtyList } from "../components/SpecialtyList";
import { getEspecialidades } from "../services/eventsService"; 
import { PageHeader } from "@/components/PageHeader";
import { SearchBar } from "@/components/SearchBar";
import { Sparkles, SearchX, Loader2 } from "lucide-react";

export function ServicesPage() {
    const [specialties, setSpecialties] = useState([]);
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    useEffect(() => {
        async function fetchSpecialties() {
            try {
                setLoading(true);
                const data = await getEspecialidades();
                console.log(data);
                setSpecialties(data.data);
            } catch (error) {
                console.error("Error al cargar especialidades", error);
                setError("Error al cargar las especialidades. Por favor, intenta de nuevo más tarde.");
            } finally {
                setLoading(false);
            }
        }
        fetchSpecialties();
    }, []);

    // Filtrar especialidades por nombre
    const filteredSpecialties = specialties.filter((specialty) =>
        specialty.nombre.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="font-body text-muted-foreground">Cargando especialidades...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-xl mx-auto my-12 p-6 rounded-2xl bg-card border border-destructive/30 text-center shadow-lg">
                <p className="font-body text-destructive font-medium">{error}</p>
            </div>
        );
    }

    return (
        <div className="w-full space-y-8 pb-16">
            {/* HERO / HEADER SECTION ESTILIZADO */}
            <section className="relative bg-card text-card-foreground pt-12 pb-12 px-6 lg:px-12 border-b border-border overflow-hidden rounded-b-3xl">
                <div className="max-w-5xl mx-auto space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full border bg-background px-4 py-2 text-sm text-muted-foreground shadow-xs">
                        <Sparkles className="h-4 w-4 text-primary" />
                        Catálogo profesional de asesoría y colorimetría
                    </div>

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <h1 className="text-3xl md:text-5xl font-heading font-bold text-foreground tracking-tight">
                                Especialidades
                            </h1>
                            <p className="font-body text-muted-foreground mt-2 text-base max-w-xl">
                                Explora todas nuestras opciones diseñadas para potenciar tu imagen personal, estilo y colorimetría única.
                            </p>
                        </div>
                        
                        <div className="bg-primary/10 text-primary px-5 py-3 rounded-2xl border border-primary/20 text-center shrink-0">
                            <span className="block text-2xl font-heading font-bold">{filteredSpecialties.length}</span>
                            <span className="text-xs uppercase tracking-wider font-sans font-medium">Disponibles</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECCIÓN DE BÚSQUEDA Y LISTADO */}
            <div className="max-w-5xl mx-auto px-6 space-y-8">
                <div className="max-w-md">
                    <SearchBar value={search} onChange={setSearch} placeholder="Buscar especialidad..." />
                </div>

                {filteredSpecialties.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 px-6 text-center rounded-2xl border border-dashed border-border bg-card/50">
                        <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4 text-muted-foreground">
                            <SearchX className="h-6 w-6" />
                        </div>
                        <h3 className="font-heading font-semibold text-lg text-foreground">No se encontraron resultados</h3>
                        <p className="font-body text-sm text-muted-foreground mt-1 max-w-sm">
                            Intenta con otro término de búsqueda o limpia el filtro para ver todas las opciones.
                        </p>
                    </div>
                ) : (
                    <SpecialtyList specialties={filteredSpecialties} />
                )}
            </div>
        </div>
    );
}