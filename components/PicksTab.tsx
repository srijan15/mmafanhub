'use client'
import { useState } from 'react'
import { UFC_EVENTS } from '@/lib/events'
import { Pick } from '@/types'

const LEADERBOARD = [
  { name:'OctagonOracle', score:847, acc:'73%', picks:42 },
  { name:'FightIQ_Pro', score:792, acc:'68%', picks:38 },
  { name:'KnockoutKing', score:751, acc:'65%', picks:45 },
  { name:'GrappleGod', score:698, acc:'61%', picks:36 },
  { name:'StrikeStat', score:634, acc:'58%', picks:31 },
  { name:'TapOrSnap', score:591, acc:'55%', picks:29 },
]

export default function PicksTab() {
  const [selectedEvent, setSelectedEvent] = useState(UFC_EVENTS[0].id)
  const [selectedFight, setSelectedFight] = useState<string | null>(null)
  const [selectedWinner, setSelectedWinner] = useState<string | null>(null)
  const [method, setMethod] = useState('decision')
  const [round, setRound] = useState('r3')
  const [picks, setPicks] = useState<Pick[]>([])
  const [toastMsg, setToastMsg] = useState('')

  const event = UFC_EVENTS.find(e => e.id === selectedEvent)!
  const fight = event.fights.find(f => f.id === selectedFight)

  function showToast(msg: string) {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(''), 3000)
  }

  function submitPick() {
    if (!fight || !selectedWinner) { showToast('Select a fight and pick a winner first!'); return }
    const pick: Pick = { fightId: fight.id, winner: selectedWinner, method, round, confidence: 75 }
    setPicks(prev => [...prev.filter(p => p.fightId !== fight.id), pick])
    showToast(`✅ Locked: ${selectedWinner} by ${method.replace('-', '/')} (${round.toUpperCase()})`)
    setSelectedFight(null)
    setSelectedWinner(null)
  }

  const selectStyle = {
    width:'100%', background:'#161616', border:'1px solid rgba(255,255,255,0.12)',
    borderRadius:'8px', color:'#F2F2F2', padding:'9px 12px', fontSize:'13px',
    fontFamily:'Inter, sans-serif', cursor:'pointer', appearance:'none' as const, outline:'none',
  }

  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:'16px', alignItems:'start' }}>
      {/* Left: Make picks */}
      <div>
        <div style={{ background:'#101010', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'12px', padding:'20px', marginBottom:'16px' }}>
          <div style={{ fontFamily:'Bebas Neue, sans-serif', fontSize:'20px', letterSpacing:'2px', color:'#C9A84C', marginBottom:'16px' }}>🎯 Make Your Pick</div>

          {/* Event selector */}
          <div style={{ marginBottom:'16px' }}>
            <label style={{ fontSize:'11px', letterSpacing:'1px', textTransform:'uppercase' as const, color:'#555', marginBottom:'6px', display:'block' }}>Event</label>
            <select style={selectStyle} value={selectedEvent} onChange={e => { setSelectedEvent(e.target.value); setSelectedFight(null); setSelectedWinner(null) }}>
              {UFC_EVENTS.map(ev => <option key={ev.id} value={ev.id} style={{ background:'#161616' }}>{ev.name}</option>)}
            </select>
          </div>

          {/* Fights */}
          <div style={{ marginBottom:'16px' }}>
            <label style={{ fontSize:'11px', letterSpacing:'1px', textTransform:'uppercase' as const, color:'#555', marginBottom:'10px', display:'block' }}>Select Fight</label>
            {event.fights.map(fight => {
              const myPick = picks.find(p => p.fightId === fight.id)
              const isSelected = selectedFight === fight.id
              return (
                <div
                  key={fight.id}
                  onClick={() => { setSelectedFight(fight.id); setSelectedWinner(null) }}
                  style={{
                    background: isSelected ? 'rgba(232,0,29,0.08)' : '#161616',
                    border: isSelected ? '1px solid rgba(232,0,29,0.3)' : '1px solid rgba(255,255,255,0.06)',
                    borderRadius:'8px', padding:'10px 14px', marginBottom:'8px',
                    cursor:'pointer', transition:'all 0.15s',
                  }}
                >
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <div>
                      <div style={{ fontSize:'13px', fontWeight:500 }}>{fight.f1} <span style={{ color:'#444' }}>vs</span> {fight.f2}</div>
                      <div style={{ fontSize:'11px', color:'#888', marginTop:'2px' }}>{fight.tag} · {fight.weightClass}{fight.titleFight ? ' 🏆' : ''}</div>
                    </div>
                    {myPick && (
                      <div style={{ fontSize:'11px', color:'#C9A84C', textAlign:'right' }}>
                        ✓ {myPick.winner.split(' ').slice(-1)[0]}
                        <div style={{ color:'#555' }}>{myPick.method}</div>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Winner selection */}
          {fight && (
            <div style={{ marginBottom:'16px', animation:'fadeIn 0.2s ease' }}>
              <label style={{ fontSize:'11px', letterSpacing:'1px', textTransform:'uppercase' as const, color:'#555', marginBottom:'10px', display:'block' }}>Pick Winner: {fight.f1} vs {fight.f2}</label>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px' }}>
                {[fight.f1, fight.f2].map((name, i) => {
                  const isMe = selectedWinner === name
                  const color = i === 0 ? '#4D8FF7' : '#FF6B6B'
                  return (
                    <button
                      key={name}
                      onClick={() => setSelectedWinner(name)}
                      style={{
                        background: isMe ? `${color}15` : '#161616',
                        border: isMe ? `2px solid ${color}` : '1px solid rgba(255,255,255,0.08)',
                        borderRadius:'8px', padding:'12px', cursor:'pointer',
                        color:'#F2F2F2', fontFamily:'Inter, sans-serif', textAlign:'center' as const,
                        transition:'all 0.15s',
                      }}
                    >
                      <div style={{ fontSize:'13px', fontWeight:600 }}>{name}</div>
                      <div style={{ fontSize:'11px', color:'#888', marginTop:'3px' }}>{i === 0 ? 'Fighter 1' : 'Fighter 2'}</div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Method & Round */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px', marginBottom:'16px' }}>
            <div>
              <label style={{ fontSize:'11px', letterSpacing:'1px', textTransform:'uppercase' as const, color:'#555', marginBottom:'6px', display:'block' }}>Method</label>
              <select style={selectStyle} value={method} onChange={e => setMethod(e.target.value)}>
                <option value="decision" style={{ background:'#161616' }}>Decision</option>
                <option value="ko-tko" style={{ background:'#161616' }}>KO / TKO</option>
                <option value="submission" style={{ background:'#161616' }}>Submission</option>
                <option value="dq" style={{ background:'#161616' }}>DQ</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize:'11px', letterSpacing:'1px', textTransform:'uppercase' as const, color:'#555', marginBottom:'6px', display:'block' }}>Round</label>
              <select style={selectStyle} value={round} onChange={e => setRound(e.target.value)}>
                {['r1','r2','r3','r4','r5'].map(r => <option key={r} value={r} style={{ background:'#161616' }}>{r.toUpperCase()}</option>)}
              </select>
            </div>
          </div>

          <button
            onClick={submitPick}
            style={{
              width:'100%', background:'#E8001D', border:'none', borderRadius:'8px',
              color:'white', padding:'12px', fontFamily:'Bebas Neue, sans-serif',
              fontSize:'18px', letterSpacing:'2px', cursor:'pointer',
              transition:'background 0.2s', opacity: (!selectedFight || !selectedWinner) ? 0.5 : 1,
            }}
          >
            Lock In Pick ↗
          </button>

          {toastMsg && (
            <div style={{
              marginTop:'12px', fontSize:'13px', color:'#C9A84C',
              padding:'8px 12px', background:'rgba(201,168,76,0.1)', borderRadius:'6px',
              border:'1px solid rgba(201,168,76,0.2)', animation:'fadeIn 0.2s ease',
            }}>
              {toastMsg}
            </div>
          )}
        </div>

        {/* My picks */}
        {picks.length > 0 && (
          <div style={{ background:'#101010', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'12px', padding:'20px' }}>
            <div style={{ fontFamily:'Bebas Neue, sans-serif', fontSize:'18px', letterSpacing:'2px', color:'#C9A84C', marginBottom:'14px' }}>My Picks ({picks.length})</div>
            {picks.map((p, i) => (
              <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize:'13px', fontWeight:500 }}>{p.winner}</div>
                <div style={{ fontSize:'12px', color:'#888' }}>{p.method} · {p.round.toUpperCase()}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right: Leaderboard */}
      <div>
        <div style={{ background:'#101010', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'12px', padding:'20px', marginBottom:'16px' }}>
          <div style={{ fontFamily:'Bebas Neue, sans-serif', fontSize:'18px', letterSpacing:'2px', color:'#C9A84C', marginBottom:'14px' }}>🏆 Leaderboard</div>
          {LEADERBOARD.map((entry, i) => {
            const rankColor = i === 0 ? '#F0C967' : i === 1 ? '#C0C0C0' : i === 2 ? '#CD7F32' : '#555'
            return (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:'10px', padding:'9px 0', borderBottom: i < LEADERBOARD.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:'14px', fontWeight:500, color:rankColor, width:'24px', textAlign:'center' }}>{i+1}</div>
                <div style={{ flex:1, fontSize:'13px', fontWeight:500 }}>{entry.name}</div>
                <div style={{ fontSize:'11px', color:'#888' }}>{entry.acc}</div>
                <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:'13px', color:'#00C853', fontWeight:500 }}>{entry.score}</div>
              </div>
            )
          })}
        </div>

        {/* Stats */}
        <div style={{ background:'#101010', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'12px', padding:'20px' }}>
          <div style={{ fontFamily:'Bebas Neue, sans-serif', fontSize:'16px', letterSpacing:'2px', color:'#C9A84C', marginBottom:'14px' }}>Your Stats</div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px' }}>
            {[
              { label:'Picks Made', value:picks.length, color:'#F2F2F2' },
              { label:'Accuracy', value: picks.length > 0 ? '—' : '—', color:'#00C853' },
            ].map((stat, i) => (
              <div key={i} style={{ background:'#161616', borderRadius:'8px', padding:'14px', textAlign:'center' }}>
                <div style={{ fontSize:'10px', color:'#555', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'6px' }}>{stat.label}</div>
                <div style={{ fontFamily:'Bebas Neue, sans-serif', fontSize:'28px', color:stat.color }}>{stat.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:translateY(0)} }
        select option { background: #161616; }
      `}</style>
    </div>
  )
}
