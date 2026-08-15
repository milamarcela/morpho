const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

function authHeaders() {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handle(response, mensajeError) {
    if (!response.ok) {
        let mensaje = mensajeError;
        try {
            const data = await response.json();
            if (data?.message) mensaje = data.message;
        } catch {
            // sin body, se usa el mensaje por defecto
        }
        throw new Error(mensaje);
    }
    if (response.status === 204) return null;
    try {
        return await response.json();
    } catch {
        return null;
    }
}

export async function getAll(endpoint) {
    const response = await fetch(`${API_URL}/${endpoint}`, { headers: authHeaders() });
    return handle(response, `Error al obtener ${endpoint}.`);
}

export async function getById(endpoint, id) {
    const response = await fetch(`${API_URL}/${endpoint}/${id}`, { headers: authHeaders() });
    return handle(response, "No se pudo cargar el detalle.");
}

export async function create(endpoint, payload) {
    const response = await fetch(`${API_URL}/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(payload),
    });
    return handle(response, "No se pudo crear el registro. Verifica los datos.");
}

export async function update(endpoint, id, payload) {
    const response = await fetch(`${API_URL}/${endpoint}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(payload),
    });
    return handle(response, "No se pudo actualizar el registro.");
}

export async function patch(endpoint, id, payload) {
    const response = await fetch(`${API_URL}/${endpoint}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(payload),
    });
    return handle(response, "No se pudo actualizar el estado del registro.");
}

export async function remove(endpoint, id) {
    const response = await fetch(`${API_URL}/${endpoint}/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
    });
    return handle(response, "No se pudo eliminar el registro. Puede tener citas asociadas.");
}