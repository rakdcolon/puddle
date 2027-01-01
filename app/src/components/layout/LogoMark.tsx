export default function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <span
      className="inline-flex items-center align-middle not-italic text-ink"
      style={{
        gap: '0.22em',
        fontSize: size,
        fontFamily: 'Outfit, system-ui, sans-serif',
        fontWeight: 830,
        letterSpacing: '-0.055em',
        lineHeight: 1,
      }}
    >
      <span aria-hidden="true" className="puddle-mark size-[1em] shrink-0" />
      puddle
    </span>
  )
}
