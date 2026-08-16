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
    const response = await fetch(`${API_URL}/auth/registro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
    });
    if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data?.message || "No se pudo completar el registro.");
    }
    return await response.json();
}

