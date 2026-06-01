'use client'
import { useState } from 'react'
import CompareTab from '@/components/CompareTab'
import ScheduleTab from '@/components/ScheduleTab'
import NewsTab from '@/components/NewsTab'
import PicksTab from '@/components/PicksTab'

const TABS = [
  { id: 'compare', label: '⚔ Compare', desc: 'Head-to-head stats' },
  { id: 'schedule', label: '📅 Schedule', desc: 'Events & timezone' },
  { id: 'news', label: '📰 News', desc: 'Spoiler-free feed' },
  { id: 'picks', label: '🎯 Picks', desc: 'Predict fights' },
]

export default function Home() {
  const [activeTab, setActiveTab] = useState('compare')

  return (
    <div style={{minHeight:'100vh',background:'#080808'}}>
      {/* Header */}
      <header style={{
        background:'#0D0D0D',
        borderBottom:'1px solid rgba(255,255,255,0.07)',
        padding:'0 24px',
        height:'60px',
        display:'flex',
        alignItems:'center',
        justifyContent:'space-between',
        position:'sticky',
        top:0,
        zIndex:100,
      }}>
        <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
          <span style={{
            width:'8px',height:'8px',
            background:'#E8001D',
            borderRadius:'50%',
            display:'inline-block',
            animation:'pulse 2s infinite',
            boxShadow:'0 0 8px #E8001D',
          }}/>
          <span style={{
            fontFamily:'Bebas Neue, sans-serif',
            fontSize:'24px',
            letterSpacing:'3px',
            color:'#F2F2F2',
          }}>
            UFC <span style={{color:'#E8001D'}}>FAN HUB</span>
          </span>
        </div>
        <div style={{fontSize:'12px',color:'#555',letterSpacing:'1px',fontFamily:'JetBrains Mono, monospace'}}>
          STATS · SCHEDULE · NEWS · PICKS
        </div>
      </header>

      {/* Nav */}
      <nav style={{
        background:'#0D0D0D',
        borderBottom:'1px solid rgba(255,255,255,0.07)',
        display:'flex',
        padding:'0 24px',
        overflowX:'auto',
      }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding:'14px 20px',
              fontSize:'13px',
              fontWeight:500,
              letterSpacing:'0.5px',
              textTransform:'uppercase',
              color: activeTab === tab.id ? '#E8001D' : '#888',
              background:'none',
              border:'none',
              borderBottom: activeTab === tab.id ? '2px solid #E8001D' : '2px solid transparent',
              cursor:'pointer',
              whiteSpace:'nowrap',
              fontFamily:'Inter, sans-serif',
              transition:'color 0.2s',
            }}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Content */}
      <main style={{maxWidth:'960px',margin:'0 auto',padding:'28px 24px'}}>
        {activeTab === 'compare' && <CompareTab />}
        {activeTab === 'schedule' && <ScheduleTab />}
        {activeTab === 'news' && <NewsTab />}
        {activeTab === 'picks' && <PicksTab />}
      </main>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes blink { 0%,80%,100%{opacity:0} 40%{opacity:1} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:translateY(0)} }
      `}</style>
    </div>
  )
}
