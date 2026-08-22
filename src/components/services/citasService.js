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
        const errores = body?.validationErrors?.map((e) => e.message).join(" ");
        throw new Error(errores || body?.message || `Error en la solicitud (${response.status}).`);
    }
    return body?.data ?? body;
}

// GET /citas
export function listarCitas() {
    return request("/citas");
}

// GET /citas/:id
export function getCita(id) {
    return request(`/citas/${id}`);
}

// GET /citas/cliente/:clienteId
export function listarCitasPorCliente(clienteId) {
    return request(`/citas/cliente/${clienteId}`);
}

// GET /citas/empleado/:empleadoId
export function listarCitasPorEmpleado(empleadoId) {
    return request(`/citas/empleado/${empleadoId}`);
}

// GET /citas/agenda-empleado/:empleadoId?fecha=YYYY-MM-DD
// Devuelve { fecha, empleado, horarios, restricciones, citas }
export function getAgendaEmpleado(empleadoId, fecha) {
    return request(`/citas/agenda-empleado/${empleadoId}?fecha=${fecha}`);
}

// GET /citas/agenda-diaria?fecha=YYYY-MM-DD
export function getAgendaDiaria(fecha) {
    return request(`/citas/agenda-diaria?fecha=${fecha}`);
}

// POST /citas/disponibilidad
export function consultarDisponibilidad(payload) {
    return request("/citas/disponibilidad", { method: "POST", body: JSON.stringify(payload), headers: { "Content-Type": "application/json" } });
}

// POST /citas — crea una cita (estado inicial Pendiente)
export function crearCita(payload) {
    return request("/citas", { method: "POST", body: JSON.stringify(payload), headers: { "Content-Type": "application/json" } });
}

// PUT /citas/:id — modifica todos los datos editables
export function actualizarCita(id, payload) {
    return request(`/citas/${id}`, { method: "PUT", body: JSON.stringify(payload), headers: { "Content-Type": "application/json" } });
}

// PATCH /citas/:id/cancelar — { motivoCancelacion }
export function cancelarCita(id, motivoCancelacion) {
    return request(`/citas/${id}/cancelar`, { method: "PATCH", body: JSON.stringify({ motivoCancelacion }), headers: { "Content-Type": "application/json" } });
}

// PATCH /citas/:id/estado — { estadoCitaId }
export function cambiarEstadoCita(id, estadoCitaId) {
    return request(`/citas/${id}/estado`, { method: "PATCH", body: JSON.stringify({ estadoCitaId }), headers: { "Content-Type": "application/json" } });
}
