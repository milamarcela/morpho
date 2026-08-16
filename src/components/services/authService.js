const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export async function login(email, password) {
    let response;
    try {
        response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });
    } catch {
        throw new Error("No se pudo conectar con el servidor.");
    }

    if (!response.ok) {
        let mensaje = "Correo o contraseña incorrectos.";
        try {
            const data = await response.json();
            if (data?.message) mensaje = data.message;
        } catch {
            // sin body de error, se usa el mensaje por defecto
        }
        throw new Error(mensaje);
    }

    return await response.json(); // { token, user: { id, nombre, email, rol } }
}

export async function getUsuarioAutenticado(token) {
    const response = await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
        throw new Error("Sesión expirada o inválida.");
    }
    return await response.json();
}

export async function registrarCliente(datos) {
    let response;
    try {
        response = await fetch(`${API_URL}/usuarios/registro`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nombre: datos.nombre,
                primerApellido: datos.primerApellido || "",
                segundoApellido: datos.segundoApellido || "",
                correo: datos.correo || datos.email,
                telefono: datos.telefono || "",
                password: datos.password
            }),
        });
    } catch {
        throw new Error("No se pudo conectar con el servidor.");
    }

    if (!response.ok) {
        let mensaje = "No se pudo completar el registro.";
        try {
            const data = await response.json();
            if (data?.message) mensaje = data.message;
            if (data?.validationErrors && data.validationErrors.length > 0) {
                mensaje = data.validationErrors.map(err => err.message).join(", ");
            }
        } catch {
            // Error al parsear JSON de error
        }
        throw new Error(mensaje);
    }

    return await response.json();
}