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

// GET /servicios-adicionales — activos e inactivos (mantenimiento)
export function listarAdicionales() {
    return request("/servicios-adicionales");
}

// GET /servicios-adicionales/activos
export function listarAdicionalesActivos() {
    return request("/servicios-adicionales/activos");
}

// GET /servicios-adicionales/:id
export function getAdicional(id) {
    return request(`/servicios-adicionales/${id}`);
}

// POST /servicios-adicionales
export function crearAdicional(payload) {
    return request("/servicios-adicionales", { method: "POST", body: JSON.stringify(payload), headers: { "Content-Type": "application/json" } });
}

// PUT /servicios-adicionales/:id
export function actualizarAdicional(id, payload) {
    return request(`/servicios-adicionales/${id}`, { method: "PUT", body: JSON.stringify(payload), headers: { "Content-Type": "application/json" } });
}

// PATCH /servicios-adicionales/:id/estado — { activo }
export function cambiarEstadoAdicional(id, activo) {
    return request(`/servicios-adicionales/${id}/estado`, { method: "PATCH", body: JSON.stringify({ activo }), headers: { "Content-Type": "application/json" } });
}
