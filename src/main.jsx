import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { HomePage } from './components/pages/HomePage'
import { ServicesPage } from './components/pages/ServicesPage'
import { ServicioDetailPage } from './components/pages/ServicioDetailPage'
import { ServiceDetailPage } from './components/pages/ServiceDetailPage'
import { OrganizerDetailPage } from './components/pages/OrganizerServicePage'
import { AuthProvider } from './components/context/AuthContext.jsx'
import { LoginPage } from './components/pages/LoginPage'
import { RegisterPage } from './components/pages/RegisterPage'
import { PerfilPage } from './components/pages/PerfilPage'
import { MisCitasPage } from './components/pages/MisCitasPage'
import { NotFoundPage } from './components/pages/NotFoundPage'
import { AdminLayout } from './components/layout/AdminLayout'
import { ServiciosAdminPage } from './components/pages/admin/ServiciosAdminPage'
import { AdicionalesAdminPage } from './components/pages/admin/AdicionalesAdminPage'
import { EmpleadosAdminPage } from './components/pages/admin/EmpleadosAdminPage'
import { CitasAdminPage } from './components/pages/admin/CitasAdminPage'
import { CitaFormPage } from './components/pages/admin/CitaFormPage'
import { AgendaDiariaPage } from './components/pages/admin/AgendaDiariaPage'
import { HorariosAdminPage } from './components/pages/admin/HorariosAdminPage'
import { RestriccionesAdminPage } from './components/pages/admin/RestriccionesAdminPage'
import { ProtectedRoute, GuestRoute } from './protectedRoute.jsx'
import { ROLES } from './components/context/AuthContext.jsx'


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter> 
    <AuthProvider>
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
    </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
