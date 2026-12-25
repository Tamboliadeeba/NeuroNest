/**
 * NeuroNestLogo — Bold "N" lettermark inside a circle ring.
 *
 * Elements (200×200 viewBox):
 *   • Full outer circle ring (gradient stroke)
 *   • Bold "N" letterform centered in the circle (gradient fill via text)
 *
 * Props:
 *   size      — px dimension. Default 40.
 *   className — optional CSS class.
 */
export default function NeuroNestLogo({ size = 40, className = '' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      aria-label="NeuroNest logo"
      role="img"
    >
      <defs>
        <linearGradient id="nlg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#E87AC8" />
          <stop offset="50%"  stopColor="#9B7FD4" />
          <stop offset="100%" stopColor="#72A8E8" />
        </linearGradient>
      </defs>

      {/* Filled gradient circle background */}
      <circle cx="100" cy="100" r="96" fill="url(#nlg)" />

      {/* Bold white "N" centered */}
      <text
        x="100"
        y="148"
        textAnchor="middle"
        fontFamily="-apple-system, 'Segoe UI', Arial, sans-serif"
        fontWeight="900"
        fontSize="140"
        fill="white"
        letterSpacing="-4"
      >N</text>
    </svg>
  )
}
