export default function LogoMark({ size = 26 }: { size?: number }) {
  return (
    <span className="flex items-center gap-[7px]" aria-label="puddle">
      <img
        aria-hidden="true"
        alt=""
        src="/daily/puddle.svg"
        width="48"
        height="36"
        className="puddle-mark"
        style={{ width: size * 1.2, height: 'auto', flexShrink: 0 }}
      />
      <span
        style={{
          fontSize: size,
          fontWeight: 500,
          letterSpacing: '-0.4px',
          lineHeight: 1,
          color: 'var(--color-ink)',
          fontStyle: 'normal',
        }}
      >
        puddle
      </span>
    </span>
  )
}
