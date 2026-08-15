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
import { AuthProvider } from './components/AuthContext.jsx'


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter> 
    <AuthProvider>
      <Routes>
        <Route element={<App />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/events/:id" element={<ServiceDetailPage />} />
          <Route path="/organizer/:id" element={<OrganizerDetailPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/services" element={<AdminPage />} /> 
          <Route path="/admin/services/:id" element={<AdminPage />} />
          <Route path="/services-page" element={<ServicesPage />} />
        </Route>
      </Routes>
    </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)