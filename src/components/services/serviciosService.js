import { authHeaders } from "./catalogosService";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

async function request(path, opciones = {}) {
    let response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            ...opciones,
            headers: { ...authHeaders(), ...(opciones.headers || {}) },
        });
    } catch {
        throw new Error("No se pudo conectar con el servidor.");
    }
    if (response.status === 204) return null;
    const body = await response.json().catch(() => null);
    if (!response.ok || body?.success === false) {
        throw new Error(body?.message || `Error en la solicitud (${response.status}).`);
    }
    return body?.data ?? body;
}

// GET /servicios — activos e inactivos (mantenimiento)
export function listarServicios() {
    return request("/servicios");
}

// GET /servicios/activos
export function listarServiciosActivos() {
    return request("/servicios/activos");
}

// GET /servicios/:id
export function getServicio(id) {
    return request(`/servicios/${id}`);
}

// POST /servicios
export function crearServicio(payload) {
    return request("/servicios", { method: "POST", body: JSON.stringify(payload), headers: { "Content-Type": "application/json" } });
}

// PUT /servicios/:id — requiere todos los campos, hasta la imagen
export function actualizarServicio(id, payload) {
    return request(`/servicios/${id}`, { method: "PUT", body: JSON.stringify(payload), headers: { "Content-Type": "application/json" } });
}

// PATCH /servicios/:id/estado — { activo }
export function cambiarEstadoServicio(id, activo) {
    return request(`/servicios/${id}/estado`, { method: "PATCH", body: JSON.stringify({ activo }), headers: { "Content-Type": "application/json" } });
}
