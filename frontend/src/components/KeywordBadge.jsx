export default function KeywordBadge({ word, matched }) {
  return (
    <span style={{
      display: 'inline-block',
      padding: '3px 10px',
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 500,
      background: matched ? 'var(--green-dim)' : 'var(--red-dim)',
      color: matched ? 'var(--green)' : 'var(--red)',
      border: `1px solid color-mix(in srgb, ${matched ? 'var(--green)' : 'var(--red)'} 20%, transparent)`,
      margin: '3px',
    }}>
      {word}
    </span>
  )
}
