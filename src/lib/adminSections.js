/**
 * Config central de las secciones del panel de administración.
 *
 * IMPORTANTE (según el enunciado del proyecto):
 * - Especialidades, Horarios y Restricciones son catálogos de SOLO LECTURA.
 *   El enunciado prohíbe explícitamente crear/editar/eliminar esos tres desde
 *   el FrontEnd (readOnly: true → sin botón "Nuevo" ni acciones de editar/borrar).
 * - Servicios, Adicionales, Empleados y Citas sí llevan CRUD completo.
 */
export const ADMIN_SECTIONS = {
    especialidades: {
        label: "Especialidades",
        endpoint: "especialidades",
        readOnly: true,
        columnas: [
            { key: "nombre", label: "Nombre" },
            { key: "descripcion", label: "Descripción" },
        ],
    },

    servicios: {
        label: "Servicios",
        endpoint: "servicios",
        readOnly: false,
        campos: [
            { name: "nombre", label: "Nombre", type: "text", required: true },
            { name: "descripcion", label: "Descripción", type: "textarea" },
            { name: "precioBase", label: "Precio base (₡)", type: "number", required: true },
            { name: "duracionMinutos", label: "Duración (min)", type: "number", required: true },
            { name: "especialidadId", label: "ID de especialidad", type: "number", required: true },
        ],
        columnas: [
            { key: "nombre", label: "Nombre" },
            { key: "precioBase", label: "Precio" },
            { key: "duracionMinutos", label: "Duración (min)" },
        ],
        nota: "Este proyecto requiere además carga/vista previa de imagen — mantén tu modal actual de Servicios, que ya lo maneja; este config es para el resto de secciones.",
    },

    adicionales: {
        label: "Adicionales",
        endpoint: "adicionales",
        readOnly: false,
        campos: [
            { name: "nombre", label: "Nombre", type: "text", required: true },
            { name: "descripcion", label: "Descripción", type: "textarea" },
            { name: "precio", label: "Precio (₡)", type: "number", required: true },
        ],
        columnas: [
            { key: "nombre", label: "Nombre" },
            { key: "precio", label: "Precio" },
        ],
    },

    empleados: {
        label: "Empleados",
        endpoint: "empleados",
        readOnly: false,
        campos: [
            { name: "codigo", label: "Código de empleado", type: "text", required: true, pattern: "^[a-zA-Z0-9_-]+$" },
            { name: "usuarioId", label: "ID de usuario asociado", type: "number", required: true },
            { name: "especialidadId", label: "ID de especialidad", type: "number", required: true },
        ],
        columnas: [
            { key: "codigo", label: "Código" },
            { key: "especialidadId", label: "Especialidad (ID)" },
        ],
        nota: "La asignación de servicios al empleado (checklist / dual list) es un componente aparte que va DENTRO de este mismo formulario, según el enunciado — no lo cubre este generador genérico de campos simples.",
    },

    citas: {
        label: "Citas",
        endpoint: "citas",
        readOnly: false,
        campos: [
            { name: "clienteId", label: "ID de cliente", type: "number", required: true },
            { name: "empleadoId", label: "ID de empleado", type: "number", required: true },
            { name: "servicioId", label: "ID de servicio principal", type: "number", required: true },
            { name: "fecha", label: "Fecha", type: "date", required: true },
            { name: "horaInicio", label: "Hora de inicio", type: "time", required: true },
        ],
        columnas: [
            { key: "fecha", label: "Fecha" },
            { key: "horaInicio", label: "Hora" },
            { key: "estado", label: "Estado" },
        ],
        nota: "Este es un CRUD básico de respaldo. El flujo real de citas (disponibilidad, agenda del empleado, cálculo automático de costo/duración, adicionales) es el módulo más grande del proyecto (6% de la nota) y necesita su propio componente dedicado, no el modal genérico.",
    },

    restricciones: {
        label: "Restricciones",
        endpoint: "restricciones",
        readOnly: true,
        columnas: [
            { key: "tipo", label: "Tipo" },
            { key: "fecha", label: "Fecha" },
            { key: "horario", label: "Horario" },
            { key: "motivo", label: "Motivo" },
        ],
    },

    agenda: {
        label: "Horarios",
        endpoint: "horarios",
        readOnly: true,
        columnas: [
            { key: "diaSemana", label: "Día" },
            { key: "horaInicio", label: "Inicio" },
            { key: "horaFin", label: "Fin" },
        ],
    },
};