import PropTypes from "prop-types";
import { SpecialtyCard } from "./SpecialtyCard";

export function SpecialtyList({ specialties }) {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {specialties.map((specialty) => (
                <SpecialtyCard key={specialty.id} specialty={specialty} />
            ))}
        </div>
    );
}

SpecialtyList.propTypes = {
    specialties: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.number.isRequired,
            nombre: PropTypes.string.isRequired,
            descripcion: PropTypes.string,
            activo: PropTypes.number.isRequired,
        })
    ).isRequired,
};