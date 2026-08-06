import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { HomePage } from './pages/HomePage'
import { ServicesPage } from './pages/ServicesPage'
import { ServiceDetailPage } from './pages/ServiceDetailPage'
/* import { CreateEventPage } from './pages/CreateEventPage' */
import { OrganizerDetailPage } from './pages/OrganizerServicePage'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/events" element={<ServicesPage />} />
          <Route path="/events/:id" element={<ServiceDetailPage />} />
         {/*  <Route path="/create" element={<CreateEventPage />} /> */}
          <Route path="/organizer/:id" element={<OrganizerDetailPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)

