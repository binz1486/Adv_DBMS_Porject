import React, { useState } from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { useAuth } from '../App';

/* ─── Mock Data for Report PDF ─── */
const MOCK_DB_DATA = {
  'Location': [
    ['ID', 'City', 'Country', 'Population'],
    ['1', 'Narowal', 'Pakistan', '100k+'],
    ['2', 'Lahore', 'Pakistan', '11M+'],
    ['3', 'Karachi', 'Pakistan', '15M+'],
  ],
  'Air Quality': [
    ['Recorded At', 'Value', 'Category', 'City'],
    ['2026-06-05 10:00', '42.5', 'Good', 'Narowal'],
    ['2026-06-05 10:15', '156.2', 'Unhealthy', 'Lahore'],
  ],
  'AQI': [
    ['Factor', 'Min', 'Max', 'Average'],
    ['PM2.5', '12', '180', '45'],
    ['PM10', '20', '220', '65'],
  ],
  'Weather': [
    ['Month', 'Temp (°C)', 'Humidity (%)', 'Rain (mm)'],
    ['June', '42', '45', '120'],
    ['July', '38', '65', '240'],
  ],
  'Disasters': [
    ['Event', 'Location', 'Severity', 'Status'],
    ['Heatwave', 'Punjab', 'Critical', 'Ongoing'],
    ['Urban Flooding', 'Sindh', 'High', 'Predicted'],
  ],
  'Emissions': [
    ['Source', 'CO2 (tons)', 'Methane', 'Nitrous'],
    ['Industrial', '1.2M', '450k', '12k'],
    ['Transport', '800k', '120k', '5k'],
  ],
  'Pollutants': [
    ['Pollutant', 'Level (mg/m³)', 'Threshold'],
    ['CO', '0.8', '10.0'],
    ['NO2', '45.2', '200.0'],
  ]
};

const ReportItem = ({ date, name, status, onDownload }) => (
  <div style={{
    display: 'flex', alignItems: 'center', gap: '24px', padding: '20px 32px',
    background: 'rgba(255, 255, 255, 0.02)', borderRadius: '20px',
    border: '1px solid rgba(255, 255, 255, 0.05)', marginBottom: '12px',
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
      padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 700,
      background: status === 'Ready' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(59, 130, 246, 0.1)',
      color: status === 'Ready' ? '#10b981' : '#3b82f6'
    }}>{status}</div>
    <button 
      onClick={onDownload}
      disabled={status !== 'Ready'}
      style={{ 
        background: 'transparent', border: 'none', color: '#10b981', 
        fontWeight: 600, cursor: status === 'Ready' ? 'pointer' : 'not-allowed',
        opacity: status === 'Ready' ? 1 : 0.5
      }}
    >Download PDF</button>
  </div>
);

