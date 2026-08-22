/**
 * Marca Morpho: mariposa estilizada construida con los tokens del tema
 * (ciruela = primario, champán = secundario). El cuerpo usa `currentColor`
 * para heredar el color del texto contenedor.
 *
 * - <LogoMark />   → solo la mariposa.
 * - <Logo />       → mariposa + wordmark MORPHO.
 */
export function LogoMark({ className }) {
    return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
            {/* Ala superior izquierda */}
            <path
                d="M22.8 20.2C19.4 8.2 5.6 6.6 6.3 15.3c.7 7 9.9 9.9 16.5 7.4Z"
                className="fill-primary"
            />
            {/* Ala inferior izquierda */}
            <path
                d="M22.8 25.4c-6.9-.4-14.5 4-12.3 10.4 1.7 5 9.1 2 12.3-5.6Z"
                className="fill-secondary"
            />
            {/* Lado derecho (espejo) */}
            <g transform="translate(48 0) scale(-1 1)">
                <path
                    d="M22.8 20.2C19.4 8.2 5.6 6.6 6.3 15.3c.7 7 9.9 9.9 16.5 7.4Z"
                    className="fill-primary"
                />
                <path
                    d="M22.8 25.4c-6.9-.4-14.5 4-12.3 10.4 1.7 5 9.1 2 12.3-5.6Z"
                    className="fill-secondary"
                />
            </g>
            {/* Puntos "ojo" sobre las alas superiores */}
            <circle cx="13.2" cy="15.4" r="1.5" className="fill-background/80" />
            <circle cx="34.8" cy="15.4" r="1.5" className="fill-background/80" />
            {/* Cuerpo */}
            <rect x="22.55" y="13.5" width="2.9" height="22" rx="1.45" fill="currentColor" />
            {/* Antenas */}
            <path
                d="M23.3 13c-1.6-2.6-3.5-4.1-5.6-4.7M24.7 13c1.6-2.6 3.5-4.1 5.6-4.7"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
            />
        </svg>
    );
}

export function Logo({ markClassName = "h-9 w-9", wordClassName }) {
    return (
        <>
            <LogoMark className={markClassName} />
            <span
                className={`font-heading text-xl font-bold tracking-[0.18em] text-current ${wordClassName ?? ""}`}
            >
                MORPHO
            </span>
        </>
    );
}
