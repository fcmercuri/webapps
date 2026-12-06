import React, { useState } from 'react';
import { motion } from 'framer-motion';

const industries = [
  { value: 'saas', label: '💻 SaaS & Software', emoji: '💻' },
  { value: 'ecommerce', label: '🛍️ E-commerce & Retail', emoji: '🛍️' },
  { value: 'healthcare', label: '🏥 Healthcare & Wellness', emoji: '🏥' },
  { value: 'finance', label: '💰 Finance & Fintech', emoji: '💰' },
  { value: 'education', label: '📚 Education & E-learning', emoji: '📚' },
  { value: 'realestate', label: '🏠 Real Estate', emoji: '🏠' },
  { value: 'hospitality', label: '🏨 Hospitality & Travel', emoji: '🏨' },
  { value: 'marketing', label: '📈 Marketing & Agency', emoji: '📈' },
  { value: 'food', label: '🍔 Food & Beverage', emoji: '🍔' },
  { value: 'fitness', label: '💪 Fitness & Sports', emoji: '💪' },
];

export default function IndustrySelector({ onSelect, currentIndustry }) {
  const [selected, setSelected] = useState(currentIndustry || '');
  const [loading, setLoading] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [websiteError, setWebsiteError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selected) return;
    
    setWebsiteError('');
    const enteredWebsite = websiteUrl.trim();
    let normalizedWebsite = '';
    if (!enteredWebsite) {
      setWebsiteError('Add your business website so we can ground the buyer profiles in your actual offer.');
      return;
    }
    if (enteredWebsite) {
      const candidate = /^https?:\/\//i.test(enteredWebsite) ? enteredWebsite : 'https://' + enteredWebsite;
      try {
        const parsed = new URL(candidate);
        if (!parsed.hostname.includes('.') || !['http:', 'https:'].includes(parsed.protocol)) throw new Error('invalid');
        normalizedWebsite = parsed.href;
      } catch {
        setWebsiteError('Enter a valid website, for example www.santander.co.uk');
        return;
      }
    }
    setLoading(true);
    try {
      await onSelect(selected, normalizedWebsite);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: '#ffffff',
        border: '1px solid #e9e6f2',
        padding: '28px',
        borderRadius: '20px',
        marginBottom: '30px',
        boxShadow: '0 12px 34px rgba(35, 24, 70, 0.06)'
      }}
    >
      <h2 style={{
        fontSize: '1.8rem',
        fontWeight: 800,
        color: '#17132a',
        margin: '0 0 10px 0',
        letterSpacing: '-0.5px'
      }}>
        {currentIndustry ? 'Refine your market analysis' : 'Start with your market'}
      </h2>
      <p style={{ color: '#6f6a80', margin: '0 0 30px 0', fontSize: '1rem' }}>
        Add your website and select your industry. We'll analyse your public pages first, then build buyer profiles around the products or services you actually offer.
      </p>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '22px' }}>
          <label htmlFor="business-website" style={{ display: 'block', color: '#28243a', fontWeight: 700, marginBottom: '8px' }}>Your website <span style={{ color: '#8b5cf6', fontWeight: 600 }}>(required)</span></label>
          <input
            id="business-website"
            type="text"
            inputMode="url"
            autoCapitalize="none"
            spellCheck={false}
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="www.yourbusiness.com"
            autoComplete="url"
            style={{ width: '100%', boxSizing: 'border-box', padding: '14px 16px', border: '1px solid #ded8ed', borderRadius: '10px', background: '#fff', color: '#28243a', fontSize: '1rem' }}
          />
          {websiteError && <p role="alert" style={{ color: '#dc2626', fontSize: '0.85rem', margin: '7px 0 0' }}>{websiteError}</p>}
          <p style={{ color: '#777187', fontSize: '0.85rem', margin: '7px 0 0' }}>We'll review the public pages available on your website to understand your offer, audience and positioning. The resulting profiles are AI-generated hypotheses ,  not verified customer interviews or private customer data.</p>
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '15px',
          marginBottom: '30px'
        }}>
          {industries.map((industry) => (
            <motion.div
              key={industry.value}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSelected(industry.value)}
              style={{
                padding: '20px',
                background: selected === industry.value
                  ? 'rgba(255, 217, 69, 0.13)'
                  : '#fbfaff',
                border: selected === industry.value
                  ? '2px solid #d7ad16'
                  : '1px solid #e9e6f2',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>{industry.emoji}</div>
              <div style={{
                color: selected === industry.value ? '#725400' : '#28243a',
                fontWeight: selected === industry.value ? 700 : 500,
                fontSize: '0.9rem'
              }}>
                {industry.label.replace(industry.emoji + ' ', '')}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.button
          type="submit"
          disabled={!selected || loading}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          style={{
            width: '100%',
            background: 'linear-gradient(100deg, #ffe16a, #ffd945)',
            color: '#191919',
            border: 'none',
            padding: '16px',
            borderRadius: '12px',
            fontWeight: 700,
            fontSize: '1.05rem',
            cursor: 'pointer',
            opacity: !selected || loading ? 0.5 : 1,
            boxShadow: '0 8px 20px rgba(180, 140, 0, 0.18)'
          }}
        >
          {loading ? 'Building buyer profiles…' : currentIndustry ? 'Update analysis' : 'Build my buyer profiles'}
        </motion.button>
      </form>
    </motion.div>
  );
}