const GenerateModal = ({ isOpen, onClose, onGenerate }) => {
  const [selectedTables, setSelectedTables] = useState(['Air Quality']);
  const [password, setPassword] = useState('');
  const [channel, setChannel] = useState('Download');
  const [emails, setEmails] = useState(['']);

  if (!isOpen) return null;

  const tables = Object.keys(MOCK_DB_DATA);

  const toggleTable = (t) => {
    if (selectedTables.includes(t)) {
      setSelectedTables(selectedTables.filter(x => x !== t));
    } else {
      setSelectedTables([...selectedTables, t]);
    }
  };

  const addEmail = () => setEmails([...emails, '']);
  const removeEmail = (index) => setEmails(emails.filter((_, i) => i !== index));
  const updateEmail = (index, val) => {
    const next = [...emails];
    next[index] = val;
    setEmails(next);
  };

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px', animation: 'fadeIn 0.2s ease-out'
    }}>
      <div style={{
        background: '#0d1117', border: '1px solid #30363d',
        borderRadius: '24px', width: '100%', maxWidth: '500px',
        padding: '32px', boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
        maxHeight: '90vh', overflowY: 'auto'
      }}>
        <h2 style={{ color: '#fff', fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>Generate Report</h2>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', marginBottom: '24px' }}>Configure your intelligence documentation settings.</p>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px' }}>Include Tables</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {tables.map(t => (
              <button key={t} onClick={() => toggleTable(t)} style={{
                padding: '8px 16px', borderRadius: '12px', fontSize: '12px', fontWeight: 600,
                border: selectedTables.includes(t) ? '1px solid #10b981' : '1px solid #30363d',
                background: selectedTables.includes(t) ? 'rgba(16,185,129,0.1)' : 'transparent',
                color: selectedTables.includes(t) ? '#10b981' : 'rgba(255,255,255,0.4)',
                cursor: 'pointer', transition: 'all 0.2s'
              }}>{t}</button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px' }}>Set Encryption (Optional)</label>
          <input type="password" placeholder="PDF Password" value={password} onChange={e => setPassword(e.target.value)}
            style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid #30363d', color: '#fff', outline: 'none', fontSize: '14px' }} />
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px' }}>Share Channel</label>
          <select value={channel} onChange={e => setChannel(e.target.value)}
            style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid #30363d', color: '#fff', outline: 'none', fontSize: '14px', cursor: 'pointer' }}>
            <option value="Download" style={{ background: '#0d1117' }}>Direct Download</option>
            <option value="Email" style={{ background: '#0d1117' }}>Send via Email</option>
          </select>
        </div>

        {channel === 'Email' && (
          <div style={{ marginBottom: '32px', animation: 'fadeIn 0.2s ease-out' }}>
            <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px' }}>Recipient Emails</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {emails.map((email, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input type="email" placeholder="recipient@example.com" value={email} onChange={e => updateEmail(idx, e.target.value)}
                    style={{ flex: 1, padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: email && !validateEmail(email) ? '1px solid #ef4444' : '1px solid #30363d', color: '#fff', outline: 'none', fontSize: '13px' }} />
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {emails.length > 1 && (
                      <button onClick={() => removeEmail(idx)} style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '18px', fontWeight: 700 }}>–</button>
                    )}
                    {idx === emails.length - 1 && (
                      <button onClick={addEmail} style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '18px', fontWeight: 700 }}>+</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {emails.some(e => e && !validateEmail(e)) && <p style={{ color: '#ef4444', fontSize: '11px', marginTop: '8px', fontWeight: 600 }}>Please enter valid email addresses.</p>}
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={onClose} style={{ flex: 1, padding: '14px', borderRadius: '14px', background: 'transparent', border: '1px solid #30363d', color: 'rgba(255,255,255,0.6)', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
          <button 
            disabled={(channel === 'Email' && emails.some(e => !validateEmail(e))) || selectedTables.length === 0}
            onClick={() => onGenerate({ selectedTables, password, channel, emails })} 
            style={{
              flex: 2, padding: '14px', borderRadius: '14px', background: '#10b981', border: 'none',
              color: '#fff', fontWeight: 700, opacity: (channel === 'Email' && emails.some(e => !validateEmail(e))) ? 0.5 : 1,
              cursor: (channel === 'Email' && emails.some(e => !validateEmail(e))) ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 12px rgba(16,185,129,0.3)'
            }}
          >Done / Generate</button>
        </div>
      </div>
    </div>
  );
};

export default function Report() {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reports, setReports] = useState([
    { id: 1, date: "June 05, 2026", name: "Global Atmospheric Hazard Assessment Q2", status: "Ready", tables: ['Air Quality', 'Weather', 'Pollutants'] },
    { id: 2, date: "June 03, 2026", name: "Regional Air Quality Analysis - South Asia", status: "Ready", tables: ['Location', 'Air Quality'] },
    { id: 3, date: "May 28, 2026", name: "Methane Emission Trends 2026", status: "Processing", tables: ['Emissions'] },
  ]);

  const generatePDF = (report) => {
    const doc = new jsPDF();
    const purple = [139, 92, 246]; // AHIE Theme Accent

    // Header Meta Data
    doc.setFontSize(22);
    doc.setTextColor(40, 40, 40);
    doc.text("AHIE: Intelligence Report", 14, 22);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated By: ${user?.name || 'System Administrator'}`, 14, 32);
    doc.text(`Reference ID: ${report.id}`, 14, 37);
    doc.text(`Environment: Production / Advanced DBMS`, 14, 42);
    doc.text(`Date: ${report.date}`, 14, 47);

    let currentY = 60;

    // Report Content (Selected Tables)
    report.tables.forEach(tableKey => {
      const data = MOCK_DB_DATA[tableKey];
      if (!data) return;

      doc.setFontSize(14);
      doc.setTextColor(purple[0], purple[1], purple[2]);
      doc.text(`${tableKey} Analysis`, 14, currentY);
      
      doc.autoTable({
        startY: currentY + 5,
        head: [data[0]],
        body: data.slice(1),
        theme: 'striped',
        headStyles: { fillColor: [16, 185, 129] }, // Green accent
        margin: { left: 14 },
      });

      currentY = doc.lastAutoTable.finalY + 15;
      
      // Ensure we don't bleed off the page
      if (currentY > 250) {
        doc.addPage();
        currentY = 20;
      }
    });

    // Final Footer / Terms
    const footerY = doc.internal.pageSize.height - 40;
    doc.setDrawColor(200, 200, 200);
    doc.line(14, footerY, 196, footerY);
    
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text("CAUTION & DISCLAIMER", 14, footerY + 10);
    const splitText = doc.splitTextToSize(
      "This document is for internal use only and based on simulated database projections. AHIE (Atmospheric Hazard Intelligence Engine) provides this predictive data for strategic planning. Distribution of this report outside authorized personnel is strictly prohibited. Final assessments should be verified with field sensors.",
      180
    );
    doc.text(splitText, 14, footerY + 16);

    doc.save(`${report.name.replace(/\s+/g, '_')}.pdf`);
  };

  const handleGenerate = (config) => {
    const reportName = `Intelligence Summary: ${config.selectedTables.join(', ')}`;
    const newReport = {
      id: Date.now(),
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }),
      name: reportName,
      status: 'Processing',
      tables: config.selectedTables
    };
    
    setReports([newReport, ...reports]);
    setIsModalOpen(false);

    // If Email channel, trigger Gmail redirect
    if (config.channel === 'Email') {
      const recipientStr = config.emails.join(',');
      const body = `Greetings,\n\nPlease find the generated intelligence report: "${reportName}".\nIncluded Tables: ${config.selectedTables.join(', ')}.\n\nNote: The PDF file has been queued for secure delivery.\n\nBest Regards,\nAHIE Intelligence System`;
      const mailtoLink = `mailto:${recipientStr}?subject=${encodeURIComponent(reportName)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailtoLink;
    }

    // Simulate server processing then "Ready"
    setTimeout(() => {
      setReports(prev => prev.map(r => r.id === newReport.id ? { ...r, status: 'Ready' } : r));
      // Auto-download if channel was download
      if (config.channel === 'Download') {
        generatePDF(newReport);
      }
    }, 2500);
  };

  return (
    <div style={{ animation: 'fadeInPage 0.8s ease-out' }}>
      <header style={{ marginBottom: '48px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: '42px', fontWeight: 800, background: 'linear-gradient(to right, #fff, rgba(255,255,255,0.5))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '12px' }}>
            Intelligence Reports
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '18px', maxWidth: '600px' }}>
            Comprehensive documentation of automated hazard assessments and regional impact studies.
          </p>
        </div>
        <button onClick={() => setIsModalOpen(true)}
          style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', border: 'none', padding: '14px 28px', borderRadius: '14px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 15px rgba(16,185,129,0.3)', transition: 'transform 0.2s ease' }}>
          Generate New Report
        </button>
      </header>

      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'rgba(255,255,255,0.2)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '16px' }}>Recent Reports</h3>
        {reports.map(r => (
          <ReportItem key={r.id} date={r.date} name={r.name} status={r.status} onDownload={() => generatePDF(r)} />
        ))}
      </div>

      <GenerateModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onGenerate={handleGenerate} />

      <style>{`
        @keyframes fadeInPage { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>
  );
}
