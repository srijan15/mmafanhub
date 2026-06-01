'use client'
import { useState, useEffect, useRef } from 'react'
import { UFC_ROSTER, DIVISIONS } from '@/lib/roster'
import { Fighter } from '@/types'

const S = {
  card: { background:'#101010', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'12px', padding:'20px', marginBottom:'16px' } as React.CSSProperties,
  label: { fontSize:'11px', letterSpacing:'1px', textTransform:'uppercase' as const, color:'#555', marginBottom:'6px', display:'block' },
  select: { width:'100%', background:'#161616', border:'1px solid rgba(255,255,255,0.12)', borderRadius:'8px', color:'#F2F2F2', padding:'10px 12px', fontSize:'14px', fontFamily:'Inter, sans-serif', cursor:'pointer', appearance:'none' as const, outline:'none' },
}

function StatBar({ label, v1, v2, max, suffix = '' }: { label: string; v1: number; v2: number; max: number; suffix?: string }) {
  const p1 = Math.min(50, Math.round((v1 / max) * 50))
  const p2 = Math.min(50, Math.round((v2 / max) * 50))
  const winner1 = v1 > v2
  const winner2 = v2 > v1
  return (
    <div style={{ display:'grid', gridTemplateColumns:'64px 1fr 64px', gap:'8px', alignItems:'center', marginBottom:'10px' }}>
      <div style={{ textAlign:'right', fontFamily:'JetBrains Mono, monospace', fontSize:'13px', fontWeight:500, color: winner1 ? '#4D8FF7' : '#555' }}>{v1}{suffix}</div>
      <div>
        <div style={{ fontSize:'10px', color:'#555', textAlign:'center', marginBottom:'4px', letterSpacing:'0.3px' }}>{label}</div>
        <div style={{ position:'relative', height:'4px', background:'#1E1E1E', borderRadius:'99px' }}>
          <div style={{ position:'absolute', right:'50%', top:0, height:'100%', width:`${p1}%`, background:'#1A6CF5', borderRadius:'99px 0 0 99px' }}/>
          <div style={{ position:'absolute', left:'50%', top:0, height:'100%', width:`${p2}%`, background:'#E8001D', borderRadius:'0 99px 99px 0' }}/>
        </div>
      </div>
      <div style={{ textAlign:'left', fontFamily:'JetBrains Mono, monospace', fontSize:'13px', fontWeight:500, color: winner2 ? '#FF6B6B' : '#555' }}>{v2}{suffix}</div>
    </div>
  )
}

