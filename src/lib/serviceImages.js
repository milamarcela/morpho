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
 * - Si `valor` ya es una URL completa (http...) — típico de una imagen
 *   subida de verdad al backend — se usa tal cual.
 * - Si es solo un nombre de archivo, se busca en las imágenes locales
 *   de src/assets/images (tus datos semilla/demo).
 * - Si no se encuentra, devuelve null para que el caller use un placeholder.
 */
export function obtenerImagenServicio(valor) {
    if (!valor) return null;
    if (/^https?:\/\//i.test(valor)) return valor;
    return mapaImagenes[valor] ?? null;
}
