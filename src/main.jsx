import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import './index.css'
import App from './App.jsx'
import { HomePage } from './components/pages/HomePage'
import { ServicesPage } from './components/pages/ServicesPage'
import { ServicioDetailPage } from './components/pages/ServicioDetailPage'
import { AuthProvider } from './components/context/AuthContext.jsx'
import { LoginPage } from './components/pages/LoginPage'
import { RegisterPage } from './components/pages/RegisterPage'
import { PerfilPage } from './components/pages/PerfilPage'
import { MisCitasPage } from './components/pages/MisCitasPage'
import { NotFoundPage } from './components/pages/NotFoundPage'
import { ProtectedRoute, GuestRoute } from './protectedRoute.jsx'
import { ROLES } from './components/context/AuthContext.jsx'

// Carga diferida: el panel admin solo se descarga cuando un admin entra
const lazyNamed = (cargar, nombre) =>
  lazy(() => cargar().then((m) => ({ default: m[nombre] })))

const AdminLayout = lazyNamed(() => import('./components/layout/AdminLayout'), 'AdminLayout')
const ServiciosAdminPage = lazyNamed(() => import('./components/pages/admin/ServiciosAdminPage'), 'ServiciosAdminPage')
const AdicionalesAdminPage = lazyNamed(() => import('./components/pages/admin/AdicionalesAdminPage'), 'AdicionalesAdminPage')
const EmpleadosAdminPage = lazyNamed(() => import('./components/pages/admin/EmpleadosAdminPage'), 'EmpleadosAdminPage')
const CitasAdminPage = lazyNamed(() => import('./components/pages/admin/CitasAdminPage'), 'CitasAdminPage')
const CitaFormPage = lazyNamed(() => import('./components/pages/admin/CitaFormPage'), 'CitaFormPage')
const AgendaDiariaPage = lazyNamed(() => import('./components/pages/admin/AgendaDiariaPage'), 'AgendaDiariaPage')
const HorariosAdminPage = lazyNamed(() => import('./components/pages/admin/HorariosAdminPage'), 'HorariosAdminPage')
const RestriccionesAdminPage = lazyNamed(() => import('./components/pages/admin/RestriccionesAdminPage'), 'RestriccionesAdminPage')

// Panel del empleado: solo sus citas, su agenda y catálogos en lectura
const EmpleadoLayout = lazyNamed(() => import('./components/layout/EmpleadoLayout'), 'EmpleadoLayout')
const MisCitasEmpleadoPage = lazyNamed(() => import('./components/pages/empleado/MisCitasEmpleadoPage'), 'MisCitasEmpleadoPage')
const CitaFormEmpleadoPage = lazyNamed(() => import('./components/pages/empleado/CitaFormEmpleadoPage'), 'CitaFormEmpleadoPage')
const AgendaEmpleadoPage = lazyNamed(() => import('./components/pages/empleado/AgendaEmpleadoPage'), 'AgendaEmpleadoPage')
const ServiciosEmpleadoPage = lazyNamed(() => import('./components/pages/empleado/ServiciosEmpleadoPage'), 'ServiciosEmpleadoPage')
const AdicionalesEmpleadoPage = lazyNamed(() => import('./components/pages/empleado/AdicionalesEmpleadoPage'), 'AdicionalesEmpleadoPage')
const EmpleadosEmpleadoPage = lazyNamed(() => import('./components/pages/empleado/EmpleadosEmpleadoPage'), 'EmpleadosEmpleadoPage')

// Páginas de detalle legacy también fuera del bundle principal
const ServiceDetailPage = lazyNamed(() => import('./components/pages/ServiceDetailPage'), 'ServiceDetailPage')
const OrganizerDetailPage = lazyNamed(() => import('./components/pages/OrganizerServicePage'), 'OrganizerDetailPage')

function PageFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  )
}


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter> 
    <AuthProvider>
      <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<App />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services-page" element={<ServicesPage />} />
          <Route path="/services/:id" element={<ServicioDetailPage />} />
          <Route path="/events/:id" element={<ServiceDetailPage />} />
          <Route path="/organizer/:id" element={<OrganizerDetailPage />} />
          <Route
            path="/perfil"
            element={
              <ProtectedRoute>
                <PerfilPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mis-citas"
            element={
              <ProtectedRoute>
                <MisCitasPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={[ROLES.ADMIN]}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/citas" replace />} />
            <Route path="citas" element={<CitasAdminPage />} />
            <Route path="citas/nueva" element={<CitaFormPage key="nueva" />} />
            <Route path="citas/:id/editar" element={<CitaFormPage />} />
            <Route path="agenda-diaria" element={<AgendaDiariaPage />} />
            <Route path="servicios" element={<ServiciosAdminPage />} />
            <Route path="adicionales" element={<AdicionalesAdminPage />} />
            <Route path="empleados" element={<EmpleadosAdminPage />} />
            <Route path="horarios" element={<HorariosAdminPage />} />
            <Route path="restricciones" element={<RestriccionesAdminPage />} />
          </Route>
          <Route
            path="/empleado"
            element={
              <ProtectedRoute roles={[ROLES.EMPLEADO]}>
                <EmpleadoLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/empleado/citas" replace />} />
            <Route path="citas" element={<MisCitasEmpleadoPage />} />
            <Route path="citas/nueva" element={<CitaFormEmpleadoPage key="nueva" />} />
            <Route path="citas/:id/editar" element={<CitaFormEmpleadoPage />} />
            <Route path="agenda" element={<AgendaEmpleadoPage />} />
            <Route path="servicios" element={<ServiciosEmpleadoPage />} />
            <Route path="adicionales" element={<AdicionalesEmpleadoPage />} />
            <Route path="empleados" element={<EmpleadosEmpleadoPage />} />
            <Route path="horarios" element={<HorariosAdminPage />} />
            <Route path="restricciones" element={<RestriccionesAdminPage />} />
          </Route>
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />
          <Route
            path="/registro"
            element={
              <GuestRoute>
                <RegisterPage />
              </GuestRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      </Suspense>
    </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
