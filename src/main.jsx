import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { HomePage } from './pages/HomePage'
import { EventsPage } from './pages/ServicesPage'
import { EventDetailPage } from './pages/ServiceDetailPage'
/* import { CreateEventPage } from './pages/CreateEventPage' */
import { OrganizerDetailPage } from './pages/OrganizerServicePage'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:id" element={<EventDetailPage />} />
         {/*  <Route path="/create" element={<CreateEventPage />} /> */}
          <Route path="/organizer/:id" element={<OrganizerDetailPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)

