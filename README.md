
<div align="center">

<!-- Banner animado con tonos morados/lilas -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=b19ffb&height=200&section=header&text=%20%20&fontSize=38&fontColor=ffffff&animation=fadeIn&fontAlignY=40" width="100%" />

# Morpho 🌸

**Plataforma web para un estudio de asesoría de imagen y colorimetría: gestión y reserva de citas.**

</div>

> ⚠️ **Proyecto académico de prueba.** Fue desarrollado para un curso universitario y no es un sistema en producción. Los datos y las cuentas de este README son de prueba.

---

## ✨ Qué hace

- Reserva y gestión de citas para los clientes del estudio.
- Tres roles con vistas distintas: administrador, empleado y cliente.
- Registro de nuevos clientes e inicio de sesión con rutas protegidas.
- Catálogo de especialidades con búsqueda.

## 🛠️ Tecnologías

- React 19 + Vite
- React Router
- Tailwind CSS, shadcn/ui y Radix UI
- React Hook Form + Zod (validación de formularios)
- Sonner (notificaciones)

## 🚀 Cómo ejecutarlo

Este repositorio contiene el **frontend**. Necesita una API REST corriendo en `http://localhost:3000` (no incluida aquí).

```bash
npm install
npm run dev
```

Las direcciones de la API se configuran en el archivo `.env` (`VITE_API_URL` y `VITE_IMAGE_URL`).

## 🔑 Cuentas de prueba

Estas cuentas existen solo en la base de datos local de prueba que se usó para revisar el proyecto. No son credenciales reales.

| Rol | Correo electrónico | Contraseña |
| :--- | :--- | :--- |
| Administrador | `mila@gmail.com` | `Camila1234` |
| Cliente | `nathaliepaniagua@cliente.com` | `Holaprofe1234` |
| Empleado | `perroperron@gmail.com` | `Camila1234` |

> También se puede registrar un cliente nuevo desde la pantalla de registro.

---

## 👩‍💻 Autora

Camila Solano · [GitHub](https://github.com/milamarcela)
