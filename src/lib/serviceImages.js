// Importa todas las imágenes locales de servicios en build time.
const modulos = import.meta.glob("/src/assets/images/*.{jpg,jpeg,png,webp}", { eager: true });

const mapaImagenes = {};
for (const ruta in modulos) {
    const nombreConExtension = ruta.split("/").pop();
    const nombreSinExtension = nombreConExtension.replace(/\.(jpg|jpeg|png|webp)$/i, "");
    // Se indexa con y sin extensión, para que funcione sin importar cómo
    // guarde el campo `imagen` tu API ("tipo-rostro" o "tipo-rostro.jpg").
    mapaImagenes[nombreConExtension] = modulos[ruta].default;
    mapaImagenes[nombreSinExtension] = modulos[ruta].default;
}

/**
 * Resuelve la imagen de un servicio:
 * - Si `valor` ya es una URL completa (http...) se usa tal cual.
 * - Si es solo un nombre de archivo, primero se busca en las imágenes locales
 *   de src/assets/images (datos semilla/demo).
 * - Si no está ahí, se resuelve contra el almacenamiento del API
 *   (GET /images/download/{name} servido en /images).
 * - Si no se encuentra, devuelve null para que el caller use un placeholder.
 */
export function obtenerImagenServicio(valor) {
    if (!valor) return null;
    if (/^https?:\/\//i.test(valor)) return valor;
    if (mapaImagenes[valor]) return mapaImagenes[valor];
    if (/\.(jpg|jpeg|png|webp)$/i.test(valor)) {
        const base = import.meta.env.VITE_IMAGE_URL || "http://localhost:3000/images";
        return `${base}/${valor}`;
    }
    return null;
}
