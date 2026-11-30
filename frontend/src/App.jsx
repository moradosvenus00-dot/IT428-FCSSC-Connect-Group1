import { createBrowserRouter, Navigate, RouterProvider, useLocation } from 'react-router-dom'
import { eventsPath } from './data/sections'
import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/Dashboard'
import MembershipRegistration from './pages/MembershipRegistration'
import MemberDirectory from './pages/MemberDirectory'
import Activities from './pages/Activities'
import Attendance from './pages/Attendance'
import Penalties from './pages/Penalties'
import Announcements from './pages/Announcements'
import MemberView from './pages/MemberView'
import MemberPortal from "./pages/MemberPortal";

function SectionRedirect({ to }) {
  const { search, hash } = useLocation()
  return <Navigate replace to={{ pathname: to, search, hash }} />
}

const router = createBrowserRouter([{
  path: '/',
  Component: MainLayout,
  children: [
    { index: true, Component: Dashboard },
    { path: 'registration', Component: MembershipRegistration },
    { path: 'members', Component: MemberDirectory },
    { path: 'member-view', Component: MemberView },
    { path: 'member-portal', Component: MemberPortal }, // <--- IDINAGDAG NATIN ITO
    { path: eventsPath, Component: Activities },
    { path: 'attendance', Component: Attendance },
    { path: 'penalties', Component: Penalties },
    { path: 'announcements', Component: Announcements },
    { path: '*', element: <Navigate to="/" replace /> },
  ],
},
  { path: 'memberships', element: <SectionRedirect to="/registration" /> },
  { path: 'activities/events', element: <SectionRedirect to={eventsPath} /> },
])

export default function App() {
  return <RouterProvider router={router} />
}