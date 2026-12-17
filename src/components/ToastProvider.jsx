import { useCallback, useState } from "react"
import { FiAlertTriangle, FiCheck, FiX } from "react-icons/fi"
import { ToastContext } from "../context/ToastContext"

let nextId = 1
const AUTO_DISMISS_MS = 4000

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([])

    const dismissToast = useCallback((id) => {
        setToasts((current) => current.map((toast) => (toast.id === id ? { ...toast, leaving: true } : toast)))
        setTimeout(() => {
            setToasts((current) => current.filter((toast) => toast.id !== id))
        }, 250)
    }, [])

    const showToast = useCallback(
        (message, variant = "success") => {
            const id = nextId++
            setToasts((current) => [...current, { id, message, variant }])
            setTimeout(() => dismissToast(id), AUTO_DISMISS_MS)
        },
        [dismissToast]
    )

    return (
        <ToastContext.Provider value={showToast}>
            {children}
            <div className="toasts" aria-live="polite">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={`toast ${toast.variant === "error" ? "er" : "ok"}${toast.leaving ? " out" : ""}`}
                        role={toast.variant === "error" ? "alert" : "status"}
                    >
                        <span className="ti">{toast.variant === "error" ? <FiAlertTriangle size={18} /> : <FiCheck size={18} />}</span>
                        <div>{toast.message}</div>
                        <button type="button" aria-label="Fermer" onClick={() => dismissToast(toast.id)}>
                            <FiX size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    )
}
