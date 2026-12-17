import { useEffect } from "react"

function Modal({ show, onClose, large = false, children }) {
    useEffect(() => {
        if (!show) return undefined
        const handleKeyDown = (event) => {
            if (event.key === "Escape") onClose()
        }
        document.addEventListener("keydown", handleKeyDown)
        return () => document.removeEventListener("keydown", handleKeyDown)
    }, [show, onClose])

    if (!show) return null

    return (
        <div className="mod" onClick={(event) => event.target === event.currentTarget && onClose()}>
            <div className={`dlg${large ? " lg" : ""}`} role="dialog" aria-modal="true">
                {children}
            </div>
        </div>
    )
}

export default Modal
