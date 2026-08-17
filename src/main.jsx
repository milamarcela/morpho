import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { HomePage } from './components/pages/HomePage'
import { ServicesPage } from './components/pages/ServicesPage'
import { ServiceDetailPage } from './components/pages/ServiceDetailPage'
import { OrganizerDetailPage } from './components/pages/OrganizerServicePage'
import { AdminPage } from './components/pages/AdminPage'
import { AuthProvider } from './components/context/AuthContext.jsx'
import { LoginPage } from './components/pages/LoginPage'
import { RegisterForm } from './components/auth/RegisterForm.jsx'


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter> 
    <AuthProvider>
      <Routes>
        <Route element={<App />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/src/lib/serviceImages.js" element={<ServicesPage />} />
          <Route path="/events/:id" element={<ServiceDetailPage />} />
          <Route path="/organizer/:id" element={<OrganizerDetailPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/login" element={<LoginPage />} /> 
          <Route path="/registro" element={<RegisterForm />} />
          <Route path="/admin/services" element={<AdminPage />} /> 
          <Route path="/admin/services/:id" element={<AdminPage />} />
          <Route path="/services-page" element={<ServicesPage />} />
        </Route>
      </Routes>
    </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)