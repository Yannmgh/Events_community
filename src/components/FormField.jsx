function FormField({ label, error, optional, htmlFor, children }) {
    return (
        <label className={`f${error ? " err" : ""}`} htmlFor={htmlFor}>
            <span>
                {label}
                {optional && <em>optionnel</em>}
            </span>
            {children}
            <small className="msg">{error}</small>
        </label>
    )
}

export default FormField
