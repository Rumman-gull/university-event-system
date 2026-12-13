import { Route, Routes } from 'react-router-dom'
import { RegistrationProvider } from './context/RegistrationContext'
import { EventProvider } from './context/EventContext'
import Layout from './components/Layout'
import ToastProvider from './components/ToastProvider'
import Home from './pages/Home'
import UpcomingEvents from './pages/UpcomingEvents'
import EventDetails from './pages/EventDetails'
import EventRegistration from './pages/EventRegistration'
import Dashboard from './pages/Dashboard'
import CreateEvent from './pages/CreateEvent'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <EventProvider>
      <RegistrationProvider>
        <ToastProvider />
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/events" element={<UpcomingEvents />} />
            <Route path="/events/new" element={<CreateEvent />} />
            <Route path="/events/:id" element={<EventDetails />} />
            <Route path="/events/:id/register" element={<EventRegistration />} />
            <Route path="/registration" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </RegistrationProvider>
    </EventProvider>
  )
}
