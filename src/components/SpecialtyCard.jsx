import PropTypes from "prop-types";

export function SpecialtyCard({ specialty }) {
    return (
        <div className="tarjeta-lujo p-6 border rounded-lg shadow-sm bg-white">
            <h3 className="titulo-editorial text-xl font-semibold mb-2">{specialty.nombre}</h3>
            <p className="descripcion-editorial text-gray-600 mb-4">{specialty.descripcion}</p>
            <button className="btn-explorar px-4 py-2 bg-black text-white rounded">
                Seleccionar Especialidad
            </button>
        </div>
    );
}

SpecialtyCard.propTypes = {
    specialty: PropTypes.shape({
        id: PropTypes.number.isRequired,
        nombre: PropTypes.string.isRequired,
        descripcion: PropTypes.string,
        activo: PropTypes.number.isRequired,
    }).isRequired,
};