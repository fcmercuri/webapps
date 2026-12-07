import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';

function escapeHtml(value) {
  return String(value || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Small, safe Markdown renderer for the generated-content preview.
function markdownToHtml(markdown) {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const output = [];
  let inList = false;
  let paragraph = [];

  const inline = (value) => escapeHtml(value)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');

  const closeList = () => { if (inList) { output.push('</ul>'); inList = false; } };
  const flushParagraph = () => {
    if (paragraph.length) {
      output.push('<p>' + inline(paragraph.join(' ')) + '</p>');
      paragraph = [];
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) { flushParagraph(); closeList(); continue; }
    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
    const bullet = trimmed.match(/^[-*]\s+(.+)$/);
    const numbered = trimmed.match(/^\d+[.)]\s+(.+)$/);
    if (heading) {
      flushParagraph(); closeList();
      const level = heading[1].length;
      output.push('<h' + level + '>' + inline(heading[2]) + '</h' + level + '>');
    } else if (bullet || numbered) {
      flushParagraph();
      if (!inList) { output.push('<ul>'); inList = true; }
      output.push('<li>' + inline((bullet || numbered)[1]) + '</li>');
    } else {
      closeList();
      paragraph.push(trimmed);
    }
  }
  flushParagraph(); closeList();
  return output.join('');
}

export default function ContentEditor({ content, onSave }) {
  const [editedContent, setEditedContent] = useState('');
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [mode, setMode] = useState('preview');
  const [copyMessage, setCopyMessage] = useState('');
  const [measurementStage, setMeasurementStage] = useState('baseline');
  const [publishedUrl, setPublishedUrl] = useState('');
  const [measurement, setMeasurement] = useState({ organicSessions: '', organicClicks: '', organicImpressions: '', leads: '', conversions: '', aiMentions: '', aiCitations: '', notes: '' });
  const [measurementSaving, setMeasurementSaving] = useState(false);
  const [measurementMessage, setMeasurementMessage] = useState('');
  const [snapshots, setSnapshots] = useState([]);

  useEffect(() => {
    if (!content) return;
    const body = content.body || '';
    const firstHeading = body.match(/^\s*#\s+(.+)\s*$/m);
    const cleanBody = firstHeading ? body.replace(firstHeading[0], '').trim() : body;
    setTitle(content.title || firstHeading?.[1] || 'Untitled content');
    setEditedContent(cleanBody);
    setMode('preview');
    setPublishedUrl(content.publishedUrl || '');
    setSnapshots(content.measurementSnapshots || []);
  }, [content]);

  const previewHtml = useMemo(() => markdownToHtml(editedContent), [editedContent]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({ ...content, title, body: editedContent });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveMeasurement = async () => {
    if (!content?._id) return;
    setMeasurementSaving(true);
    setMeasurementMessage('');
    try {
      const metrics = Object.fromEntries(Object.entries(measurement).filter(([key, value]) => key !== 'notes' && value !== '').map(([key, value]) => [key, Number(value)]));
      const response = await api.post(`/api/content/${content._id}/measurement`, {
        stage: measurementStage,
        publishedUrl,
        metrics,
        notes: measurement.notes,
      });
      setSnapshots(response.data.measurementSnapshots || []);
      setMeasurementMessage('Measurement snapshot saved.');
      setMeasurement({ organicSessions: '', organicClicks: '', organicImpressions: '', leads: '', conversions: '', aiMentions: '', aiCitations: '', notes: '' });
    } catch (error) {
      setMeasurementMessage(error.response?.data?.error || 'Could not save measurement snapshot.');
    } finally {
      setMeasurementSaving(false);
    }
  };

  const handleCopy = async () => {
    const text = (title ? title + '\n\n' : '') + editedContent;
    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage('Copied');
      window.setTimeout(() => setCopyMessage(''), 1800);
    } catch {
      setCopyMessage('Copy unavailable');
    }
  };

  if (!content) return null;

  const buttonStyle = (active) => ({
    border: '1px solid ' + (active ? '#8b5cf6' : 'rgba(255,255,255,.14)'),
    background: active ? 'rgba(255,217,69,.16)' : 'transparent',
    color: active ? '#725400' : '#4b5563',
    borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontWeight: 700
  });

  return (
    <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      style={{ background: '#fff', color: '#1f2937', border: '1px solid #e5e7eb', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div style={{ color: '#6b7280', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em' }}>Messaging draft</div>
          <h2 style={{ margin: '4px 0 0', fontSize: 22, color: '#111827' }}>Review, refine and save</h2>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setMode('preview')} style={buttonStyle(mode === 'preview')}>Preview</button>
          <button type="button" onClick={() => setMode('edit')} style={buttonStyle(mode === 'edit')}>Edit</button>
          <button type="button" onClick={handleCopy} style={{ ...buttonStyle(false), color: '#927000' }}>{copyMessage || 'Copy draft'}</button>
          <button type="button" onClick={handleSave} disabled={saving} style={{ border: 0, background: '#ffd945', color: '#191919', borderRadius: 8, padding: '9px 16px', fontWeight: 700, cursor: 'pointer', opacity: saving ? .6 : 1 }}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </div>

      <label style={{ display: 'grid', gap: 6, color: '#4b5563', fontSize: 13, fontWeight: 700 }}>
        DRAFT TITLE
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a clear title"
          style={{ width: '100%', boxSizing: 'border-box', padding: '12px 14px', border: '1px solid #d1d5db', borderRadius: 9, color: '#111827', fontSize: 18, fontWeight: 700 }} />
      </label>

      {mode === 'edit' ? (
        <textarea value={editedContent} onChange={(e) => setEditedContent(e.target.value)}
          style={{ width: '100%', minHeight: 520, boxSizing: 'border-box', padding: 18, border: '1px solid #d1d5db', borderRadius: 10, color: '#111827', fontSize: 15, lineHeight: 1.75, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', resize: 'vertical' }} />
      ) : (
        <article className="generated-content-preview" style={{ minHeight: 320, padding: '22px 26px', border: '1px solid #e5e7eb', borderRadius: 10, color: '#273244', fontSize: 16, lineHeight: 1.8, overflowWrap: 'anywhere' }}>
          <style>{'.generated-content-preview h1,.generated-content-preview h2,.generated-content-preview h3{color:#111827;line-height:1.3;margin:1.5em 0 .55em}.generated-content-preview h1{font-size:2em}.generated-content-preview h2{font-size:1.5em}.generated-content-preview h3{font-size:1.2em}.generated-content-preview p{margin:.7em 0}.generated-content-preview ul{padding-left:1.5em}.generated-content-preview li{margin:.35em 0}.generated-content-preview strong{font-weight:700;color:#111827}.generated-content-preview code{background:#f3f4f6;padding:2px 5px;border-radius:4px}.generated-content-preview a{color:#2563eb;text-decoration:underline;text-underline-offset:2px}'} </style>
          <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
        </article>
      )}
      {content.positioningAssessment?.dimensions?.length > 0 && (
        <section aria-label="Competitor positioning assessment" style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 18, display: 'grid', gap: 14 }}>
          <div>
            <div style={{ color: '#6b7280', fontSize: 11, fontWeight: 800, letterSpacing: '.08em' }}>BUYER-CRITERIA POSITIONING</div>
            <h3 style={{ margin: '4px 0', color: '#111827' }}>How your website compares on this content topic</h3>
            <p style={{ margin: 0, color: '#6b7280', fontSize: 12 }}>Directional evidence scores (0-100), weighted by buyer importance. These assess what the cited public pages communicate, not actual sales performance or market share.</p>
          </div>
          {!!content.positioningAssessment.overallScores?.length && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(125px,1fr))', gap: 8 }}>
            {content.positioningAssessment.overallScores.map((item, index) => <div key={item.name + index} style={{ background: item.isBusiness ? '#fef3c7' : '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 9, padding: 10 }}>
              <div style={{ color: '#4b5563', fontSize: 11, fontWeight: 700 }}>{item.name}</div>
              <div style={{ color: '#111827', fontSize: 24, fontWeight: 800 }}>{item.score}<span style={{ fontSize: 11, color: '#6b7280' }}>/100</span></div>
            </div>)}
          </div>}
          <div style={{ display: 'grid', gap: 13 }}>
            {content.positioningAssessment.dimensions.map((dimension, index) => {
              const rows = [{ name: 'Your website', score: dimension.businessScore, sourceUrls: dimension.businessSourceUrls, own: true }, ...(dimension.competitors || []).map(comp => ({ name: comp.name, score: comp.score, sourceUrls: comp.sourceUrls }))];
              return <div key={dimension.label + index} style={{ display: 'grid', gap: 7 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'baseline' }}>
                  <strong style={{ color: '#1f2937', fontSize: 13 }}>{dimension.label}</strong>
                  <span style={{ color: '#6b7280', fontSize: 11, whiteSpace: 'nowrap' }}>Buyer weight: {dimension.weight}%</span>
                </div>
                {rows.map((row, rowIndex) => row.score === null || row.score === undefined ? null : <div key={row.name + rowIndex} style={{ display: 'grid', gridTemplateColumns: '112px minmax(0,1fr) 34px', gap: 8, alignItems: 'center' }}>
                  <span style={{ color: '#6b7280', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.name}</span>
                  <div style={{ height: 9, background: '#e5e7eb', borderRadius: 99, overflow: 'hidden' }}><div style={{ width: row.score + '%', height: '100%', background: row.own ? '#d4a900' : '#64748b', borderRadius: 99 }} /></div>
                  <span style={{ color: '#374151', fontSize: 11, textAlign: 'right', fontWeight: 700 }}>{row.score}</span>
                  {!!row.sourceUrls?.length && <div style={{ gridColumn: '2 / 4', display: 'flex', gap: 8, flexWrap: 'wrap' }}>{row.sourceUrls.map((url, urlIndex) => <a key={url + urlIndex} href={url} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb', fontSize: 10 }}>Evidence {urlIndex + 1}</a>)}</div>}
                </div>)}
                {dimension.evidenceNote && <p style={{ margin: '0 0 0 120px', color: '#6b7280', fontSize: 11, lineHeight: 1.45 }}>{dimension.evidenceNote}</p>}
              </div>;
            })}
          </div>
          <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 10, color: '#6b7280', fontSize: 11, lineHeight: 1.5 }}>
            <strong style={{ color: '#374151' }}>Scoring method:</strong> {content.positioningAssessment.methodology}
            {!!content.positioningAssessment.limitations?.length && <div style={{ marginTop: 5 }}><strong>Limitations:</strong> {content.positioningAssessment.limitations.join(' · ')}</div>}
          </div>
        </section>
      )}
      <section style={{ borderTop: '1px solid #e5e7eb', paddingTop: 18, display: 'grid', gap: 12 }}>
        <div>
          <div style={{ color: '#6b7280', fontSize: 11, fontWeight: 800, letterSpacing: '.08em' }}>CONTENT PERFORMANCE</div>
          <h3 style={{ margin: '4px 0', color: '#111827' }}>Measure what changes after publication</h3>
          <p style={{ margin: 0, color: '#6b7280', fontSize: 13 }}>Record a baseline before publishing, then add a follow-up after the content has had time to perform. Until analytics and AI-search integrations are connected, these figures are entered manually.</p>
        </div>
        <label style={{ display: 'grid', gap: 5, fontSize: 12, color: '#4b5563', fontWeight: 700 }}>PUBLISHED PAGE URL (OPTIONAL)
          <input value={publishedUrl} onChange={e => setPublishedUrl(e.target.value)} placeholder="https://yourwebsite.com/page" style={{ padding: 9, border: '1px solid #d1d5db', borderRadius: 7 }} />
        </label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setMeasurementStage('baseline')} style={buttonStyle(measurementStage === 'baseline')}>Pre-publication baseline</button>
          <button type="button" onClick={() => setMeasurementStage('follow_up')} style={buttonStyle(measurementStage === 'follow_up')}>Post-publication follow-up</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 8 }}>
          {[
            ['organicSessions', 'Organic sessions'], ['organicClicks', 'Search clicks'], ['organicImpressions', 'Search impressions'],
            ['leads', 'Leads'], ['conversions', 'Conversions'], ['aiMentions', 'AI mentions'], ['aiCitations', 'AI citations']
          ].map(([key, label]) => <label key={key} style={{ display: 'grid', gap: 4, color: '#4b5563', fontSize: 11, fontWeight: 700 }}>{label}<input type="number" min="0" value={measurement[key]} onChange={e => setMeasurement(prev => ({ ...prev, [key]: e.target.value }))} style={{ minWidth: 0, padding: 8, border: '1px solid #d1d5db', borderRadius: 7 }} /></label>)}
        </div>
        <label style={{ display: 'grid', gap: 4, color: '#4b5563', fontSize: 11, fontWeight: 700 }}>NOTES / AI PROMPTS TESTED
          <textarea value={measurement.notes} onChange={e => setMeasurement(prev => ({ ...prev, notes: e.target.value }))} rows={2} placeholder="Record the AI assistant, buyer prompt, date range or measurement source." style={{ padding: 9, border: '1px solid #d1d5db', borderRadius: 7 }} />
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" onClick={handleSaveMeasurement} disabled={measurementSaving} style={{ border: 0, background: '#111827', color: '#fff', borderRadius: 8, padding: '9px 14px', fontWeight: 700 }}>{measurementSaving ? 'Saving…' : 'Save measurement'}</button>
          {measurementMessage && <span style={{ fontSize: 12, color: '#4b5563' }}>{measurementMessage}</span>}
        </div>
        {!!snapshots.length && <div style={{ display: 'grid', gap: 8 }}>
          <strong style={{ color: '#374151', fontSize: 13 }}>Recorded snapshots</strong>
          {snapshots.map((snapshot, index) => <div key={index} style={{ padding: 10, border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 12, color: '#4b5563' }}>
            <b>{snapshot.stage === 'baseline' ? 'Baseline' : 'Follow-up'}</b> · {snapshot.capturedAt ? new Date(snapshot.capturedAt).toLocaleDateString() : 'Date not recorded'}
            <div>{['organicSessions','organicClicks','organicImpressions','leads','conversions','aiMentions','aiCitations'].filter(key => snapshot[key] !== undefined).map(key => key.replace(/([A-Z])/g,' $1') + ': ' + snapshot[key]).join(' · ')}</div>
            {snapshot.notes && <div>{snapshot.notes}</div>}
          </div>)}
        </div>}
      </section>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, color: '#6b7280', fontSize: 13 }}>
        <span>{content.type || 'General'} · {mode === 'preview' ? 'Formatted preview' : 'Markdown editor'}</span>
        <span>{editedContent.trim() ? editedContent.trim().split(/\s+/).length : 0} words</span>
      </div>
    </motion.section>
  );
}
