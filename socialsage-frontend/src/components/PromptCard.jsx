import React from 'react';
import { motion } from 'framer-motion';

const categoryColors = {
  SEO: '#4ade80',
  Social: '#60a5fa',
  Blog: '#f472b6',
  Website: '#fbbf24',
  Email: '#a78bfa'
};

const categoryEmojis = {
  SEO: '🔍',
  Social: '📱',
  Blog: '📝',
  Website: '🌐',
  Email: '📧'
};

export default function PromptCard({ prompt, onGenerate, loading, isGenerating }) {
  const color = categoryColors[prompt.category] || '#ffd945';
  const emoji = categoryEmojis[prompt.category] || '💡';

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ scale: 1.02 }}
      style={{
        background: 'rgba(20, 20, 22, 0.6)',
        border: '1px solid rgba(255, 217, 69, 0.1)',
        borderRadius: '12px',
        padding: '20px',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}
    >
      {/* Category Badge */}
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        background: `${color}20`,
        border: `1px solid ${color}40`,
        color: color,
        padding: '6px 12px',
        borderRadius: '6px',
        fontSize: '0.85rem',
        fontWeight: 600,
        width: 'fit-content'
      }}>
        <span>{emoji}</span>
        <span>{prompt.category}</span>
      </div>

      <div style={{ color: "#9ca3af", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em" }}>BUYER QUESTION · LLM SEARCH PROMPT</div>

      {/* Title */}
      <h4 style={{
        margin: 0,
        fontSize: '1.1rem',
        fontWeight: 700,
        color: '#fff',
        lineHeight: 1.4
      }}>
        {prompt.title}
      </h4>

      <div style={{ color: "#9ca3af", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", marginTop: 4 }}>SUGGESTED CONTENT / COPY BRIEF</div>

      {/* Description */}
      <p style={{
        margin: 0,
        color: '#bbb',
        fontSize: '0.9rem',
        lineHeight: 1.5,
        flex: 1
      }}>
        {prompt.description}
      </p>

      {prompt.focusArea && <div style={{ color: "#bbb", fontSize: "0.82rem" }}><strong style={{ color: "#ffd945" }}>Focus Area:</strong> {prompt.focusArea}</div>}

      <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 12, display: "grid", gap: 10 }}>
        <div>
          <div style={{ color: "#ffd945", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 4 }}>RELEVANT BUYER SEGMENT</div>
          <div style={{ color: "#bbb", fontSize: "0.84rem", lineHeight: 1.5 }}>{prompt.buyerSegment || "Not specified"}</div>
        </div>
        {prompt.whyAsking && <div>
          <div style={{ color: "#ffd945", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 4 }}>WHY THEY ARE ASKING</div>
          <div style={{ color: "#bbb", fontSize: "0.84rem", lineHeight: 1.5 }}>{prompt.whyAsking}</div>
        </div>}
        {!!prompt.purchaseConsiderations?.length && <div>
          <div style={{ color: "#ffd945", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 4 }}>PURCHASE CONSIDERATIONS</div>
          <ul style={{ margin: 0, paddingLeft: 18, color: "#bbb", fontSize: "0.84rem", lineHeight: 1.6 }}>{prompt.purchaseConsiderations.map((item, index) => <li key={index}>{item}</li>)}</ul>
        </div>}
        {prompt.businessOpportunity && <div>
          <div style={{ color: "#ffd945", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 4 }}>BUSINESS OPPORTUNITY</div>
          <div style={{ color: "#bbb", fontSize: "0.84rem", lineHeight: 1.5 }}>{prompt.businessOpportunity}</div>
        </div>}
        {prompt.contentNeeded && <div>
          <div style={{ color: "#ffd945", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 4 }}>CONTENT NEEDED</div>
          <div style={{ color: "#bbb", fontSize: "0.84rem", lineHeight: 1.5 }}>{prompt.contentNeeded}</div>
        </div>}
        {!!prompt.relevantProducts?.length && <div>
          <div style={{ color: "#ffd945", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 4 }}>RELEVANT PRODUCTS / SERVICES</div>
          <ul style={{ margin: 0, paddingLeft: 18, color: "#bbb", fontSize: "0.84rem", lineHeight: 1.6 }}>{prompt.relevantProducts.map((item, index) => <li key={index}>{item}</li>)}</ul>
        </div>}
        {!!prompt.relevantPages?.length && <div>
          <div style={{ color: "#ffd945", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", marginBottom: 4 }}>RELEVANT WEBSITE PAGES</div>
          <ul style={{ margin: 0, paddingLeft: 18, color: "#bbb", fontSize: "0.84rem", lineHeight: 1.6 }}>{prompt.relevantPages.map((page, index) => <li key={index}><a href={page.url} target="_blank" rel="noreferrer" style={{ color: "#93c5fd" }}>{page.pageTitle || page.url}</a></li>)}</ul>
        </div>}
      </div>

      {(prompt.decisionToMake || prompt.informationGap || prompt.competitorComparison?.length || prompt.pageImprovements?.length || prompt.contentToAddress || prompt.measurementPlan?.length) && (
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 12, display: 'grid', gap: 10 }}>
          <div style={{ color: '#c4b5fd', fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.06em' }}>BUYER DECISION & CONVERSION GAPS</div>
          {prompt.decisionToMake && <div><strong style={{ color: '#ddd', fontSize: '0.82rem' }}>What the customer is deciding</strong><p style={{ margin: '4px 0 0', color: '#bbb', fontSize: '0.84rem' }}>{prompt.decisionToMake}</p></div>}
          {prompt.informationGap && <div><strong style={{ color: '#fca5a5', fontSize: '0.82rem' }}>Information missing before they can decide</strong><p style={{ margin: '4px 0 0', color: '#bbb', fontSize: '0.84rem' }}>{prompt.informationGap}</p></div>}
          {!!prompt.competitorComparison?.length && <div><strong style={{ color: '#fcd34d', fontSize: '0.82rem' }}>What competitors appear to do better</strong>{prompt.competitorComparison.map((item, i) => <div key={i} style={{ marginTop: 6, color: '#bbb', fontSize: '0.84rem' }}><b>{item.competitorName}:</b> {item.advantage}<div>{item.buyerImpact}</div>{item.sourceUrls?.map((url, j) => <a key={j} href={url} target="_blank" rel="noreferrer" style={{ color: '#93c5fd', marginRight: 10 }}>Evidence {j + 1}</a>)}</div>)}</div>}
          {!!prompt.pageImprovements?.length && <div><strong style={{ color: '#86efac', fontSize: '0.82rem' }}>Specific pages to improve</strong>{prompt.pageImprovements.map((item, i) => <div key={i} style={{ marginTop: 6, color: '#bbb', fontSize: '0.84rem' }}><a href={item.url} target="_blank" rel="noreferrer" style={{ color: '#93c5fd' }}>{item.pageTitle || item.url}</a><div>{item.issue} Buyer impact: {item.buyerImpact}</div><div><b>Action:</b> {item.recommendedChange}</div></div>)}</div>}
          {prompt.contentToAddress && <div><strong style={{ color: '#ddd', fontSize: '0.82rem' }}>Content that resolves the barrier</strong><p style={{ margin: '4px 0 0', color: '#bbb', fontSize: '0.84rem' }}>{prompt.contentToAddress}</p></div>}
          {!!prompt.measurementPlan?.length && <div><strong style={{ color: '#ddd', fontSize: '0.82rem' }}>How to measure the impact</strong><ul style={{ margin: '4px 0 0', paddingLeft: 18, color: '#bbb', fontSize: '0.84rem' }}>{prompt.measurementPlan.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
          {!!prompt.evidenceLimitations?.length && <div style={{ color: '#9ca3af', fontSize: '0.76rem' }}><b>Research limitations:</b> {prompt.evidenceLimitations.join(' · ')}</div>}
        </div>
      )}

      {/* Generate Button */}
      <motion.button
        onClick={() => onGenerate(prompt._id)}
        disabled={loading || isGenerating}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        style={{
          background: '#ffd945',
          color: '#191919',
          border: 'none',
          padding: '10px 16px',
          borderRadius: '8px',
          fontWeight: 700,
          fontSize: '0.9rem',
          cursor: 'pointer',
          opacity: loading || isGenerating ? 0.6 : 1,
          marginTop: '8px'
        }}
      >
        {isGenerating ? 'Building draft…' : 'Generate this content →'}
      </motion.button>
    </motion.div>
  );
}
