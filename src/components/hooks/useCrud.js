import { useCallback, useEffect, useState } from "react";
import * as crudService from "../services/crudService";

/**
 * Hook genérico para listar + crear + editar + eliminar + activar/desactivar
 * cualquier entidad del API, reutilizando el mismo estado de loading/error.
 *
 * const { data, loading, error, create, update, remove, toggleActivo } = useCrud("adicionales");
 */
export function useCrud(endpoint) {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const reload = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const result = await crudService.getAll(endpoint);
            const listado = Array.isArray(result) ? result : result?.data ?? result?.[endpoint] ?? [];
            setData(Array.isArray(listado) ? listado : []);
        } catch (err) {
            setError(err.message || `No se pudo cargar ${endpoint}.`);
            setData([]);
        } finally {
            setLoading(false);
        }
    }, [endpoint]);

    useEffect(() => {
        reload();
    }, [reload]);

    async function crear(payload) {
        const nuevo = await crudService.create(endpoint, payload);
        await reload();
        return nuevo;
    }

    async function actualizar(id, payload) {
        const actualizado = await crudService.update(endpoint, id, payload);
        await reload();
        return actualizado;
    }

    async function eliminar(id) {
        await crudService.remove(endpoint, id);
        await reload();
    }

    async function toggleActivo(id, activoActual) {
        const actualizado = await crudService.patch(endpoint, id, { activo: !activoActual });
        await reload();
        return actualizado;
    }

    return { data, loading, error, reload, crear, actualizar, eliminar, toggleActivo };
}