const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// GET /roles — catálogo de solo lectura del API.
// Los roles NO se almacenan manualmente en el FrontEnd:
// se consultan directamente para autenticación y autorización.
export async function getRoles() {
    let response;
    try {
        response = await fetch(`${API_URL}/roles`);
    } catch {
        throw new Error("No se pudo conectar con el servidor.");
    }

    let body = null;
    try {
        body = await response.json();
    } catch {
        // sin body JSON
    }
    if (!response.ok || body?.success === false) {
        throw new Error(body?.message || "No se pudieron obtener los roles.");
    }
    return body.data ?? [];
}
