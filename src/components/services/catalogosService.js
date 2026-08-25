const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export function authHeaders() {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, opciones = {}) {
    let response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            ...opciones,
            headers: { ...authHeaders(), ...(opciones.headers || {}) },
        });
    } catch {
        throw new Error("No se pudo conectar con el servidor");
    }

    if (response.status === 204) return null;

    let body = null;
    try {
        body = await response.json();
    } catch {
        // respuesta sin cuerpo JSON
    }

    if (!response.ok || body?.success === false) {
        const errores = body?.validationErrors
            ?.map((e) => e.message)
            .join(" ");
        throw new Error(errores || body?.message || `Error en la solicitud (${response.status}).`);
    }
    return body?.data ?? body;
}

//Catálogos de solo lectura

export function getEspecialidades() {
    return request("/especialidades");
}

export function getEstadosCita() {
    return request("/estados-cita");
}

export function getDiasSemana() {
    return request("/dias-semana");
}

export function getHorariosAtencion() {
    return request("/horarios-atencion");
}

export function getRestriccionesHorario() {
    return request("/restricciones-horario");
}

export function getRestriccionHorario(id) {
    return request(`/restricciones-horario/${id}`);
}

export function getTiposRestriccion() {
    return request("/tipos-restriccion-horario");
}

export function getUsuarios(rol = null) {
    return request(rol ? `/usuarios?rol=${encodeURIComponent(rol)}` : "/usuarios");
}

// Imágenes 

/**
 * Sube una imagen al API (POST /images/upload).
 * Devuelve el nombre del archivo generado (fileName),
 * que es el valor que debe guardarse en el campo imagen del servicio.
 */
export async function subirImagen(file, previousFileName = null) {
    const formData = new FormData();
    formData.append("image", file);
    if (previousFileName) {
        formData.append("previousFileName", previousFileName);
    }

    let response;
    try {
        response = await fetch(`${API_URL}/images/upload`, {
            method: "POST",
            headers: authHeaders(),
            body: formData,
        });
    } catch {
        throw new Error("No se pudo conectar con el servidor.");
    }

    const body = await response.json().catch(() => null);
    if (!response.ok || body?.success === false) {
        throw new Error(body?.message || "No se pudo subir la imagen.");
    }

    // El API puede responder { data: { fileName } }, { data: "nombre" },
    // { fileName } o un string plano; se normaliza siempre a { fileName }.
    const resultado = body?.data ?? body;
    const nombre =
        typeof resultado === "string"
            ? resultado
            : resultado?.fileName ?? resultado?.name ?? resultado?.url;
    if (!nombre) {
        throw new Error("El servidor no devolvió el nombre del archivo de imagen.");
    }
    return { fileName: nombre };
}
