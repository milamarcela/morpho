import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { HomePage } from './pages/HomePage'
import { ServicesPage } from './pages/ServicesPage'
import { ServiceDetailPage } from './pages/ServiceDetailPage'
import { OrganizerDetailPage } from './pages/OrganizerServicePage'
import { AdminPage } from './pages/AdminPage'
import { RegistroForm } from './pages/RegistroForm' 


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/events/:id" element={<ServiceDetailPage />} />
          <Route path="/organizer/:id" element={<OrganizerDetailPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/services" element={<AdminPage />} /> 
          <Route path="/admin/services/:id" element={<AdminPage />} />
          <Route path="/registro" element={<RegistroForm />} />
          <Route path="/services-page" element={<ServicesPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)