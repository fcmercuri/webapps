import React from 'react';
import { motion } from 'framer-motion';

export default function PersonaCard({ persona, onClick, isLocked, onUnlock }) {
  if (isLocked) {
    return (
      <motion.div
        whileHover={{ scale: 1.02 }}
        style={{
          background: 'rgba(20, 20, 22, 0.4)',
          border: '1px solid rgba(255, 217, 69, 0.1)',
          borderRadius: '16px',
          padding: '30px',
          position: 'relative',
          overflow: 'hidden',
          cursor: 'default',
          backdropFilter: 'blur(10px)',
          filter: 'blur(3px)',
          opacity: 0.6
        }}
      >
        {/* locked content unchanged */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 10,
          textAlign: 'center',
          filter: 'none'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🔒</div>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onUnlock?.();
            }}
            style={{
              background: '#ffd945',
              color: '#191919',
              padding: '10px 20px',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '0.95rem',
              cursor: 'pointer',
              filter: 'none'
            }}
          >
            Unlock Premium
          </button>
        </div>

        <div style={{ fontSize: '3rem', marginBottom: '15px' }}>👤</div>
        <h3 style={{ margin: '0 0 8px 0', fontSize: '1.3rem', fontWeight: 700 }}>Enhanced buyer profile</h3>
        <p style={{ color: '#bbb', fontSize: '0.9rem', margin: 0 }}>Explore richer buyer context</p>
      </motion.div>
    );
  }

  const score = persona.conversionScore ?? 0;
  const roundedScore = Math.round(score);
  const level =
    score >= 70 ? 'Higher-priority hypothesis' : score >= 40 ? 'Mid-priority hypothesis' : 'Lower-priority hypothesis';
  const levelColor =
    score >= 70 ? '#22c55e' : score >= 40 ? '#eab308' : '#38bdf8';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      onClick={onClick}
      style={{
        background: 'linear-gradient(135deg, rgba(20, 20, 22, 0.8) 0%, rgba(35, 40, 69, 0.6) 100%)',
        border: '2px solid rgba(255, 217, 69, 0.2)',
        borderRadius: '16px',
        padding: '30px',
        cursor: 'pointer',
        transition: 'all 0.2s',
        backdropFilter: 'blur(10px)'
      }}
    >
      {/* top row: avatar + score badge */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20
        }}
      >
        {/* Avatar */}
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'rgba(255, 217, 69, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '2.5rem',
          border: '2px solid rgba(255, 217, 69, 0.3)'
        }}>
          {persona.avatar || '👤'}
        </div>

        {/* Score + level */}
        <div style={{ textAlign: 'right' }}>
          <div
            style={{
              padding: '6px 12px',
              borderRadius: 999,
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid rgba(248, 250, 252, 0.15)',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: '#e5e7eb',
              marginBottom: 6
            }}
          >
            Opportunity signal: <span style={{ color: '#ffd945' }}>{roundedScore}</span>/100
          </div>
          <div
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              color: levelColor,
              textTransform: 'uppercase',
              letterSpacing: '0.08em'
            }}
          >
            {level}
          </div>
        </div>
      </div>

      {/* Name & Age */}
      <h3 style={{
        margin: '0 0 6px 0',
        fontSize: '1.5rem',
        fontWeight: 800,
        color: '#ffd945',
        letterSpacing: '-0.5px'
      }}>
        {persona.name}
      </h3>
      {(persona.segment || persona.role || persona.decisionRole) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, margin: '0 0 16px' }}>
          {[persona.segment, persona.role, persona.decisionRole?.replace(/_/g, ' ')].filter(Boolean).map((label, i) => (
            <span key={i} style={{ padding: '5px 9px', borderRadius: 999, background: 'rgba(255,217,69,0.08)', border: '1px solid rgba(255,217,69,0.18)', color: '#e8d98b', fontSize: 11, textTransform: 'capitalize' }}>{label}</span>
          ))}
        </div>
      )}

      {/* Bio */}
      <p style={{
        color: '#e0e0e0',
        lineHeight: 1.6,
        fontSize: '0.95rem',
        marginBottom: '20px'
      }}>
        {persona.bio}
      </p>

      {/* Goals */}
      <div style={{ marginBottom: '15px' }}>
        <h4 style={{
          fontSize: '0.85rem',
          fontWeight: 700,
          color: '#ffd945',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          margin: '0 0 10px 0'
        }}>
          Goals
        </h4>
        <ul style={{ margin: 0, paddingLeft: '20px', color: '#e0e0e0', fontSize: '0.9rem' }}>
          {persona.goals?.map((goal, i) => (
            <li key={i} style={{ marginBottom: '6px' }}>{goal}</li>
          ))}
        </ul>
      </div>

      {/* Pain Points */}
      <div>
        <h4 style={{
          fontSize: '0.85rem',
          fontWeight: 700,
          color: '#ff6b6b',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          margin: '0 0 10px 0'
        }}>
          Barriers & concerns
        </h4>
        <ul style={{ margin: 0, paddingLeft: '20px', color: '#e0e0e0', fontSize: '0.9rem' }}>
          {persona.painPoints?.map((pain, i) => (
            <li key={i} style={{ marginBottom: '6px' }}>{pain}</li>
          ))}
        </ul>
      </div>

      {/* Buyer decision intelligence */}
      <div style={{ marginTop: 20, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <h4 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#ffd945', letterSpacing: '0.06em', margin: '0 0 14px' }}>BUYING DECISION INSIGHTS</h4>
        {persona.jobsToBeDone?.length > 0 && (
          <div style={{ marginBottom: 14 }}>
            <h4 style={{ fontSize: 12, color: '#c4b5fd', margin: '0 0 6px' }}>What they are trying to achieve</h4>
            <ul style={{ margin: 0, paddingLeft: 18, color: '#e0e0e0', fontSize: 13, lineHeight: 1.55 }}>{persona.jobsToBeDone.map((item, i) => <li key={i}>{item}</li>)}</ul>
          </div>
        )}
        {persona.purchaseCriteria?.length > 0 && (
          <div style={{ marginBottom: 14 }}>
            <h4 style={{ fontSize: 12, color: '#c4b5fd', margin: '0 0 6px' }}>How they evaluate options</h4>
            <ul style={{ margin: 0, paddingLeft: 18, color: '#e0e0e0', fontSize: 13, lineHeight: 1.55 }}>{persona.purchaseCriteria.map((item, i) => <li key={i}>{item}</li>)}</ul>
          </div>
        )}
        {persona.buyingTriggers?.length > 0 && (
          <div style={{ marginBottom: 14 }}>
            <h4 style={{ fontSize: 12, color: '#c4b5fd', margin: '0 0 6px' }}>What triggers the purchase</h4>
            <ul style={{ margin: 0, paddingLeft: 18, color: '#e0e0e0', fontSize: 13, lineHeight: 1.55 }}>{persona.buyingTriggers.map((item, i) => <li key={i}>{item}</li>)}</ul>
          </div>
        )}
        {persona.objections?.length > 0 && (
          <div style={{ marginBottom: 14 }}>
            <h4 style={{ fontSize: 12, color: '#c4b5fd', margin: '0 0 6px' }}>Why they might hesitate</h4>
            <ul style={{ margin: 0, paddingLeft: 18, color: '#e0e0e0', fontSize: 13, lineHeight: 1.55 }}>{persona.objections.map((item, i) => <li key={i}>{item}</li>)}</ul>
          </div>
        )}
        {persona.messagingAngle && (
          <div style={{ marginBottom: 14, padding: 12, borderRadius: 10, background: 'rgba(255,217,69,0.06)', border: '1px solid rgba(255,217,69,0.16)' }}>
            <h4 style={{ fontSize: 12, color: '#ffd945', margin: '0 0 5px' }}>Messaging opportunity</h4>
            <p style={{ margin: 0, color: '#e5e7eb', fontSize: 13, lineHeight: 1.55 }}>{persona.messagingAngle}</p>
          </div>
        )}
        {(persona.decisionToMake || persona.missingInformation?.length || persona.competitorInsights?.length || persona.pageImprovementPriorities?.length) && (
          <div style={{ marginTop: 16, padding: 14, borderRadius: 12, background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(167,139,250,0.22)' }}>
            <h4 style={{ fontSize: 12, fontWeight: 800, color: '#c4b5fd', margin: '0 0 10px' }}>DECISION GAPS & COMPETITIVE CONTEXT</h4>
            {persona.decisionToMake && <p style={{ margin: '0 0 10px', color: '#e5e7eb', fontSize: 13 }}><strong>What they are deciding:</strong> {persona.decisionToMake}</p>}
            {!!persona.missingInformation?.length && <div style={{ marginBottom: 10 }}><strong style={{ color: '#fca5a5', fontSize: 12 }}>What may be stopping the decision</strong><ul style={{ margin: '5px 0 0', paddingLeft: 18, color: '#e5e7eb', fontSize: 13 }}>{persona.missingInformation.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
            {!!persona.competitorAdvantages?.length && <div style={{ marginBottom: 10 }}><strong style={{ color: '#fcd34d', fontSize: 12 }}>Competitor advantages to investigate</strong><ul style={{ margin: '5px 0 0', paddingLeft: 18, color: '#e5e7eb', fontSize: 13 }}>{persona.competitorAdvantages.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
            {!!persona.competitorInsights?.length && <div style={{ marginBottom: 10 }}><strong style={{ color: '#fcd34d', fontSize: 12 }}>Sourced competitor evidence</strong>{persona.competitorInsights.map((item, i) => <div key={i} style={{ marginTop: 7, color: '#e5e7eb', fontSize: 13 }}><b>{item.competitorName}</b>: {item.buyerAdvantage}{item.sourceUrls?.length > 0 && <div>{item.sourceUrls.map((url, j) => <a key={j} href={url} target="_blank" rel="noreferrer" style={{ color: '#93c5fd', marginRight: 10 }}>Source {j + 1}</a>)}</div>}</div>)}</div>}
            {!!persona.pageImprovementPriorities?.length && <div><strong style={{ color: '#86efac', fontSize: 12 }}>Pages to improve</strong>{persona.pageImprovementPriorities.map((item, i) => <div key={i} style={{ marginTop: 8, color: '#e5e7eb', fontSize: 13 }}><a href={item.url} target="_blank" rel="noreferrer" style={{ color: '#93c5fd' }}>{item.pageTitle || item.url}</a><div><b>{String(item.priority || 'medium').toUpperCase()}:</b> {item.issue}</div><div>Buyer impact: {item.buyerImpact}</div><div>Recommended change: {item.recommendedChange}</div></div>)}</div>}
          </div>
        )}
        {(persona.fitEvidence || persona.urgencyEvidence || persona.authorityEvidence || persona.triggerEvidence) && (
          <details style={{ marginTop: 12, color: '#cbd5e1' }}>
            <summary style={{ cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>View research evidence & confidence</summary>
            <div style={{ display: 'grid', gap: 9, marginTop: 10, fontSize: 12, lineHeight: 1.5 }}>
              {persona.confidenceLevel && <div><strong style={{ color: '#ffd945' }}>Confidence:</strong> {persona.confidenceLevel}</div>}
              {persona.industrySpecificContext && <div><strong style={{ color: '#ffd945' }}>Industry context:</strong> {persona.industrySpecificContext}</div>}
              {persona.fitEvidence && <div><strong style={{ color: '#ffd945' }}>Offer fit:</strong> {persona.fitEvidence}</div>}
              {persona.urgencyEvidence && <div><strong style={{ color: '#ffd945' }}>Urgency:</strong> {persona.urgencyEvidence}</div>}
              {persona.authorityEvidence && <div><strong style={{ color: '#ffd945' }}>Decision authority:</strong> {persona.authorityEvidence}</div>}
              {persona.triggerEvidence && <div><strong style={{ color: '#ffd945' }}>Buying trigger:</strong> {persona.triggerEvidence}</div>}
              {persona.websiteEvidence?.length > 0 && <div><strong style={{ color: '#ffd945' }}>Website evidence:</strong><ul style={{ margin: '5px 0 0', paddingLeft: 18 }}>{persona.websiteEvidence.map((item, i) => <li key={i}>{item.evidence}{item.inference ? ` Suggests: ${item.inference}` : ''}</li>)}</ul></div>}
              {persona.evidenceLimitations?.length > 0 && <div><strong style={{ color: '#ffd945' }}>Limitations:</strong><ul style={{ margin: '5px 0 0', paddingLeft: 18 }}>{persona.evidenceLimitations.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
            </div>
          </details>
        )}
      </div>

      {/* Action Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{
          width: '100%',
          marginTop: '20px',
          background: '#ffd945',
          color: '#191919',
          border: 'none',
          padding: '12px',
          borderRadius: '10px',
          fontWeight: 700,
          fontSize: '0.95rem',
          cursor: 'pointer'
        }}
      >
        Explore decision prompts →
      </motion.button>
    </motion.div>
  );
}
