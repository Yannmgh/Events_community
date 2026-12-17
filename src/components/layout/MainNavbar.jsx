import { useState } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import {
    FiHome,
    FiMail,
    FiGrid,
    FiUsers,
    FiMessageCircle,
    FiTag,
    FiLogOut,
    FiMenu,
    FiX,
    FiSun,
    FiMoon,
    FiCalendar,
    FiSettings,
} from "react-icons/fi"
import { logoutUser } from "../../features/auth/authSlice"
import { useTheme } from "../../hooks/useTheme"
import { isAdminUser, userDisplayName } from "../../utils/user"
import Avatar from "../Avatar"
import Logo from "../Logo"

const NAV_PUBLIC = [
    { to: "/", label: "Accueil", icon: FiHome, end: true },
    { to: "/events", label: "Événements", icon: FiCalendar },
    { to: "/contact", label: "Contact", icon: FiMail },
]

const NAV_AUTH = [
    { to: "/dashboard", label: "Dashboard", icon: FiGrid },
    { to: "/skills", label: "Compétences", icon: FiTag },
    { to: "/contacts", label: "Contacts", icon: FiUsers },
    { to: "/messages", label: "Messages", icon: FiMessageCircle },
]

function MainNavbar() {
    const user = useSelector((state) => state.auth.user)
    const isAdmin = isAdminUser(user)
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const { theme, toggleTheme } = useTheme()
    const [open, setOpen] = useState(false)
    const closeMenu = () => setOpen(false)

    const handleLogout = async () => {
        await dispatch(logoutUser())
        closeMenu()
        navigate("/")
    }

    const linkClass = ({ isActive }) => (isActive ? "active" : "")

    return (
        <>
            <header className="nav">
                <div className="wrap nav-in">
                    <NavLink className="logo" to="/" onClick={closeMenu}>
                        <Logo />
                        <span>CommunityHub</span>
                    </NavLink>
                    <nav className="links" aria-label="Navigation principale">
                        {NAV_PUBLIC.map(({ to, label, end }) => (
                            <NavLink key={to} to={to} end={end} className={linkClass}>
                                {label}
                            </NavLink>
                        ))}
                        {user &&
                            NAV_AUTH.map(({ to, label }) => (
                                <NavLink key={to} to={to} className={linkClass}>
                                    {label}
                                </NavLink>
                            ))}
                        {isAdmin && (
                            <>
                                <NavLink to="/admin/categories" className={linkClass}>
                                    Catégories
                                </NavLink>
                                <NavLink to="/admin/users" className={linkClass}>
                                    Statuts
                                </NavLink>
                            </>
                        )}
                    </nav>
                    <button
                        type="button"
                        className="thm"
                        onClick={toggleTheme}
                        aria-label={theme === "dark" ? "Activer le mode clair" : "Activer le mode sombre"}
                        title={theme === "dark" ? "Mode clair" : "Mode sombre"}
                    >
                        {theme === "dark" ? <FiSun size={20} /> : <FiMoon size={20} />}
                    </button>
                    <div className="nav-r">
                        {user ? (
                            <>
                                <NavLink className="me" to="/dashboard">
                                    <Avatar name={userDisplayName(user)} src={user.avatar} size={30} />
                                    <b>{user.pseudo}</b>
                                </NavLink>
                                <button type="button" className="btn btn-s btn-sm" onClick={handleLogout}>
                                    <FiLogOut size={18} /> Déconnexion
                                </button>
                            </>
                        ) : (
                            <>
                                <NavLink className="btn btn-g btn-sm" to="/login">
                                    Connexion
                                </NavLink>
                                <NavLink className="btn btn-p btn-sm" to="/register">
                                    Inscription
                                </NavLink>
                            </>
                        )}
                    </div>
                    <button
                        type="button"
                        className="burger"
                        aria-label="Ouvrir le menu"
                        aria-expanded={open}
                        onClick={() => setOpen(true)}
                    >
                        <FiMenu size={22} />
                    </button>
                </div>
            </header>

            <div className={`ov${open ? " open" : ""}`} onClick={closeMenu} />
            <aside className={`drawer${open ? " open" : ""}`} aria-label="Menu">
                <div className="dr-h">
                    <Logo size={32} />
                    <button type="button" className="xbtn" aria-label="Fermer le menu" onClick={closeMenu}>
                        <FiX size={22} />
                    </button>
                </div>
                <nav className="dr-l">
                    {user ? (
                        <>
                            <small>Mon espace</small>
                            {NAV_AUTH.map(({ to, label, icon: Icon }) => (
                                <NavLink key={to} to={to} className={linkClass} onClick={closeMenu}>
                                    <Icon size={22} /> {label}
                                </NavLink>
                            ))}
                            {isAdmin && (
                                <>
                                    <NavLink to="/admin/categories" className={linkClass} onClick={closeMenu}>
                                        <FiSettings size={22} /> Catégories
                                    </NavLink>
                                    <NavLink to="/admin/users" className={linkClass} onClick={closeMenu}>
                                        <FiSettings size={22} /> Statuts
                                    </NavLink>
                                </>
                            )}
                            <small>CommunityHub</small>
                        </>
                    ) : null}
                    {NAV_PUBLIC.map(({ to, label, icon: Icon, end }) => (
                        <NavLink key={to} to={to} end={end} className={linkClass} onClick={closeMenu}>
                            <Icon size={22} /> {label}
                        </NavLink>
                    ))}
                </nav>
                <div className="dr-b">
                    <label className="sw dr-th">
                        {theme === "dark" ? <FiMoon size={20} /> : <FiSun size={20} />}
                        <span>Mode sombre</span>
                        <input type="checkbox" checked={theme === "dark"} onChange={toggleTheme} />
                    </label>
                    {user ? (
                        <>
                            <div className="dr-me">
                                <Avatar name={userDisplayName(user)} src={user.avatar} size={44} />
                                <div>
                                    <b>{user.pseudo}</b>
                                    <span>{user.email}</span>
                                </div>
                            </div>
                            <button type="button" className="btn btn-s btn-full" onClick={handleLogout}>
                                <FiLogOut size={18} /> Déconnexion
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink className="btn btn-s btn-full" to="/login" onClick={closeMenu}>
                                Connexion
                            </NavLink>
                            <NavLink className="btn btn-p btn-full" to="/register" onClick={closeMenu}>
                                Inscription
                            </NavLink>
                        </>
                    )}
                </div>
            </aside>
        </>
    )
}

export default MainNavbar
