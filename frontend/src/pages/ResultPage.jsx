import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, XCircle, Lightbulb, History } from 'lucide-react'
import { getAnalysis } from '../utils/api'
import ScoreRing from '../components/ScoreRing'
import KeywordBadge from '../components/KeywordBadge'

const verdictColor = {
  'Strong Match': 'var(--green)',
  'Good Match': 'var(--accent)',
  'Partial Match': 'var(--yellow)',
  'Weak Match': 'var(--red)',
}

function Section({ title, icon: Icon, color, children }) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', padding: 24,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <Icon size={18} color={color} />
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15, color }}>{title}</h3>
      </div>
      {children}
    </div>
  )
}

export default function ResultPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [result, setResult] = useState(location.state?.result || null)
  const [loading, setLoading] = useState(!result)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!result) {
      getAnalysis(id).then(setResult).catch(() => setError('Analysis not found.')).finally(() => setLoading(false))
    }
  }, [id])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', color: 'var(--text-secondary)' }}>
      Loading analysis…
    </div>
  )

  if (error) return (
    <div style={{ textAlign: 'center', padding: 80 }}>
      <p style={{ color: 'var(--red)', marginBottom: 20 }}>{error}</p>
      <button onClick={() => navigate('/')} style={{ padding: '10px 20px', background: 'var(--accent)', color: '#fff', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
        Back to Analyzer
      </button>
    </div>
  )

  if (!result) return null

  const vColor = verdictColor[result.overall_verdict] || 'var(--accent)'

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '40px 24px' }}>
      {/* Nav */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 36 }}>
        <button onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', background: 'none', fontSize: 14, fontWeight: 500 }}>
          <ArrowLeft size={16} /> New Analysis
        </button>
        <Link to="/history" style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: 14, fontWeight: 500 }}>
          <History size={15} /> History
        </Link>
      </div>

      {/* Hero card */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: '32px 28px',
        display: 'flex', gap: 32, alignItems: 'center', marginBottom: 24,
        flexWrap: 'wrap',
      }}>
        <ScoreRing score={result.match_score} />
        <div style={{ flex: 1, minWidth: 220 }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
            {result.resume_filename}
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22, marginBottom: 4 }}>
            {result.job_title}{result.company ? ` @ ${result.company}` : ''}
          </h2>
          <span style={{
            display: 'inline-block', padding: '4px 14px', borderRadius: 999,
            fontSize: 13, fontWeight: 600, color: vColor,
            background: `color-mix(in srgb, ${vColor} 10%, transparent)`, border: `1px solid color-mix(in srgb, ${vColor} 20%, transparent)`,
          }}>
            {result.overall_verdict}
          </span>
        </div>
      </div>

      {/* 3-col grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginBottom: 16 }}>
        <Section title="Strengths" icon={CheckCircle2} color="var(--green)">
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {result.strengths.map((s, i) => (
              <li key={i} style={{ display: 'flex', gap: 10, fontSize: 14, color: 'var(--text-primary)' }}>
                <CheckCircle2 size={15} color="var(--green)" style={{ flexShrink: 0, marginTop: 2 }} />
                {s}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Gaps" icon={XCircle} color="var(--red)">
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {result.gaps.map((g, i) => (
              <li key={i} style={{ display: 'flex', gap: 10, fontSize: 14, color: 'var(--text-primary)' }}>
                <XCircle size={15} color="var(--red)" style={{ flexShrink: 0, marginTop: 2 }} />
                {g}
              </li>
            ))}
          </ul>
        </Section>
      </div>

      {/* Suggestions */}
      <div style={{ marginBottom: 16 }}>
        <Section title="Improvement Suggestions" icon={Lightbulb} color="var(--yellow)">
          <ol style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {result.suggestions.map((s, i) => (
              <li key={i} style={{ display: 'flex', gap: 14, fontSize: 14, color: 'var(--text-primary)' }}>
                <span style={{
                  flexShrink: 0, width: 24, height: 24, borderRadius: '50%',
                  background: 'var(--yellow-dim)', color: 'var(--yellow)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700,
                }}>
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </Section>
      </div>

      {/* Keywords */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: 24
      }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15, marginBottom: 16 }}>Keyword Analysis</h3>
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 12, color: 'var(--green)', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            ✓ Matched ({result.keywords_matched.length})
          </div>
          <div>{result.keywords_matched.map((k) => <KeywordBadge key={k} word={k} matched={true} />)}</div>
        </div>
        <div>
          <div style={{ fontSize: 12, color: 'var(--red)', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            ✗ Missing ({result.keywords_missing.length})
          </div>
          <div>{result.keywords_missing.map((k) => <KeywordBadge key={k} word={k} matched={false} />)}</div>
        </div>
      </div>
    </div>
  )
}
