import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Trash2, ChevronRight } from 'lucide-react'
import { getHistory, deleteAnalysis } from '../utils/api'

const scoreColor = (s) =>
  s >= 75 ? 'var(--green)' : s >= 50 ? 'var(--accent)' : s >= 30 ? 'var(--yellow)' : 'var(--red)'

export default function HistoryPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    getHistory().then(setItems).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const remove = async (id, e) => {
    e.stopPropagation()
    if (!confirm('Delete this analysis?')) return
    await deleteAnalysis(id)
    setItems((prev) => prev.filter((x) => x.id !== id))
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 36 }}>
        <button onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', background: 'none', fontSize: 14 }}>
          <ArrowLeft size={16} />
        </button>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22 }}>Analysis History</h2>
        <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--text-muted)' }}>{items.length} records</span>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', paddingTop: 60 }}>Loading…</p>
      ) : items.length === 0 ? (
        <div style={{ textAlign: 'center', paddingTop: 80 }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>No analyses yet.</p>
          <Link to="/" style={{ padding: '10px 20px', background: 'var(--accent)', color: '#fff', borderRadius: 'var(--radius-sm)', fontWeight: 600, fontSize: 14 }}>
            Analyze a Resume
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => navigate(`/result/${item.id}`)}
              style={{
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '16px 20px',
                display: 'flex', alignItems: 'center', gap: 16,
                cursor: 'pointer', transition: 'border-color 0.2s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--border-light)'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              {/* Score */}
              <div style={{
                width: 48, height: 48, borderRadius: '50%', flexShrink: 0,
                background: `color-mix(in srgb, ${scoreColor(item.match_score)} 10%, transparent)`,
                border: `2px solid ${scoreColor(item.match_score)}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: 14, color: scoreColor(item.match_score),
                fontFamily: 'var(--font-display)',
              }}>
                {Math.round(item.match_score)}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.job_title}{item.company ? ` @ ${item.company}` : ''}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {item.resume_filename} · {new Date(item.created_at).toLocaleDateString()}
                </div>
              </div>

              <span style={{ fontSize: 12, color: scoreColor(item.match_score), fontWeight: 600, flexShrink: 0 }}>
                {item.overall_verdict}
              </span>

              <button
                onClick={(e) => remove(item.id, e)}
                style={{ color: 'var(--text-muted)', background: 'none', padding: 6, borderRadius: 6, flexShrink: 0 }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--red)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                <Trash2 size={15} />
              </button>

              <ChevronRight size={16} color="var(--text-muted)" />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
