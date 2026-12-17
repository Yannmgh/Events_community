/* oxlint-disable react/only-export-components -- fichier de configuration de routes, pas un composant */
import { lazy, Suspense } from "react"
import { createBrowserRouter } from "react-router-dom"
import AppLayout from "../components/layout/AppLayout"
import ProtectedRoute from "./ProtectedRoute"
import PremiumRoute from "./PremiumRoute"
import AdminRoute from "./AdminRoute"
import GuestRoute from "./GuestRoute"
import RouteLoader from "../components/RouteLoader"
import HomePage from "../pages/HomePage"
import LoginPage from "../pages/LoginPage"
import RegisterPage from "../pages/RegisterPage"
import ContactPage from "../pages/ContactPage"
import NotFoundPage from "../pages/NotFoundPage"

// Routes secondaires (connecté/premium) chargées à la demande pour alléger le bundle initial.
const DashboardPage = lazy(() => import("../pages/DashboardPage"))
const PremiumPage = lazy(() => import("../pages/PremiumPage"))
const MySkillPage = lazy(() => import("../pages/MySkillPage"))
const ContactsPage = lazy(() => import("../pages/ContactsPage"))
const MessagesPage = lazy(() => import("../pages/MessagesPage"))
const EventsPage = lazy(() => import("../pages/EventsPage"))
const EventDetailPage = lazy(() => import("../pages/EventDetailPage"))
const CreateEventPage = lazy(() => import("../pages/CreateEventPage"))
const EditEventPage = lazy(() => import("../pages/EditEventPage"))
const CategoryAdminPage = lazy(() => import("../pages/admin/CategoryAdminPage"))
const AdminUsersPage = lazy(() => import("../pages/admin/AdminUsersPage"))

const lazyPage = (Component) => (
    <Suspense fallback={<RouteLoader />}>
        <Component />
    </Suspense>
)

const router = createBrowserRouter([
    {
        path: "/",
        element: <AppLayout />,
        errorElement: <NotFoundPage />,
        children: [
            { index: true, element: <HomePage /> },
            { path: "contact", element: <ContactPage /> },
            {
                path: "login",
                element: (
                    <GuestRoute>
                        <LoginPage />
                    </GuestRoute>
                ),
            },
            {
                path: "register",
                element: (
                    <GuestRoute>
                        <RegisterPage />
                    </GuestRoute>
                ),
            },
            {
                path: "dashboard",
                element: (
                    <ProtectedRoute>
                        {lazyPage(DashboardPage)}
                    </ProtectedRoute>
                ),
            },
            {
                path: "premium",
                element: (
                    <ProtectedRoute>
                        {lazyPage(PremiumPage)}
                    </ProtectedRoute>
                ),
            },
            {
                path: "skills",
                element: (
                    <PremiumRoute featureName="La gestion des compétences">
                        {lazyPage(MySkillPage)}
                    </PremiumRoute>
                ),
            },
            {
                path: "contacts",
                element: (
                    <PremiumRoute featureName="La gestion des contacts">
                        {lazyPage(ContactsPage)}
                    </PremiumRoute>
                ),
            },
            {
                path: "messages",
                element: (
                    <PremiumRoute featureName="La messagerie privée">
                        {lazyPage(MessagesPage)}
                    </PremiumRoute>
                ),
            },
            { path: "events", element: lazyPage(EventsPage) },
            { path: "events/create", element: <PremiumRoute featureName="La création d'événements">{lazyPage(CreateEventPage)}</PremiumRoute> },
            { path: "events/:id", element: lazyPage(EventDetailPage) },
            {
                path: "events/:id/edit",
                element: <ProtectedRoute>{lazyPage(EditEventPage)}</ProtectedRoute>,
            },
            {
                path: "admin/categories",
                element: <AdminRoute>{lazyPage(CategoryAdminPage)}</AdminRoute>,
            },
            {
                path: "admin/users",
                element: <AdminRoute>{lazyPage(AdminUsersPage)}</AdminRoute>,
            },
            { path: "*", element: <NotFoundPage /> },
        ],
    },
])

export default router