export default function CompareTab() {
  const [division1, setDivision1] = useState('Lightweight')
  const [division2, setDivision2] = useState('Lightweight')
  const [f1Id, setF1Id] = useState('islam-makhachev')
  const [f2Id, setF2Id] = useState('charles-oliveira')
  const [analysis, setAnalysis] = useState('')
  const [loading, setLoading] = useState(false)
  const analysisRef = useRef('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const fighters1 = UFC_ROSTER.filter(f => f.division === division1)
  const fighters2 = UFC_ROSTER.filter(f => f.division === division2)
  const f1 = UFC_ROSTER.find(f => f.id === f1Id) || UFC_ROSTER[0]
  const f2 = UFC_ROSTER.find(f => f.id === f2Id) || UFC_ROSTER[1]

  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => fetchAnalysis(), 700)
    return () => clearTimeout(debounceRef.current)
  }, [f1Id, f2Id])

  useEffect(() => {
    const first = fighters1.find(f => f.id === f1Id) ? f1Id : fighters1[0]?.id
    if (first) setF1Id(first)
  }, [division1])

  useEffect(() => {
    const first = fighters2.find(f => f.id === f2Id) ? f2Id : fighters2[0]?.id
    if (first) setF2Id(first)
  }, [division2])

  async function fetchAnalysis() {
    setLoading(true)
    setAnalysis('')
    analysisRef.current = ''
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fighter1: f1, fighter2: f2 }),
      })
      if (!res.body) return
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        analysisRef.current += decoder.decode(value)
        setAnalysis(analysisRef.current)
      }
    } catch {
      setAnalysis('AI analysis unavailable.')
    } finally {
      setLoading(false)
    }
  }

  const STAT_DEFS = [
    { key:'slpm' as keyof typeof f1.stats, label:'Strikes / min', max:10 },
    { key:'strAcc' as keyof typeof f1.stats, label:'Strike accuracy', max:100, suffix:'%' },
    { key:'strDef' as keyof typeof f1.stats, label:'Strike defense', max:100, suffix:'%' },
    { key:'tdAvg' as keyof typeof f1.stats, label:'Takedowns / 15min', max:6 },
    { key:'tdAcc' as keyof typeof f1.stats, label:'TD accuracy', max:100, suffix:'%' },
    { key:'subAvg' as keyof typeof f1.stats, label:'Submissions / 15min', max:3 },
    { key:'kd' as keyof typeof f1.stats, label:'Knockdowns / 15min', max:4 },
  ]

  const FinishBar = ({ label, v, total, color }: { label: string; v: number; total: number; color: string }) => (
    <div style={{ marginBottom:'6px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', fontSize:'11px', color:'#888', marginBottom:'3px' }}>
        <span>{label}</span><span style={{ fontFamily:'JetBrains Mono,monospace', color }}>{v}</span>
      </div>
      <div style={{ height:'3px', background:'#1E1E1E', borderRadius:'99px' }}>
        <div style={{ height:'100%', width:`${total > 0 ? (v/total)*100 : 0}%`, background:color, borderRadius:'99px', transition:'width 0.5s' }}/>
      </div>
    </div>
  )

  const FighterCard = ({ f, color, avatarClass }: { f: Fighter; color: string; avatarClass: string }) => {
    const totalWins = f.stats.winByKO + f.stats.winBySub + f.stats.winByDec
    return (
      <div style={{ background:'#161616', borderRadius:'10px', padding:'16px', textAlign:'center', border:`1px solid rgba(255,255,255,0.06)` }}>
        <div style={{
          width:'60px', height:'60px', borderRadius:'50%', margin:'0 auto 10px',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontFamily:'Bebas Neue, sans-serif', fontSize:'20px', letterSpacing:'1px',
          background:`${color}20`, border:`1px solid ${color}50`, color,
        }}>
          {f.name.split(' ').map(w => w[0]).join('').slice(0,2)}
        </div>
        <div style={{ fontFamily:'Bebas Neue, sans-serif', fontSize:'20px', letterSpacing:'1px' }}>{f.name}</div>
        {f.nickname && <div style={{ fontSize:'12px', color:'#888', marginTop:'2px' }}>"{f.nickname}"</div>}
        <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:'13px', color:'#C9A84C', fontWeight:500, margin:'6px 0 2px' }}>{f.record}</div>
        <div style={{ fontSize:'11px', color:'#555', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'12px' }}>
          {f.country} {f.division}
        </div>
        <div style={{ borderTop:'1px solid rgba(255,255,255,0.06)', paddingTop:'10px', textAlign:'left' }}>
          <FinishBar label="KO/TKO" v={f.stats.winByKO} total={totalWins} color="#E8001D" />
          <FinishBar label="Submission" v={f.stats.winBySub} total={totalWins} color="#C9A84C" />
          <FinishBar label="Decision" v={f.stats.winByDec} total={totalWins} color="#1A6CF5" />
        </div>
        {f.age && (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'6px', marginTop:'10px', fontSize:'11px' }}>
            <div style={{ background:'#1E1E1E', borderRadius:'6px', padding:'6px' }}>
              <div style={{ color:'#555' }}>Age</div>
              <div style={{ color:'#F2F2F2', fontWeight:500 }}>{f.age}</div>
            </div>
            <div style={{ background:'#1E1E1E', borderRadius:'6px', padding:'6px' }}>
              <div style={{ color:'#555' }}>Reach</div>
              <div style={{ color:'#F2F2F2', fontWeight:500 }}>{f.reach || '—'}</div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <div style={S.card}>
        <div style={{ fontFamily:'Bebas Neue, sans-serif', fontSize:'20px', letterSpacing:'2px', color:'#C9A84C', marginBottom:'16px' }}>
          ⚔ Fighter Comparison
        </div>

        {/* Fighter selectors */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 48px 1fr', gap:'12px', alignItems:'end', marginBottom:'20px' }}>
          <div>
            <label style={S.label}>Division 1</label>
            <select style={{...S.select, marginBottom:'8px'}} value={division1} onChange={e => setDivision1(e.target.value)}>
              {DIVISIONS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <label style={S.label}>Fighter 1</label>
            <select style={{...S.select, borderColor:'rgba(26,108,245,0.4)'}} value={f1Id} onChange={e => setF1Id(e.target.value)}>
              {fighters1.map(f => <option key={f.id} value={f.id}>{f.rank !== undefined ? `#${f.rank === 'C' ? 'C' : f.rank} ` : ''}{f.name}</option>)}
            </select>
          </div>
          <div style={{ textAlign:'center', fontFamily:'Bebas Neue, sans-serif', fontSize:'20px', color:'#555', paddingBottom:'4px' }}>VS</div>
          <div>
            <label style={S.label}>Division 2</label>
            <select style={{...S.select, marginBottom:'8px'}} value={division2} onChange={e => setDivision2(e.target.value)}>
              {DIVISIONS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <label style={S.label}>Fighter 2</label>
            <select style={{...S.select, borderColor:'rgba(232,0,29,0.4)'}} value={f2Id} onChange={e => setF2Id(e.target.value)}>
              {fighters2.map(f => <option key={f.id} value={f.id}>{f.rank !== undefined ? `#${f.rank === 'C' ? 'C' : f.rank} ` : ''}{f.name}</option>)}
            </select>
          </div>
        </div>

        {/* Fighter profiles */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'20px' }}>
          <FighterCard f={f1} color="#4D8FF7" avatarClass="av1" />
          <FighterCard f={f2} color="#FF6B6B" avatarClass="av2" />
        </div>

        {/* Stat bars */}
        <div style={{ borderTop:'1px solid rgba(255,255,255,0.07)', paddingTop:'16px' }}>
          <div style={{ display:'grid', gridTemplateColumns:'64px 1fr 64px', gap:'8px', marginBottom:'12px' }}>
            <div style={{ textAlign:'right', fontSize:'11px', color:'#4D8FF7', letterSpacing:'0.5px' }}>{f1.name.split(' ').slice(-1)[0]}</div>
            <div style={{ textAlign:'center', fontSize:'11px', color:'#555', textTransform:'uppercase', letterSpacing:'1px' }}>Stat</div>
            <div style={{ textAlign:'left', fontSize:'11px', color:'#FF6B6B', letterSpacing:'0.5px' }}>{f2.name.split(' ').slice(-1)[0]}</div>
          </div>
          {STAT_DEFS.map(s => (
            <StatBar key={s.key} label={s.label} v1={f1.stats[s.key] as number} v2={f2.stats[s.key] as number} max={s.max} suffix={s.suffix} />
          ))}
        </div>

        {/* AI analysis */}
        <div style={{
          marginTop:'20px',
          background:'linear-gradient(135deg, rgba(232,0,29,0.06), rgba(201,168,76,0.06))',
          border:'1px solid rgba(201,168,76,0.2)',
          borderRadius:'10px',
          padding:'14px 16px',
          minHeight:'80px',
        }}>
          <div style={{ fontSize:'10px', letterSpacing:'1.5px', textTransform:'uppercase', color:'#C9A84C', marginBottom:'8px', display:'flex', alignItems:'center', gap:'6px' }}>
            <span style={{ width:'6px', height:'6px', background:'#C9A84C', borderRadius:'50%', display:'inline-block', animation:'pulse 1.5s infinite' }}/>
            AI Matchup Analysis
          </div>
          <div style={{ fontSize:'13px', lineHeight:'1.7', color:'#D0D0D0' }}>
            {loading && !analysis && (
              <span>Analyzing <span style={{ animation:'blink 1.4s infinite both' }}>.</span><span style={{ animation:'blink 1.4s 0.2s infinite both' }}>.</span><span style={{ animation:'blink 1.4s 0.4s infinite both' }}>.</span></span>
            )}
            {analysis || (!loading && 'Select two fighters to generate AI-powered matchup analysis.')}
            {loading && analysis && <span style={{ opacity:0.5 }}>▍</span>}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes blink { 0%,80%,100%{opacity:0} 40%{opacity:1} }
        select option { background:#161616; }
      `}</style>
    </div>
  )
}
