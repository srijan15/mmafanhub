'use client'
import { useState } from 'react'
import { UFC_EVENTS } from '@/lib/events'

const TIMEZONES = [
  { label: 'Pacific (PT)', offset: -8 },
  { label: 'Mountain (MT)', offset: -7 },
  { label: 'Central (CT)', offset: -6 },
  { label: 'Eastern (ET)', offset: -5 },
  { label: 'Atlantic (AT)', offset: -4 },
  { label: 'London (GMT)', offset: 0 },
  { label: 'Paris (CET)', offset: 1 },
  { label: 'Dubai (GST)', offset: 4 },
  { label: 'India (IST)', offset: 5.5 },
  { label: 'Singapore (SGT)', offset: 8 },
  { label: 'Tokyo (JST)', offset: 9 },
  { label: 'Sydney (AEST)', offset: 10 },
]

function convertTime(dateStr: string, tzOffset: number): { time: string; dayNote: string; date: string } {
  const d = new Date(dateStr)
  const utcMs = d.getTime() + d.getTimezoneOffset() * 60000
  const local = new Date(utcMs + tzOffset * 3600000)
  const h = local.getHours()
  const ampm = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  const mins = local.getMinutes().toString().padStart(2, '0')
  const origDate = new Date(utcMs)
  const dayDiff = Math.floor((local.getTime() - origDate.getTime() + 43200000) / 86400000)
  const dayNote = dayDiff > 0 ? '+1 day' : dayDiff < 0 ? '−1 day' : ''
  const date = local.toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' })
  return { time:`${h12}:${mins} ${ampm}`, dayNote, date }
}

export default function ScheduleTab() {
  const [tzOffset, setTzOffset] = useState(-5)
  const [reminders, setReminders] = useState<Record<string, boolean>>({})

  function toggleReminder(id: string) {
    setReminders(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const tzLabel = TIMEZONES.find(t => t.offset === tzOffset)?.label || 'Unknown'

  return (
    <div>
      {/* Timezone bar */}
      <div style={{
        display:'flex', alignItems:'center', gap:'12px',
        background:'#101010', border:'1px solid rgba(255,255,255,0.07)',
        borderRadius:'8px', padding:'10px 16px', marginBottom:'20px',
      }}>
        <span style={{ fontSize:'18px' }}>🌍</span>
        <span style={{ fontSize:'12px', color:'#888', textTransform:'uppercase', letterSpacing:'0.5px', whiteSpace:'nowrap' }}>Your timezone</span>
        <select
          style={{ background:'transparent', border:'none', color:'#F2F2F2', fontSize:'14px', fontFamily:'Inter, sans-serif', cursor:'pointer', outline:'none', flex:1 }}
          value={tzOffset}
          onChange={e => setTzOffset(parseFloat(e.target.value))}
        >
          {TIMEZONES.map(t => (
            <option key={t.offset} value={t.offset} style={{ background:'#161616' }}>{t.label} (UTC{t.offset >= 0 ? '+' : ''}{t.offset})</option>
          ))}
        </select>
      </div>

      {/* Events */}
      {UFC_EVENTS.map(event => {
        const { time, dayNote, date } = convertTime(event.date, tzOffset)
        const isPPV = event.type === 'ppv'
        return (
          <div key={event.id} style={{ background:'#101010', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'12px', overflow:'hidden', marginBottom:'14px' }}>
            {/* Event header */}
            <div style={{ padding:'14px 18px', borderBottom:'1px solid rgba(255,255,255,0.07)', display:'flex', alignItems:'center', justifyContent:'space-between', gap:'12px' }}>
              <div style={{ fontFamily:'Bebas Neue, sans-serif', fontSize:'20px', letterSpacing:'2px' }}>{event.name}</div>
              <span style={{
                fontSize:'10px', fontWeight:600, letterSpacing:'0.8px', textTransform:'uppercase',
                padding:'3px 10px', borderRadius:'99px',
                background: isPPV ? 'rgba(201,168,76,0.15)' : 'rgba(26,108,245,0.15)',
                color: isPPV ? '#F0C967' : '#4D8FF7',
                border: isPPV ? '1px solid rgba(201,168,76,0.3)' : '1px solid rgba(26,108,245,0.3)',
                whiteSpace:'nowrap',
              }}>
                {isPPV ? 'PPV' : 'Fight Night'}
              </span>
            </div>

            {/* Event meta */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
              {[
                { label: 'Date', value: date },
                { label: `Your time (${tzLabel.split(' ')[0]})`, value: <>{time}{dayNote && <span style={{ color:'#FF8F00', fontSize:'11px', marginLeft:'4px' }}>{dayNote}</span>}</> },
                { label: 'Venue', value: `${event.venue}, ${event.location}` },
              ].map((item, i) => (
                <div key={i} style={{ padding:'12px 18px', borderRight: i < 2 ? '1px solid rgba(255,255,255,0.07)' : 'none' }}>
                  <div style={{ fontSize:'10px', color:'#555', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'4px' }}>{item.label}</div>
                  <div style={{ fontSize:'13px', fontWeight:500 }}>{item.value}</div>
                </div>
              ))}
            </div>

            {/* Fights */}
            {event.fights.map((fight, fi) => {
              const rid = `${event.id}-${fi}`
              const isSet = !!reminders[rid]
              return (
                <div key={fight.id} style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  padding:'11px 18px',
                  borderBottom: fi < event.fights.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                  gap:'12px',
                }}>
                  <div>
                    <div style={{ fontSize:'14px', fontWeight:500, display:'flex', alignItems:'center', gap:'8px' }}>
                      {fight.f1} <span style={{ color:'#444', fontSize:'12px' }}>vs</span> {fight.f2}
                      {fight.titleFight && <span style={{ fontSize:'10px', padding:'2px 6px', borderRadius:'99px', background:'rgba(201,168,76,0.15)', color:'#F0C967', border:'1px solid rgba(201,168,76,0.3)' }}>TITLE</span>}
                    </div>
                    <div style={{ fontSize:'11px', color:'#888', marginTop:'2px' }}>{fight.tag} · {fight.weightClass}</div>
                  </div>
                  <button
                    onClick={() => toggleReminder(rid)}
                    style={{
                      display:'flex', alignItems:'center', gap:'5px',
                      fontSize:'11px', padding:'5px 12px', borderRadius:'99px',
                      border: isSet ? '1px solid rgba(201,168,76,0.5)' : '1px solid rgba(255,255,255,0.12)',
                      background: isSet ? 'rgba(201,168,76,0.1)' : 'transparent',
                      color: isSet ? '#F0C967' : '#888',
                      cursor:'pointer', fontFamily:'Inter, sans-serif', fontWeight:500,
                      transition:'all 0.2s', whiteSpace:'nowrap',
                    }}
                  >
                    {isSet ? '🔔 Set' : '🔕 Remind'}
                  </button>
                </div>
              )
            })}
          </div>
        )
      })}

      <style>{`select option { background: #161616; }`}</style>
    </div>
  )
}
