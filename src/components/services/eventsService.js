const API_URL = import.meta.env.VITE_API_URL;

export async function getEspecialidades() {
    try {
        const response = await fetch(`${API_URL}/especialidades`);
        if (!response.ok) {
            throw new Error();
        }
        return await response.json();
    } catch {
        throw new Error("Error al obtener las especialidades");
    }
}

export async function getEspecialidadById(id) {
    try {
        const response = await fetch(`${API_URL}/especialidades/${id}`);
        if (!response.ok) {
            throw new Error();
        }
        return await response.json();
    } catch {
        throw new Error("No se pudo cargar el detalle de la especialidad.");
    }
}

export async function getServiciosActivos() {
    try {
        const response = await fetch(`${API_URL}/servicios/activos`);
        if (!response.ok) {
            throw new Error();
        }
        return await response.json();
    } catch {
        throw new Error("Error al obtener los servicios");
    }
}

/**
 * Detalle de un servicio. Si el endpoint individual no está disponible,
 * hace fallback buscando el servicio dentro del listado de activos.
 */
export async function getServicioById(id) {
    try {
        const response = await fetch(`${API_URL}/servicios/${id}`);
        if (!response.ok) throw new Error();
        const data = await response.json();
        return data?.data ?? data;
    } catch {
        const todos = await getServiciosActivos(); // si también falla, propaga su error
        const lista = todos.data ?? todos;
        return lista.find((s) => String(s.id) === String(id)) ?? null;
    }
}