const API_URL = import.meta.env.VITE_API_URL;

export async function getOrganizerById(id) {
    try {
        const response = await fetch(`${API_URL}/organizers/${id}`);
        if (response.status === 404) {
            return null;
        }
        if (!response.ok) {
            throw new Error("Error al obtener el organizador");
        }
        return await response.json();
    } catch {
        throw new Error("No se pudo cargar el detalle del organizador.");
    }
}