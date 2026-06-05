import React from 'react';

const ReportItem = ({ date, name, status }) => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    padding: '20px 32px',
    background: 'rgba(255, 255, 255, 0.02)',
    borderRadius: '20px',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    marginBottom: '12px',
    transition: 'all 0.2s ease'
  }}
  onMouseEnter={e => {
    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
  }}
  onMouseLeave={e => {
    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.05)';
  }}>
    <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '14px', width: '120px' }}>{date}</div>
    <div style={{ color: '#fff', fontWeight: 600, flex: 1 }}>{name}</div>
    <div style={{ 
      padding: '6px 12px', 
      borderRadius: '8px', 
      fontSize: '12px', 
      fontWeight: 700,
      background: status === 'Ready' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(59, 130, 246, 0.1)',
      color: status === 'Ready' ? '#10b981' : '#3b82f6'
    }}>{status}</div>
    <button style={{ background: 'transparent', border: 'none', color: '#10b981', fontWeight: 600, cursor: 'pointer' }}>Download</button>
  </div>
);

export default function Report() {
  return (
    <div style={{ animation: 'fadeIn 0.8s ease-out' }}>
      <header style={{ marginBottom: '48px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: '42px', fontWeight: 800, background: 'linear-gradient(to right, #fff, rgba(255,255,255,0.5))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '12px' }}>
            Intelligence Reports
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '18px', maxWidth: '600px' }}>
            Comprehensive documentation of automated hazard assessments and regional impact studies.
          </p>
        </div>
        <button style={{
          background: 'rgba(255,255,255,0.05)',
          color: '#fff',
          border: '1px solid rgba(255,255,255,0.1)',
          padding: '12px 24px',
          borderRadius: '12px',
          fontSize: '14px',
          fontWeight: 600,
          cursor: 'pointer'
        }}>
          Generate New Report
        </button>
      </header>

      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'rgba(255,255,255,0.2)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '16px' }}>Recent Reports</h3>
        <ReportItem date="June 05, 2026" name="Global Atmospheric Hazard Assessment Q2" status="Ready" />
        <ReportItem date="June 03, 2026" name="Regional Air Quality Analysis - South Asia" status="Ready" />
        <ReportItem date="May 28, 2026" name="Methane Emission Trends 2026" status="Processing" />
        <ReportItem date="May 15, 2026" name="Strategic Environmental Impact Document" status="Ready" />
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
