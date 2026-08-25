/** Utilidades de formato para presentar valores (es-CR). */

export function formatearMoneda(valor) {
    const numero = Number(valor);
    if (Number.isNaN(numero)) return "—";
    return `₡${numero.toLocaleString("es-CR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatearDuracion(minutos) {
    const total = Number(minutos);
    if (!total || Number.isNaN(total)) return "—";
    const horas = Math.floor(total / 60);
    const restantes = total % 60;
    if (horas === 0) return `${restantes} min`;
    if (restantes === 0) return `${horas} h`;
    return `${horas} h ${restantes} min`;
}

/**
 * "YYYY-MM-DD" { fechaCorta: "10/09/2026", diaSemana: "jueves", fechaLarga: "jueves, 10 de septiembre del 2026" }
 */
export function parsearFecha(fechaISO) {
    if (!fechaISO) return null;
    const [y, m, d] = fechaISO.split("-").map(Number);
    // Se usa UTC para no desplazar el día por zona horaria
    const date = new Date(Date.UTC(y, m - 1, d));
    const fechaCorta = `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`;
    const diaSemana = new Intl.DateTimeFormat("es-CR", { weekday: "long", timeZone: "UTC" }).format(date);
    const mes = new Intl.DateTimeFormat("es-CR", { month: "long", timeZone: "UTC" }).format(date);
    const fechaLarga = `${diaSemana}, ${d} de ${mes} del ${y}`;
    return { fechaCorta, diaSemana, fechaLarga };
}

export function formatearFecha(fechaISO) {
    return parsearFecha(fechaISO)?.fechaCorta ?? (fechaISO ?? "—");
}

/** Suma minutos a una hora "HH:mm" y devuelve "HH:mm" (puede pasar de medianoche). */
export function sumarMinutos(hora, minutos) {
    const [h, m] = hora.split(":").map(Number);
    const total = h * 60 + m + Number(minutos);
    const nuevaH = Math.floor(total / 60) % 24;
    const nuevaM = total % 60;
    return `${String(nuevaH).padStart(2, "0")}:${String(nuevaM).padStart(2, "0")}`;
}

/** Convierte "HH:mm" a minutos desde las 00:00. */
export function horaAMinutos(hora) {
    if (!hora) return null;
    const [h, m] = hora.split(":").map(Number);
    return h * 60 + m;
}

/** Convierte minutos desde 00:00 a "HH:mm". */
export function minutosAHora(minutos) {
    const h = Math.floor(minutos / 60);
    const m = minutos % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Fecha de hoy en formato "YYYY-MM-DD". */
export function hoyISO() {
    const ahora = new Date();
    const y = ahora.getFullYear();
    const m = String(ahora.getMonth() + 1).padStart(2, "0");
    const d = String(ahora.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

/** Número de día de semana ISO desde "YYYY-MM-DD", no sabia como hacer esto pero Luis me enseñó. */
export function diaSemanaDeFecha(fechaISO) {
    const [y, m, d] = fechaISO.split("-").map(Number);
    const diaJS = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    return diaJS === 0 ? 7 : diaJS;
}

export function nombreCompleto(usuario) {
    if (!usuario) return "—";
    return [usuario.nombre, usuario.primerApellido, usuario.segundoApellido]
        .filter(Boolean)
        .join(" ");
}

/** Dos intervalos (inicio, fin) en minutos se traslapan parcial o totalmente. */
export function seTrasladapan(inicioA, finA, inicioB, finB) {
    return inicioA < finB && finA > inicioB;
}
