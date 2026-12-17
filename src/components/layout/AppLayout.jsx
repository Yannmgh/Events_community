import { Outlet } from "react-router-dom"
import MainNavbar from "./MainNavbar"
import Footer from "./Footer"

function AppLayout() {
    return (
        <div className="app-shell">
            <MainNavbar />
            <main className="app-main">
                <Outlet />
            </main>
            <Footer />
        </div>
    )
}

export default AppLayout
