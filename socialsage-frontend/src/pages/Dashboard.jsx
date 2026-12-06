import React, { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import IndustrySelector from '../components/IndustrySelector';
import PersonaCard from '../components/PersonaCard';
import PromptCard from '../components/PromptCard';
import ContentEditor from '../components/ContentEditor';

const BASE_URL = process.env.REACT_APP_API_BASE_URL;

export default function Dashboard() {
  const { user, setUser } = useAuth();
  const [personas, setPersonas] = useState([]);
  const [prompts, setPrompts] = useState([]);
  const [selectedPersona, setSelectedPersona] = useState(null);
  const [generatedContent, setGeneratedContent] = useState(null);
  const [generatingPromptId, setGeneratingPromptId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [billing, setBilling] = useState(null);

  // Language state
  const [language, setLanguage] = useState('en'); // "en" or "it"

  // Load saved language
  useEffect(() => {
    const saved = localStorage.getItem('language') || 'en';
    setLanguage(saved);
  }, []);

  // Persist on change
  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  console.log('Dashboard user:', user);

  useEffect(() => {
    loadUserProfile();
    loadPersonas();
  }, []);

  async function loadUserProfile() {
    try {
      const [profileRes, billingRes] = await Promise.all([
        api.get('/api/user/profile'),
        api.get('/api/billing').catch(() => null),
      ]);
      console.log('profile res', profileRes.data);
      setUser(profileRes.data);
      if (billingRes?.data) {
        setBilling(billingRes.data);
        // Stripe billing status is authoritative for the displayed subscription plan.
        if (billingRes.data.plan && billingRes.data.plan !== profileRes.data.plan) {
          setUser({ ...profileRes.data, plan: billingRes.data.plan });
        }
      }
    } catch (err) {
      console.error('Failed to load profile', err);
    }
  }

  async function loadPersonas() {
    try {
      const res = await api.get('/api/personas');
      console.log('personas res', res.data);
      setPersonas(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError('Failed to load personas');
    }
  }

  async function handleIndustrySelect(industry, websiteUrl = '') {
    try {
      setLoading(true);
      setError('');

      if (user?.plan === 'starter' && personas.length >= 5) {
        setError('Starter plan allows up to 5 personas. Upgrade to Pro for unlimited.');
        return;
      }

      // optionally store language with industry
      await api.put('/api/user/industry', { industry, language, websiteUrl });

      const res = await api.post('/api/personas/generate', {
        industry,
        websiteUrl,
        language, // generate personas in selected language
      });
      setPersonas(res.data);
      setUser({ ...user, industry });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate personas');
    } finally {
      setLoading(false);
    }
  }

  async function handlePersonaClick(persona) {
    setSelectedPersona(persona);
    setGeneratedContent(null);
    try {
      setLoading(true);
      const res = await api.post('/api/prompts/generate', {
        personaId: persona._id,
        language, // prompts language
      });
      setPrompts(Array.isArray(res.data) ? res.data : []);
      // The selected persona's next-step workspace is below the dashboard overview.
      // Bring it into view so the row's "Explore insights" action has an obvious destination.
      window.setTimeout(() => {
        document.getElementById('selected-persona-workspace')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 120);
    } catch (err) {
      console.error('Persona prompt generation failed:', err.response?.data || err);
      setError(err.response?.data?.details || err.response?.data?.error || 'Failed to generate prompts. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateContent(promptId) {
    try {
      setGeneratingPromptId(promptId);
      setError('');
      setGeneratedContent(null);
      const res = await api.post('/api/content/generate', {
        promptId,
        type: 'website',
        language, // content language
      });
      setGeneratedContent(res.data);
      setTimeout(() => {
        const editor = document.getElementById('content-editor');
        if (editor) editor.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate content');
    } finally {
      setGeneratingPromptId(null);
    }
  }

  async function handleSaveContent(content) {
    try {
      alert('Content saved successfully!');
    } catch (err) {
      setError('Failed to save content');
    }
  }

  async function handleUpgrade(priceId) {
    if (!user || !user.email) {
      alert('Please log in to upgrade.');
      return;
    }
    try {
      const res = await fetch(`${BASE_URL}/api/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId, customerEmail: user.email }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Payment setup failed (HTTP ${res.status}). Please try again.`);
      }
      if (data?.url) {
        window.location.assign(data.url);
      } else {
        throw new Error('Stripe did not return a checkout link. Please try again.');
      }
    } catch (err) {
      alert('Failed to start payment: ' + (err.message || 'Unknown error'));
    }
  }

  const firstName = user?.name?.split(" ")[0] || user?.email?.split("@")[0] || "there";
  const planLabel = (billing?.plan || user?.plan || "free").toUpperCase();
  const planStatusLabel = billing?.status === 'active' ? 'ACTIVE' : billing?.status === 'cancelled' ? 'CANCELS AT PERIOD END' : 'FREE PLAN';
  const recentPersonas = personas.slice(0, 3);

  return (
    <div className="saas-dashboard-shell">
      <Sidebar isOpen={isSidebarOpen} onItemClick={() => setIsSidebarOpen(false)} />

      <main className="dashboard-main sainthetic-dashboard">
        <div className="dashboard-mobile-header">
          <button type="button" className="dashboard-menu-trigger" onClick={() => setIsSidebarOpen(v => !v)}>
            <img src="/sainthetic-mark.svg" alt="sAInthetic" />
            <span>Menu</span>
          </button>
          <span className="mobile-plan-pill">{planLabel} · {planStatusLabel}</span>
        </div>

        <div className="dashboard-content sainthetic-dashboard-content">
          <header className="workspace-topbar">
            <div>
              <div className="workspace-eyebrow">YOUR WORKSPACE</div>
              <h1>Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, {firstName} <span>✦</span></h1>
              <p>Understand the decision behind the purchase ,  then decide what to improve.</p>
            </div>
            <div className="workspace-topbar-actions">
              <span className="workspace-plan-pill">{planLabel} PLAN</span>
              <div className="workspace-avatar">{firstName.slice(0, 1).toUpperCase()}</div>
            </div>
          </header>

          <section className="dashboard-welcome-hero">
            <div className="welcome-hero-copy">
              <div className="welcome-hero-kicker"><span>✦</span> BUYER DECISION WORKSPACE</div>
              <h2>Understand the choice<br className="desktop-break" /> your buyer is making.</h2>
              <p>Build a working view of your audience, the priorities and objections shaping their choices, and the messages worth testing next.</p>
              <a href="#new-analysis" className="welcome-hero-button">Start a new analysis <span>→</span></a>
            </div>
            <div className="welcome-hero-art" aria-hidden="true">
              <div className="hero-art-orbit orbit-one"></div>
              <div className="hero-art-orbit orbit-two"></div>
              <div className="hero-art-card hero-art-card-main">
                <div className="hero-art-avatar">◎</div>
                <div className="hero-art-lines"><i></i><i></i><i></i></div>
                <div className="hero-art-tag">BUYER DECISION PROFILE</div>
              </div>
              <div className="hero-art-card hero-art-card-chart"><span>↗</span><strong>NEXT</strong><small>Priority to investigate</small><div className="hero-art-bars"><i></i><i></i><i></i><i></i><i></i></div></div>
              <div className="hero-art-spark">✦</div>
            </div>
          </section>

          <section className="dashboard-metrics-grid" aria-label="Workspace overview">
            <div className="dashboard-metric-card"><span className="metric-icon">♙</span><div><strong>{personas.length}</strong><span>Buyer profiles</span></div></div>
            <div className="dashboard-metric-card"><span className="metric-icon">⌕</span><div><strong>{personas.length ? "Ready" : ", "}</strong><span>Profile hypotheses</span></div></div>
            <div className="dashboard-metric-card"><span className="metric-icon">✧</span><div><strong>{personas.length ? "Explore" : "Next step"}</strong><span>Messaging actions</span></div></div>
          </section>

          {error && <div className="dashboard-error-message">{error}</div>}

          <section className="dashboard-section-block">
            <div className="dashboard-section-heading">
              <div><h2>Your buyer profiles</h2><p>Continue exploring the audiences you've analysed.</p></div>
              {personas.length > 0 && <a href="/personas">View all <span>→</span></a>}
            </div>
            {recentPersonas.length > 0 ? (
              <div className="recent-analysis-list">
                {recentPersonas.map((persona, index) => (
                  <button type="button" className="recent-analysis-row" key={persona._id} onClick={() => handlePersonaClick(persona)}>
                    <span className="recent-analysis-icon">{["◈", "◎", "✧"][index % 3]}</span>
                    <span className="recent-analysis-details"><strong>{persona.name || "Buyer persona"}</strong><small>{persona.industry || user?.industry || "Customer profile"} · Buyer persona</small></span>
                    <span className="recent-analysis-action">Open <b>→</b></span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="dashboard-empty-state">
                <div className="empty-state-icon">✦</div>
                <div><strong>Start with your market</strong><p>Choose an industry and add your website to generate an initial set of buyer profiles.</p></div>
              </div>
            )}
          </section>

          <section className="dashboard-section-block dashboard-quick-actions">
            <div className="dashboard-section-heading"><div><h2>Explore the decision journey</h2><p>Move from audience hypotheses to research prompts and messaging drafts.</p></div></div>
            <div className="quick-action-grid">
              <a href="/personas" className="quick-action-card"><span className="quick-action-icon">♙</span><span className="quick-action-arrow">↗</span><strong>Buyer profiles</strong><small>Explore the needs, goals and barriers of likely buyers</small></a>
              <a href="/prompts" className="quick-action-card"><span className="quick-action-icon">⌕</span><span className="quick-action-arrow">↗</span><strong>Buyer research prompts</strong><small>Create questions to investigate buyer priorities and objections</small></a>
              <a href="/content" className="quick-action-card"><span className="quick-action-icon">✧</span><span className="quick-action-arrow">↗</span><strong>Messaging & content</strong><small>Develop drafts around buyer needs and decision barriers</small></a>
            </div>
          </section>

          <section className="dashboard-section-block new-analysis-section" id="new-analysis">
            <div className="dashboard-section-heading">
              <div><div className="workspace-eyebrow">GET STARTED</div><h2>Start a buyer decision analysis</h2><p>Choose an industry and provide your website. sAInthetic will use public website information to generate initial buyer-profile hypotheses.</p></div>
              <button type="button" className="language-switch" onClick={() => setLanguage(prev => prev === "en" ? "it" : "en")}>Language: {language === "en" ? "English" : "Italiano"}</button>
            </div>
            <IndustrySelector onSelect={handleIndustrySelect} currentIndustry={user?.industry} />
          </section>

          {personas.length > 0 && (
            <section className="dashboard-section-block generated-personas-section">
              <div className="dashboard-section-heading"><div><h2>Your buyer personas</h2><p>Detailed profiles generated for your selected market.</p></div></div>
              <div className="personas-grid">
                {personas.map(persona => <PersonaCard key={persona._id} persona={persona} onClick={() => handlePersonaClick(persona)} isLocked={persona.isPremium && user?.plan !== "pro"} onUnlock={() => handleUpgrade("price_1SdH2yPwyyuQCEbacY3y1487")} />)}
              </div>
            </section>
          )}

          {selectedPersona && (
            <section id="selected-persona-workspace" className="dashboard-section-block" style={{ marginTop: 40, scrollMarginTop: 28 }}>
              <div className="dashboard-section-heading">
                <div>
                  <div className="workspace-eyebrow">SELECTED BUYER PROFILE</div>
                  <h2>Explore the profile of {selectedPersona.name}</h2>
                  <p>AI-generated research prompts and content angles based on this profile ,  hypotheses to validate, not customer interview data.</p>
                </div>
              </div>
              {prompts.length > 0 ? (
                <div className="dashboard-prompts-layout">
                  <div>
                    <h3 className="dashboard-subsection-title">Research prompts & messaging angles</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
                      {prompts.map(prompt => <PromptCard key={prompt._id} prompt={prompt} onGenerate={handleGenerateContent} isGenerating={generatingPromptId === prompt._id} loading={!!generatingPromptId && generatingPromptId !== prompt._id} />)}
                    </div>
                  </div>
                  <div id="content-editor"><ContentEditor content={generatedContent} onSave={handleSaveContent} /></div>
                </div>
              ) : (
                <div className="dashboard-empty-state">
                  <div className="empty-state-icon">✦</div>
                  <div><strong>No research prompts available yet</strong><p>Try generating this persona's insights again, or choose another buyer persona.</p></div>
                </div>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}