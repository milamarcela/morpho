import { useEffect, useRef, useState } from "react";

/**
 * Contador animado que sube de 0 a `target` cuando el elemento
 * entra en el viewport. Soporta sufijo/prefijo (+, %, K...).
 */
export function CountUp({
    target = 0,
    duration = 1800,
    prefix = "",
    suffix = "",
    decimals = 0,
    className = "",
}) {
    const ref = useRef(null);
    const [valor, setValor] = useState(0);
    const startedRef = useRef(false);

    useEffect(() => {
        const node = ref.current;
        if (!node) return undefined;

        if (typeof IntersectionObserver === "undefined") {
            setValor(target);
            return undefined;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting || startedRef.current) return;
                startedRef.current = true;
                observer.disconnect();

                const start = performance.now();
                function tick(now) {
                    const progreso = Math.min((now - start) / duration, 1);
                    // easeOutExpo para un final suave
                    const eased = progreso === 1 ? 1 : 1 - Math.pow(2, -10 * progreso);
                    setValor(target * eased);
                    if (progreso < 1) requestAnimationFrame(tick);
                }
                requestAnimationFrame(tick);
            },
            { threshold: 0.4 }
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, [target, duration]);

    const texto = valor.toLocaleString("es-CR", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });

    return (
        <span ref={ref} className={className}>
            {prefix}
            {texto}
            {suffix}
        </span>
    );
}
