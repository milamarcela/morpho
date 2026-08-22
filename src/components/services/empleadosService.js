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

// GET /empleados — incluye usuario, especialidad, servicios y cantidad de citas
export function listarEmpleados() {
    return request("/empleados");
}

// GET /empleados/activos — opcional ?servicioId= filtra por servicio asignado
export function listarEmpleadosActivos(servicioId = null) {
    const query = servicioId ? `?servicioId=${servicioId}` : "";
    return request(`/empleados/activos${query}`);
}

// GET /empleados/:id — incluye servicios, restricciones y citas asignadas
export function getEmpleado(id) {
    return request(`/empleados/${id}`);
}

// POST /empleados
export function crearEmpleado(payload) {
    return request("/empleados", { method: "POST", body: JSON.stringify(payload), headers: { "Content-Type": "application/json" } });
}

// PUT /empleados/:id — reemplaza completamente los servicios asignados
export function actualizarEmpleado(id, payload) {
    return request(`/empleados/${id}`, { method: "PUT", body: JSON.stringify(payload), headers: { "Content-Type": "application/json" } });
}

// PATCH /empleados/:id/estado — { activo }
export function cambiarEstadoEmpleado(id, activo) {
    return request(`/empleados/${id}/estado`, { method: "PATCH", body: JSON.stringify({ activo }), headers: { "Content-Type": "application/json" } });
}
