const COLORS = ["#2234d8", "#12141c", "#e0384a", "#0f7a49", "#7a4dd8", "#d8742a"]

function pickColor(name) {
    const sum = [...name].reduce((total, char) => total + char.charCodeAt(0), 0)
    return COLORS[sum % COLORS.length]
}

function initials(name) {
    return name
        .split(/[\s.]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join("")
}

function Avatar({ name, src, size = 40, className = "" }) {
    const style = { width: size, height: size, fontSize: Math.round(size * 0.36) }
    const label = (name || "").trim()

    if (src) {
        return (
            <span className={`av ${className}`} style={style}>
                <img src={src} alt="" />
            </span>
        )
    }

    if (!label) {
        return (
            <span className={`av ${className}`} style={{ ...style, background: "#c3c7da" }}>
                ?
            </span>
        )
    }

    return (
        <span className={`av ${className}`} style={{ ...style, background: pickColor(label) }}>
            {initials(label) || "?"}
        </span>
    )
}

export default Avatar
