function Logo({ size = 34 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
            <rect width="34" height="34" rx="10" fill="#2234d8" />
            <circle cx="13.5" cy="17" r="6.2" fill="none" stroke="#fff" strokeWidth="2.6" />
            <circle cx="20.5" cy="17" r="6.2" fill="none" stroke="#ffc83d" strokeWidth="2.6" />
            <path d="M17 12a6.2 6.2 0 0 1 0 10" fill="none" stroke="#fff" strokeWidth="2.6" />
        </svg>
    )
}

export default Logo
