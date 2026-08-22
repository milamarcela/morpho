import { useEffect, useRef, useState } from "react";

/**
 * Revela su contenido cuando entra en el viewport.
 * Variantes: up | down | left | right | zoom
 */
export function Reveal({
    children,
    delay = 0,
    duration = 900,
    variant = "up",
    once = true,
    threshold = 0.15,
    className = "",
    as: Tag = "div",
    style,
    ...rest
}) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (!node) return undefined;

        if (typeof IntersectionObserver === "undefined") {
            setVisible(true);
            return undefined;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    if (once) observer.disconnect();
                } else if (!once) {
                    setVisible(false);
                }
            },
            { threshold, rootMargin: "0px 0px -48px 0px" }
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, [once, threshold]);

    return (
        <Tag
            ref={ref}
            className={`reveal reveal-${variant} ${visible ? "is-visible" : ""} ${className}`}
            style={{
                transitionDelay: `${delay}ms`,
                transitionDuration: `${duration}ms`,
                ...style,
            }}
            {...rest}
        >
            {children}
        </Tag>
    );
}
