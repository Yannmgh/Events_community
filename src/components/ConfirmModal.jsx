import { FiAlertTriangle } from "react-icons/fi"
import Modal from "./Modal"

function ConfirmModal({ show, title, body, confirmLabel = "Confirmer", onConfirm, onCancel }) {
    return (
        <Modal show={show} onClose={onCancel}>
            <span className="al">
                <FiAlertTriangle size={26} />
            </span>
            <h2>{title}</h2>
            <p>{body}</p>
            <div className="acts">
                <button type="button" className="btn btn-s" onClick={onCancel}>
                    Annuler
                </button>
                <button type="button" className="btn btn-d" onClick={onConfirm}>
                    {confirmLabel}
                </button>
            </div>
        </Modal>
    )
}

export default ConfirmModal
