import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useAuth } from '../App';
import { intelligenceApi } from '../services/api';

/* ─── Mapping Logic for PDF Tables ─── */
const mapToTable = (category, rows) => {
  if (!rows || rows.length === 0) return [['Status'], ['No data available in database']];
  
  switch (category) {
    case 'Air Quality':
      return [
        ['City', 'AQI', 'Category', 'Recorded'],
        ...rows.map(r => [r.city_name, r.aqi_value, r.aqi_category, r.recorded_at])
      ];
    case 'Weather':
      return [
        ['City', 'Temp (°C)', 'Humidity (%)', 'Rain (mm)', 'Wind (km/h)', 'Direction', 'Recorded'],
        ...rows.map(r => [r.city_name, r.temperature, r.humidity, r.rainfall_mm, r.wind_speed, r.wind_direction, r.recorded_at])
      ];
    case 'Pollutants':
      return [
        ['Location', 'CO2', 'SO2', 'NO2', 'PM2.5', 'PM10'],
        ...rows.map(r => [r.city_name || 'Grid', r.co2_level, r.so2_level, r.no2_level, r.pm25_level, r.pm10_level])
      ];
    case 'Disaster Events':
      return [
        ['Type', 'Severity', 'City', 'Casualties', 'Area (km2)', 'Status'],
        ...rows.map(r => [r.disaster_type, r.severity_level, r.city_name, r.casualties_count, r.affected_area_km2, r.ended_at ? 'Resolved' : 'Active'])
      ];
    case 'Emissions':
      return [
        ['Source', 'Rate (kt/yr)', 'City', 'Status'],
        ...rows.map(r => [r.source_type, r.emission_rate, r.city_name, r.is_active ? 'Active' : 'Inactive'])
      ];
    case 'Historical AQI':
      return [
        ['City', 'Value', 'Category', 'Date'],
        ...rows.map(r => [r.city_name, r.aqi_value, r.aqi_category, r.recorded_at])
      ];
    default:
      return [['Raw Data'], ...rows.slice(0, 5).map(r => [JSON.stringify(r)])];
  }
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

const GenerateModal = ({ isOpen, onClose, onGenerate, availableTables }) => {
  const [selectedTables, setSelectedTables] = useState(['Air Quality']);
  const [password, setPassword] = useState('');
  const [channel, setChannel] = useState('Download');
  const [emails, setEmails] = useState(['']);

  if (!isOpen) return null;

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
        <h2 style={{ color: '#fff', fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>Generate Intelligence Report</h2>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', marginBottom: '24px' }}>Querying live database for the latest atmospheric records.</p>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px' }}>Available Data Tables</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {availableTables.map(t => (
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
          <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px' }}>Secure with Password (Optional)</label>
          <input type="password" placeholder="PDF Password" value={password} onChange={e => setPassword(e.target.value)}
            style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid #30363d', color: '#fff', outline: 'none', fontSize: '14px' }} />
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px' }}>Distribution Channel</label>
          <select value={channel} onChange={e => setChannel(e.target.value)}
            style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid #30363d', color: '#fff', outline: 'none', fontSize: '14px', cursor: 'pointer' }}>
            <option value="Download" style={{ background: '#0d1117' }}>Direct Download</option>
            <option value="Email" style={{ background: '#0d1117' }}>Send via Email</option>
          </select>
        </div>

        {channel === 'Email' && (
          <div style={{ marginBottom: '32px', animation: 'fadeIn 0.2s ease-out' }}>
            <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px' }}>Recipient Stakeholders</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {emails.map((email, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input type="email" placeholder="stakeholder@ahie.gov" value={email} onChange={e => updateEmail(idx, e.target.value)}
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
          >Generate Intelligence</button>
        </div>
      </div>
    </div>
  );
};

export default function Report() {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dbData, setDbData] = useState({});
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState(() => {
    const saved = localStorage.getItem('ahie_report_history');
    return saved ? JSON.parse(saved) : [
      { id: 1, date: "June 05, 2026", name: "Strategic Atmospheric Overview Q2", status: "Ready", tables: ['Air Quality', 'Weather'] },
      { id: 2, date: "June 02, 2026", name: "Emission Impact Assessment", status: "Ready", tables: ['Emissions', 'Pollutants'] },
    ];
  });

  useEffect(() => {
    localStorage.setItem('ahie_report_history', JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [aq, w, p, d, e, hist] = await Promise.all([
          intelligenceApi.getAirQuality(),
          intelligenceApi.getWeather(),
          intelligenceApi.getPollutants(),
          intelligenceApi.getDisasters(),
          intelligenceApi.getEmissions(),
          intelligenceApi.getAQILatest()
        ]);
        
        setDbData({
          'Air Quality': aq.data,
          'Weather': w.data,
          'Pollutants': p.data,
          'Disaster Events': d.data,
          'Emissions': e.data,
          'Historical AQI': hist.data
        });
        setLoading(false);
      } catch (err) {
        console.error('Failed to pre-fetch report data:', err);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  /* ─── Native PDF Visuals ─── */
const drawPdfBarChart = (doc, x, y, width, height, data, title) => {
  const padding = 15;
  const chartWidth = width - (padding * 2);
  const chartHeight = height - (padding * 2) - 10;
  const barPadding = 4;
  const bars = data.slice(0, 6); // Max 6 bars for readability
  const maxVal = Math.max(...bars.map(b => b.value), 1);
  
  // Title
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(title.toUpperCase(), x + padding, y + 10);
  
  // Background
  doc.setDrawColor(240, 240, 240);
  doc.setLineWidth(0.1);
  doc.line(x + padding, y + padding + 15, x + padding, y + height - padding); // Y Axis
  doc.line(x + padding, y + height - padding, x + width - padding, y + height - padding); // X Axis

  const barWidth = (chartWidth / bars.length) - barPadding;
  
  bars.forEach((b, i) => {
    const bHeight = (b.value / maxVal) * chartHeight;
    const bX = x + padding + (i * (barWidth + barPadding)) + barPadding/2;
    const bY = y + height - padding - bHeight;
    
    // Draw Bar
    doc.setFillColor(b.color[0], b.color[1], b.color[2]);
    doc.rect(bX, bY, barWidth, bHeight, 'F');
    
    // Label
    doc.setFontSize(7);
    doc.setTextColor(120, 120, 120);
    const label = b.label.length > 10 ? b.label.substring(0, 8) + '..' : b.label;
    doc.text(label, bX + (barWidth/2), y + height - padding + 5, { align: 'center' });
    
    // Value
    doc.setTextColor(b.color[0], b.color[1], b.color[2]);
    doc.text(Math.round(b.value).toString(), bX + (barWidth/2), bY - 2, { align: 'center' });
  });

  return height + 10;
};

const generatePDF = (report) => {
    const doc = new jsPDF();
    const purple = [139, 92, 246];

    doc.setFontSize(22);
    doc.setTextColor(40, 40, 40);
    doc.text("AHIE: Database Intelligence Report", 14, 22);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated By: ${user?.name || 'System Administrator'}`, 14, 32);
    doc.text(`Reference ID: ${report.id}`, 14, 37);
    doc.text(`Status: Live Production Feed`, 14, 42);
    doc.text(`Timestamp: ${report.date}`, 14, 47);

    let currentY = 60;

    report.tables.forEach(tableKey => {
      const rows = dbData[tableKey] || [];
      const tableData = mapToTable(tableKey, rows);

      // Add Visual if data exists
      if (rows.length > 0) {
        let chartData = [];
        let chartTitle = "";
        
        if (tableKey === 'Air Quality') {
          chartData = rows.slice(0, 6).map(r => ({ label: r.city_name, value: parseFloat(r.aqi_value), color: [16, 185, 129] }));
          chartTitle = "Regional AQI Indices";
        } else if (tableKey === 'Weather') {
          chartData = rows.slice(0, 6).map(r => ({ label: r.city_name, value: parseFloat(r.temperature), color: [239, 68, 68] }));
          chartTitle = "Thermal Gradient (°C)";
        } else if (tableKey === 'Emissions') {
          chartData = rows.slice(0, 6).map(r => ({ label: r.city_name, value: parseFloat(r.emission_rate), color: [139, 92, 246] }));
          chartTitle = "Emission Load Analysis";
        } else if (tableKey === 'Pollutants') {
          chartData = rows.slice(0, 6).map(r => ({ label: r.city_name || 'Grid', value: parseFloat(r.co2_level), color: [6, 182, 212] }));
          chartTitle = "CO2 Concentration Levels";
        } else if (tableKey === 'Disaster Events') {
          chartData = rows.slice(0, 6).map(r => ({ label: r.disaster_type, value: parseFloat(r.affected_area_km2), color: [249, 115, 22] }));
          chartTitle = "Territorial Hazard Surface (km2)";
        }
        
        if (chartData.length > 0) {
          if (currentY > 180) { doc.addPage(); currentY = 20; }
          currentY += drawPdfBarChart(doc, 14, currentY, 180, 50, chartData, chartTitle);
        }
      }

      doc.setFontSize(14);
      doc.setTextColor(purple[0], purple[1], purple[2]);
      doc.text(`${tableKey} Assessment`, 14, currentY);
      
      autoTable(doc, {
        startY: currentY + 5,
        head: [tableData[0]],
        body: tableData.slice(1),
        theme: 'striped',
        headStyles: { fillColor: [16, 185, 129] },
        margin: { left: 14 },
      });

      currentY = doc.lastAutoTable.finalY + 15;
      if (currentY > 250) { doc.addPage(); currentY = 20; }
    });

    const footerY = doc.internal.pageSize.height - 40;
    doc.setDrawColor(200, 200, 200);
    doc.line(14, footerY, 196, footerY);
    
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text("SECURITY CLASSIFICATION: CONFIDENTIAL", 14, footerY + 10);
    const splitText = doc.splitTextToSize(
      "This document contains live intelligence pulled from the AHIE production database. These reports are strictly for governmental and authorized use. Any unauthorized duplication or distribution is a violation of the AHIE security protocols.",
      180
    );
    doc.text(splitText, 14, footerY + 16);

    const safeName = report.name.replace(/[:]/g, '').replace(/\s+/g, '_');
    doc.save(`${safeName}.pdf`);
  };

  const handleGenerate = (config) => {
    const reportName = `System Intelligence: ${config.selectedTables.join(', ')}`;
    const newReport = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      name: reportName,
      status: 'Ready', // Set to ready immediately as we have the data
      tables: config.selectedTables
    };
    
    setReports([newReport, ...reports]);
    setIsModalOpen(false);

    if (config.channel === 'Email') {
      const recipientStr = config.emails.join(',');
      const subject = encodeURIComponent(reportName);
      
      // Generate a text summary for the email body
      let textSummary = `Greetings,\n\nPlease find the generated live intelligence report: "${reportName}".\n\n`;
      config.selectedTables.forEach(tableKey => {
        const rows = dbData[tableKey] || [];
        textSummary += `--- ${tableKey} Assessment ---\n`;
        rows.slice(0, 5).forEach(r => {
          if (tableKey === 'Air Quality') textSummary += `• ${r.city_name}: AQI ${r.aqi_value} (${r.aqi_category})\n`;
          else if (tableKey === 'Weather') textSummary += `• ${r.city_name}: ${r.temperature}°C, ${r.humidity}% Humid\n`;
          else if (tableKey === 'Emissions') textSummary += `• ${r.source_type} at ${r.city_name}: ${r.emission_rate} kt/yr\n`;
          else if (tableKey === 'Disaster Events') textSummary += `• ${r.disaster_type} in ${r.city_name}: ${r.severity_level} (Casualties: ${r.casualties_count})\n`;
        });
        if (rows.length > 5) textSummary += `... and ${rows.length - 5} more records.\n`;
        textSummary += `\n`;
      });
      textSummary += `Note: A full PDF report has been downloaded to your machine. Please attach it to this email if required.\n\nBest Regards,\nAHIE Intelligence System`;
      
      const body = encodeURIComponent(textSummary);
      const primaryEmail = config.emails[0]?.toLowerCase() || '';
      
      if (primaryEmail.endsWith('@gmail.com')) {
        window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${recipientStr}&su=${subject}&body=${body}`, '_blank');
      } else if (primaryEmail.endsWith('@outlook.com') || primaryEmail.endsWith('@hotmail.com') || primaryEmail.endsWith('@live.com')) {
        window.open(`https://outlook.live.com/owa/?path=/mail/action/compose&to=${recipientStr}&subject=${subject}&body=${body}`, '_blank');
      } else {
        window.location.href = `mailto:${recipientStr}?subject=${subject}&body=${body}`;
      }
      
      // Still trigger download
      generatePDF(newReport);
    }

    if (config.channel === 'Download') {
      generatePDF(newReport);
    }
  };

  return (
    <div style={{ animation: 'fadeInPage 0.8s ease-out' }}>
      <header style={{ marginBottom: '48px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: '42px', fontWeight: 800, background: 'linear-gradient(to right, #fff, rgba(255,255,255,0.5))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '12px' }}>
            Intelligence Reports
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '18px', maxWidth: '600px' }}>
            Live reporting system for automated atmospheric hazard assessments and satellite data exports.
          </p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          disabled={loading}
          style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', border: 'none', padding: '14px 28px', borderRadius: '14px', fontSize: '14px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 15px rgba(16,185,129,0.3)', transition: 'transform 0.2s ease', opacity: loading ? 0.6 : 1 }}>
          {loading ? 'Powering Reporting Engine...' : 'Generate Live Report'}
        </button>
      </header>

      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'rgba(255,255,255,0.2)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '16px' }}>Satellite Documentation History</h3>
        {reports.map(r => (
          <ReportItem key={r.id} date={r.date} name={r.name} status={r.status} onDownload={() => generatePDF(r)} />
        ))}
      </div>

      <GenerateModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onGenerate={handleGenerate} 
        availableTables={Object.keys(dbData)}
      />

      <style>{`
        @keyframes fadeInPage { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>
  );
}
