
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

async function manejarRespuesta(response, mensajeError) {
    let body = null;
    try {
        body = await response.json();
    } catch {
        // sin body JSON
    }
    if (!response.ok || body?.success === false) {
        throw new Error(body?.message || mensajeError);
    }
    return body;
}

// POST /usuarios/login — body: { correo, password }
// Respuesta: { success, message, data: { token } }  <- OJO: no trae el usuario
export async function login(correo, password) {
    let response;
    try {
        response = await fetch(`${API_URL}/usuarios/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ correo, password }),
        });
    } catch {
        throw new Error("No se pudo conectar con el servidor.");
    }
    const body = await manejarRespuesta(response, "Credenciales incorrectas.");
    return body.data; // { token }
}

// GET /usuarios/perfil — requiere Authorization: Bearer <token>
// Respuesta: { success, message, data: UsuarioResponse }
// UsuarioResponse.rol es un OBJETO: { id, nombre, descripcion, activo }
export async function getUsuarioAutenticado(token) {
    const response = await fetch(`${API_URL}/usuarios/perfil`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    const body = await manejarRespuesta(response, "Sesión expirada o inválida.");
    return body.data;
}

// POST /usuarios/registro
// body: { nombre, primerApellido, segundoApellido?, correo, telefono?, password }
// El API asigna rolId=Cliente automáticamente; NUNCA envíes rolId/activo aquí,
// el schema tiene additionalProperties:false y rechaza el registro completo.
export async function registrarCliente(datos) {
    const response = await fetch(`${API_URL}/usuarios/registro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
    });
    const body = await manejarRespuesta(response, "No se pudo completar el registro.");
    return body.data;
}