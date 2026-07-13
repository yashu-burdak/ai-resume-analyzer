import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, FileText, Briefcase, Building2, Loader2, AlertCircle } from 'lucide-react'
import { analyzeResume } from '../utils/api'

export default function UploadPage() {
  const navigate = useNavigate()
  const fileRef = useRef(null)
  const [file, setFile] = useState(null)
  const [jobTitle, setJobTitle] = useState('')
  const [company, setCompany] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)

  const handleFile = (f) => {
    if (!f) return
    const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
    if (!allowed.includes(f.type) && !f.name.match(/\.(pdf|docx|txt)$/i)) {
      setError('Please upload a PDF, DOCX, or TXT file.')
      return
    }
    setFile(f)
    setError('')
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleSubmit = async () => {
    if (!file) return setError('Please upload your resume.')
    if (!jobTitle.trim()) return setError('Job title is required.')
    if (jobDescription.trim().length < 50) return setError('Job description must be at least 50 characters.')

    setError('')
    setLoading(true)

    const fd = new FormData()
    fd.append('resume', file)
    fd.append('job_title', jobTitle)
    fd.append('company', company)
    fd.append('job_description', jobDescription)

    try {
      const result = await analyzeResume(fd)
      navigate(`/result/${result.id}`, { state: { result } })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '48px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 48, textAlign: 'center' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 10,
          background: 'var(--accent-dim)', border: '1px solid color-mix(in srgb, var(--accent) 20%, transparent)',
          borderRadius: 999, padding: '6px 16px', marginBottom: 20
        }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} />
          <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.08em' }}>POWERED BY CLAUDE AI</span>
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.15, marginBottom: 12 }}>
          Resume–JD<br />Match Analyzer
        </h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: 440, margin: '0 auto' }}>
          Upload your resume and paste a job description. Get a precise match score and targeted suggestions in seconds.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          style={{
            border: `2px dashed ${dragging ? 'var(--accent)' : file ? 'var(--green)' : 'var(--border-light)'}`,
            borderRadius: 'var(--radius-lg)',
            background: dragging ? 'var(--accent-dim)' : file ? 'var(--green-dim)' : 'var(--bg-card)',
            padding: 36,
            cursor: 'pointer',
            textAlign: 'center',
            transition: 'all 0.2s ease',
          }}
        >
          <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" onChange={(e) => handleFile(e.target.files[0])} style={{ display: 'none' }} />
          {file ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
              <FileText size={22} color="var(--green)" />
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 600, color: 'var(--green)' }}>{file.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{(file.size / 1024).toFixed(1)} KB — click to change</div>
              </div>
            </div>
          ) : (
            <>
              <Upload size={28} color="var(--text-muted)" style={{ marginBottom: 12 }} />
              <div style={{ fontWeight: 500, marginBottom: 4 }}>Drop your resume here</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>PDF, DOCX, or TXT · max 5 MB</div>
            </>
          )}
        </div>

        {/* Job Info Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {[
            { label: 'Job Title', value: jobTitle, set: setJobTitle, placeholder: 'e.g. Backend Engineer', icon: Briefcase, required: true },
            { label: 'Company', value: company, set: setCompany, placeholder: 'e.g. Sarvam AI', icon: Building2, required: false },
          ].map(({ label, value, set, placeholder, icon: Icon, required }) => (
            <div key={label}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                <Icon size={13} />
                {label}{required && <span style={{ color: 'var(--accent)' }}>*</span>}
              </label>
              <input
                value={value}
                onChange={(e) => set(e.target.value)}
                placeholder={placeholder}
                style={{
                  width: '100%', padding: '10px 14px',
                  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontSize: 14,
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
          ))}
        </div>

        {/* JD textarea */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Job Description <span style={{ color: 'var(--accent)' }}>*</span>
          </label>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the full job description here…"
            rows={10}
            style={{
              width: '100%', padding: '12px 14px',
              background: 'var(--bg-elevated)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontSize: 14,
              resize: 'vertical', lineHeight: 1.6,
              transition: 'border-color 0.2s',
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
          />
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            {jobDescription.length} chars {jobDescription.length < 50 && jobDescription.length > 0 && <span style={{ color: 'var(--yellow)' }}>— need at least 50</span>}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', background: 'var(--red-dim)', border: '1px solid color-mix(in srgb, var(--red) 20%, transparent)', borderRadius: 'var(--radius-sm)' }}>
            <AlertCircle size={16} color="var(--red)" />
            <span style={{ fontSize: 14, color: 'var(--red)' }}>{error}</span>
          </div>
        )}

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            padding: '14px 24px',
            background: loading ? 'var(--border)' : 'var(--accent)',
            color: loading ? 'var(--text-muted)' : '#fff',
            borderRadius: 'var(--radius)',
            fontSize: 15, fontWeight: 600,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            transition: 'all 0.2s',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
          onMouseEnter={(e) => !loading && (e.target.style.background = 'var(--accent-hover)')}
          onMouseLeave={(e) => !loading && (e.target.style.background = 'var(--accent)')}
        >
          {loading ? (
            <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Analyzing with AI…</>
          ) : (
            'Analyze Resume'
          )}
        </button>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
