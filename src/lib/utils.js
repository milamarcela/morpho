import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Esta función limpia las clases de CSS para que no choquen entre sí
export function cn(...inputs) {
    //clsx(...): Junta las clases y borra las que no se cumplen
    //twMerge(...): Si dos clases chocan, borra la vieja y deja solo la nueva
    return twMerge(clsx(inputs));
}