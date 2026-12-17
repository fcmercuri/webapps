import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const normaliseWebsite = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  try {
    const hasProtocol = trimmed.startsWith("http://") || trimmed.startsWith("https://");
    const candidate = hasProtocol ? trimmed : `https://${trimmed}`;
    const parsed = new URL(candidate);
    if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname.includes(".")) return "";
    return parsed.origin;
  } catch (_) {
    return "";
  }
};

export default function PersonaTryDemo() {
  const navigate = useNavigate();
  const [website, setWebsite] = useState("");
  const [websiteError, setWebsiteError] = useState("");
  const [loading, setLoading] = useState(false);
  const [audit, setAudit] = useState(null);
  const [error, setError] = useState("");
  const [activePrompt, setActivePrompt] = useState(0);

  const pageImprovements = useMemo(() => {
    const seen = new Set();
    return (audit?.personas || []).flatMap(persona => persona.pageImprovementPriorities || [])
      .filter(item => item.url && !seen.has(item.url) && seen.add(item.url))
      .slice(0, 5);
  }, [audit]);

  const generate = async (event) => {
    event?.preventDefault();
    const normalised = normaliseWebsite(website);
    if (!normalised) {
      setWebsiteError("Enter a valid public website, for example yourcompany.com.");
      return;
    }
    setWebsite(normalised);
    setWebsiteError("");
    setError("");
    setAudit(null);
    setActivePrompt(0);
    setLoading(true);
    try {
      const response = await api.post("/api/public/buyer-audit", { websiteUrl: normalised });
      setAudit(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.error || "We couldn't complete the live analysis. Please check the website and try again.");
    } finally {
      setLoading(false);
    }
  };

  const register = () => {
    if (audit) {
      localStorage.setItem("industry", audit.businessProfile?.industry || "Other");
      localStorage.setItem("company", audit.businessProfile?.businessName || "");
      localStorage.setItem("website", normaliseWebsite(website));
      localStorage.setItem("landingAuditWebsite", normaliseWebsite(website));
    }
    navigate("/register");
  };

  const profile = audit?.businessProfile;
  const prompt = audit?.prompts?.[activePrompt];

  return (
    <section className="persona-demo" id="live-buyer-audit">
      <style>{`
        .persona-demo{width:100%;max-width:1120px;box-sizing:border-box;margin:64px auto;padding:clamp(22px,4vw,46px);background:#fff;border:1px solid #e6eaf0;border-radius:26px;color:#171b2b;box-shadow:0 20px 60px rgba(31,42,68,.07)}
        .persona-demo,.persona-demo *{box-sizing:border-box}
        .persona-demo-intro{text-align:center;max-width:760px;margin:0 auto 28px}
        .persona-demo-kicker{display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border:1px solid #f1df9a;border-radius:999px;background:#fff9e6;color:#725800;font-size:11px;font-weight:850;letter-spacing:.09em;text-transform:uppercase}
        .persona-demo-kicker:before{content:"";width:7px;height:7px;border-radius:50%;background:#c59b00}
        .persona-demo-kicker{animation:liveKickerGlow 2.2s ease-in-out infinite}
        .persona-demo-kicker:before{animation:liveKickerBlink 1.25s ease-in-out infinite}
        @keyframes liveKickerBlink{0%,100%{opacity:1;box-shadow:0 0 0 0 rgba(197,155,0,.38)}50%{opacity:.35;box-shadow:0 0 0 6px rgba(197,155,0,0)}}
        @keyframes liveKickerGlow{0%,100%{box-shadow:0 0 0 0 rgba(197,155,0,0)}50%{box-shadow:0 0 0 5px rgba(197,155,0,.07)}}
        @media(prefers-reduced-motion:reduce){.persona-demo-kicker,.persona-demo-kicker:before{animation:none}}
        .persona-demo-intro h2{margin:14px 0 11px;color:#171b2b;font-size:clamp(1.8rem,3.8vw,2.7rem);line-height:1.08;letter-spacing:-.055em}
        .persona-demo-intro p{margin:0;color:#626d80;font-size:1rem;line-height:1.65}
        .persona-demo-form{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:stretch;gap:10px;max-width:780px;margin:0 auto}
        @media(min-width:701px){
          #sainthetic-home .persona-demo-form{grid-template-columns:minmax(0,1fr) 230px !important;align-items:stretch !important}
          #sainthetic-home .persona-demo-form input{display:block !important;width:100% !important;height:58px !important;min-height:58px !important;margin:0 !important}
          #sainthetic-home .persona-demo-form > .persona-demo-button{display:flex !important;align-items:center !important;justify-content:center !important;width:100% !important;height:58px !important;min-height:58px !important;margin:0 !important;padding:0 18px !important;line-height:1 !important;transform:none}
        }
        .persona-demo-form input{width:100%;min-width:0;height:58px;padding:0 18px;border:1px solid #d7dce5;border-radius:13px;background:#fff;color:#172033;font-size:16px;outline:none}
        .persona-demo-form input:focus{border-color:#b08b00;box-shadow:0 0 0 3px rgba(255,217,69,.22)}
        .persona-demo-button{min-height:58px;padding:0 23px;border:0;border-radius:13px;background:#171b2b;color:#fff;font-size:15px;font-weight:800;cursor:pointer;transition:transform .18s ease,background .18s ease}
        .persona-demo-button:hover{background:#30394d;transform:translateY(-1px)}
        /* The homepage has a global dark button-text rule; keep this CTA label white on its dark background. */
        #sainthetic-home .persona-demo-button{color:#fff !important}
        #sainthetic-home .persona-audit-cta .persona-demo-button{color:#171b2b !important}
        .persona-demo-button:disabled{opacity:.6;cursor:wait;transform:none}
        .persona-demo-help{text-align:center;margin:10px auto 0;color:#7a8495;font-size:12px;line-height:1.5}
        .persona-demo-error{max-width:780px;margin:14px auto 0;padding:12px 14px;border:1px solid #f1c7c7;border-radius:10px;background:#fff5f5;color:#9d2929;font-size:13px}
        .persona-demo-loading{max-width:780px;margin:24px auto 0;padding:18px;border:1px solid #e8edf4;border-radius:14px;background:#fafbfc;text-align:center;color:#4f5b70}
        .persona-demo-loading strong{display:block;color:#20283a;margin-bottom:5px}
        .persona-demo-loading p{margin:0;font-size:13px;line-height:1.5}
        .persona-demo-loading-bar{height:5px;overflow:hidden;margin-top:14px;border-radius:99px;background:#e8ebf0}
        .persona-demo-loading-bar span{display:block;width:35%;height:100%;border-radius:99px;background:#e0b800;animation:buyerAuditProgress 1.4s ease-in-out infinite}
        @keyframes buyerAuditProgress{0%{transform:translateX(-110%)}100%{transform:translateX(310%)}}
        .persona-audit-result{margin-top:30px;display:grid;gap:18px}
        .persona-audit-business{display:flex;justify-content:space-between;align-items:flex-start;gap:18px;padding:22px;border:1px solid #e8edf4;border-radius:17px;background:linear-gradient(120deg,#fbfcfe,#fff)}
        .persona-audit-label{margin-bottom:6px;color:#8a6c00;font-size:10px;font-weight:850;letter-spacing:.11em;text-transform:uppercase}
        .persona-audit-business h3{margin:0 0 7px;color:#171b2b;font-size:clamp(1.3rem,2.5vw,1.8rem);letter-spacing:-.04em}
        .persona-audit-business p{margin:0;color:#657084;font-size:13px;line-height:1.55;max-width:720px}
        .persona-audit-pages{flex:0 0 auto;padding:8px 11px;border-radius:999px;background:#f2f4f7;color:#586276;font-size:11px;font-weight:750}
        .persona-audit-section{padding:21px;border:1px solid #e8edf4;border-radius:17px;background:#fff}
        .persona-audit-section-head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin-bottom:15px}
        .persona-audit-section h4{margin:0;color:#1b2436;font-size:17px;letter-spacing:-.025em}
        .persona-audit-section-head p{margin:4px 0 0;color:#758094;font-size:12px;line-height:1.45}
        .persona-segments{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
        .persona-segment{padding:15px;border:1px solid #e9edf2;border-radius:13px;background:#fbfcfd}
        .persona-segment h5{margin:0 0 7px;color:#1b2436;font-size:14px}
        .persona-segment p{margin:0;color:#626e80;font-size:12px;line-height:1.55}
        .persona-segment-decision{margin-top:9px;padding-top:9px;border-top:1px solid #e8edf2;color:#39465c;font-size:12px;line-height:1.5}
        .persona-segment-decision strong{color:#8a6c00}
        .persona-prompt-tabs{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;margin-bottom:14px}
        .persona-prompt-tab{flex:0 0 auto;padding:9px 13px;border:1px solid #e1e6ee;border-radius:999px;background:#fff;color:#586276;font-size:12px;font-weight:750;cursor:pointer}
        .persona-prompt-tab.active{border-color:#1b2436;background:#1b2436;color:#fff}
        .persona-prompt-card{padding:19px;border:1px solid #e9edf2;border-radius:14px;background:#fbfcfe}
        .persona-prompt-card h5{margin:0 0 13px;color:#1b2436;font-size:clamp(1.1rem,2.2vw,1.4rem);line-height:1.35;letter-spacing:-.025em}
        .persona-prompt-meta{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:14px}
        .persona-prompt-meta span{padding:6px 9px;border-radius:999px;background:#f0f2f6;color:#596579;font-size:10px;font-weight:750}
        .persona-prompt-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
        .persona-prompt-insight{padding:12px;border:1px solid #e9edf2;border-radius:10px;background:#fff}
        .persona-prompt-insight strong{display:block;margin-bottom:5px;color:#8a6c00;font-size:10px;letter-spacing:.08em;text-transform:uppercase}
        .persona-prompt-insight p{margin:0;color:#566276;font-size:12px;line-height:1.55}
        .persona-prompt-brief{margin-top:12px;padding:14px;border-radius:11px;background:#f5f7fa}
        .persona-prompt-brief strong{display:block;margin-bottom:6px;color:#293449;font-size:11px;letter-spacing:.07em;text-transform:uppercase}
        .persona-prompt-brief p{margin:0;color:#4e5b70;font-size:13px;line-height:1.65}
        .persona-prompt-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
        .persona-prompt-links a{padding:7px 10px;border:1px solid #e1e6ee;border-radius:8px;color:#315d9b;background:#fff;font-size:11px;text-decoration:none}
        .persona-prompt-links a:hover{text-decoration:underline}
        .persona-audit-lists{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
        .persona-audit-list{padding:15px;border:1px solid #e9edf2;border-radius:12px}
        .persona-audit-list h5{margin:0 0 9px;color:#1b2436;font-size:13px}
        .persona-audit-list ul{margin:0;padding-left:17px;color:#5d687b;font-size:12px;line-height:1.65}
        .persona-audit-competitors{display:flex;flex-wrap:wrap;gap:9px}
        .persona-audit-competitor{padding:10px 12px;border:1px solid #e8edf4;border-radius:10px;background:#fbfcfd}
        .persona-audit-competitor strong{display:block;color:#293449;font-size:12px}
        .persona-audit-competitor a{display:inline-block;margin-top:5px;color:#315d9b;font-size:11px}
        .persona-audit-evidence-note{padding:12px 14px;border-radius:10px;background:#f6f7f9;color:#737e8e;font-size:11px;line-height:1.55}
        .persona-audit-cta{display:flex;justify-content:space-between;align-items:center;gap:18px;padding:22px;border-radius:17px;background:#171b2b;color:#fff}
        #sainthetic-home .persona-audit-result .persona-audit-cta h4{margin:0 0 6px;color:#fff !important;font-size:19px;letter-spacing:-.03em}
        #sainthetic-home .persona-audit-result .persona-audit-cta p{margin:0;color:#c5cad5 !important;font-size:13px;line-height:1.5}
        .persona-audit-cta .persona-demo-button{flex:0 0 auto;background:#ffdc50;color:#171b2b}
        .persona-audit-cta .persona-demo-button:hover{background:#ffe780}
        @media(max-width:700px){
          .persona-demo{margin:22px 0 42px;padding:22px 16px;border-radius:20px}
          .persona-demo-form{grid-template-columns:1fr}
          .persona-demo-form .persona-demo-button{width:100%}
          .persona-audit-business,.persona-audit-cta{flex-direction:column;align-items:stretch}
          .persona-audit-pages{align-self:flex-start}
          .persona-segments,.persona-prompt-grid,.persona-audit-lists{grid-template-columns:1fr}
          .persona-audit-section{padding:16px}
          .persona-audit-cta .persona-demo-button{width:100%}
        }
        @media(prefers-reduced-motion:reduce){.persona-demo-loading-bar span{animation:none;width:100%}}
        /* Premium glass dashboard for the live website-analysis results. */
        .persona-audit-result{
          position:relative;isolation:isolate;overflow:hidden;gap:14px;padding:clamp(14px,2.5vw,26px);
          border:1px solid rgba(255,255,255,.16);border-radius:24px;
          background:radial-gradient(ellipse at 12% 0%,rgba(67,105,174,.30),transparent 42%),
                     radial-gradient(ellipse at 92% 18%,rgba(214,177,65,.13),transparent 34%),
                     linear-gradient(145deg,#101827 0%,#17243a 52%,#101827 100%);
          box-shadow:0 24px 70px rgba(14,24,43,.22),inset 0 1px 0 rgba(255,255,255,.10);
        }
        .persona-audit-result:before{
          content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.35;
          background-image:linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),
                           linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px);
          background-size:34px 34px;mask-image:linear-gradient(to bottom,black,transparent 75%);
        }
        .persona-audit-business,.persona-audit-section,.persona-audit-evidence-note{
          border:1px solid rgba(255,255,255,.13)!important;
          background:rgba(255,255,255,.075)!important;
          -webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);
          box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 10px 28px rgba(0,0,0,.10);
        }
        .persona-audit-business{align-items:center;padding:clamp(18px,2.5vw,26px);border-radius:18px}
        .persona-audit-label{color:#f1d16a!important}
        .persona-audit-business h3,.persona-audit-section h4{color:#f7f9fc!important}
        .persona-audit-business p,.persona-audit-section-head p{color:#b8c4d5!important}
        .persona-audit-pages{border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.09);color:#e0e8f3}
        .persona-audit-section{padding:clamp(16px,2vw,22px);border-radius:17px}
        .persona-audit-section h4{font-size:16px}
        .persona-segment,.persona-prompt-card,.persona-prompt-insight,.persona-audit-list,.persona-audit-competitor{
          border:1px solid rgba(255,255,255,.12)!important;
          background:rgba(7,15,28,.30)!important;
          -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);
        }
        .persona-segment h5,.persona-audit-list h5,.persona-audit-competitor strong{color:#f1f5fb!important}
        .persona-segment p,.persona-segment-decision,.persona-audit-list ul,
        .persona-audit-competitor span{color:#bac7d8!important}
        .persona-segment-decision{border-top-color:rgba(255,255,255,.12)}
        .persona-segment-decision strong,.persona-prompt-insight strong{color:#f1d16a!important}
        .persona-prompt-tab{border-color:rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#c8d3e2}
        .persona-prompt-tab.active{border-color:#e6c65c;background:rgba(230,198,92,.16);color:#ffe99b}
        .persona-prompt-card h5{color:#f5f7fb}
        .persona-prompt-meta span{background:rgba(255,255,255,.10);color:#d5dfec}
        .persona-prompt-insight p,.persona-prompt-brief p{color:#c2cede}
        .persona-prompt-brief{border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.055)}
        .persona-prompt-brief strong{color:#f1d16a}
        .persona-prompt-links a,.persona-audit-competitor a{border-color:rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#a9ceff}
        .persona-audit-list ul a{color:#a9ceff}
        .persona-audit-evidence-note{color:#b8c4d5!important;line-height:1.65}
        .persona-audit-cta{
          border:1px solid rgba(255,221,110,.32);
          background:linear-gradient(110deg,rgba(255,218,91,.15),rgba(255,255,255,.07))!important;
          -webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);
        }
        @media(max-width:700px){
          .persona-audit-result{padding:12px;border-radius:19px}
          .persona-audit-business{align-items:flex-start}
          .persona-audit-section{padding:15px}
        }
      `}</style>

      <div className="persona-demo-intro">
        <span className="persona-demo-kicker">Live website analysis</span>
        <h2>See what buyers need to know before they choose you.</h2>
        <p>Enter your business website. sAInthetic analyses what buyers need to know before they buy, uncovers the gaps that could cost you a sale, identifies where competitors have an advantage, and turns real buyer questions into targeted content opportunities.</p>
      </div>

      <form className="persona-demo-form" onSubmit={generate}>
        <input
          aria-label="Business website"
          aria-required="true"
          aria-invalid={!!websiteError}
          type="text"
          inputMode="url"
          autoComplete="url"
          placeholder="Enter your website, e.g. yourcompany.com"
          value={website}
          onChange={event => { setWebsite(event.target.value); setWebsiteError(""); setError(""); }}
        />
        <button className="persona-demo-button" type="submit" disabled={loading}>
          {loading ? "Analysing website…" : "Analyse my website"}
          {!loading && <span aria-hidden="true" style={{ marginLeft: 9 }}>→</span>}
        </button>
      </form>
      <p className="persona-demo-help">No sample personas. No fabricated company data. A live first-pass analysis of public website information. Allow up to a minute for the live analysis.</p>
      {websiteError && <div className="persona-demo-error" role="alert">{websiteError}</div>}
      {error && <div className="persona-demo-error" role="alert">{error}</div>}
      {loading && <div className="persona-demo-loading" role="status" aria-live="polite"><strong>Researching your website and buyer landscape</strong><p>Reading public pages, mapping buyer decisions and generating evidence-led content opportunities. Please keep this page open.</p><div className="persona-demo-loading-bar"><span /></div></div>}

      {audit && profile && (
        <div className="persona-audit-result" aria-live="polite">
          <div className="persona-audit-business">
            <div>
              <div className="persona-audit-label">Live analysis · {profile.industry || "Business profile"}</div>
              <h3>{profile.businessName && profile.businessName !== "Unknown" ? profile.businessName : new URL(normaliseWebsite(website)).hostname}</h3>
              <p>{profile.offer}</p>
            </div>
            <span className="persona-audit-pages">{audit.pagesAnalysed?.length || 0} website pages analysed</span>
          </div>

          <section className="persona-audit-section">
            <div className="persona-audit-section-head"><div><h4>Who is most likely to buy?</h4><p>Four distinct buyer segments inferred from the business's actual offer and public website evidence.</p></div></div>
            <div className="persona-segments">
              {(audit.personas || []).map((persona, index) => (
                <article className="persona-segment" key={persona.name || index}>
                  <h5>{persona.name}</h5>
                  <p>{persona.bio}</p>
                  <div className="persona-segment-decision"><strong>Decision:</strong> {persona.decisionToMake || "Not established from available evidence."}</div>
                  {!!persona.missingInformation?.length && <div className="persona-segment-decision"><strong>Information gaps:</strong> {persona.missingInformation.slice(0, 3).join(" · ")}</div>}
                </article>
              ))}
            </div>
          </section>

          <section className="persona-audit-section">
            <div className="persona-audit-section-head"><div><h4>Questions real buyers could ask AI</h4><p>Three website-specific buyer questions, each connected to a decision gap and a practical content action.</p></div></div>
            <div className="persona-prompt-tabs">
              {(audit.prompts || []).map((item, index) => <button type="button" className={activePrompt === index ? "persona-prompt-tab active" : "persona-prompt-tab"} key={item.id} onClick={() => setActivePrompt(index)}>Buyer question 0{index + 1}</button>)}
            </div>
            {prompt && <article className="persona-prompt-card">
              <h5>“{prompt.title}”</h5>
              <div className="persona-prompt-meta"><span>{prompt.buyerSegment}</span><span>Buyer decision analysis</span></div>
              <div className="persona-prompt-grid">
                <div className="persona-prompt-insight"><strong>What they are deciding</strong><p>{prompt.decisionToMake}</p></div>
                <div className="persona-prompt-insight"><strong>Why they are asking</strong><p>{prompt.whyAsking}</p></div>
                <div className="persona-prompt-insight"><strong>What is missing</strong><p>{prompt.informationGap}</p></div>
                <div className="persona-prompt-insight"><strong>Commercial opportunity</strong><p>{prompt.businessOpportunity}</p></div>
              </div>
              {!!prompt.purchaseConsiderations?.length && <div className="persona-prompt-brief"><strong>Buyer evaluation criteria</strong><p>{prompt.purchaseConsiderations.join(" · ")}</p></div>}
              <div className="persona-prompt-brief"><strong>Content opportunity</strong><p>{prompt.contentBrief}</p></div>
              {!!prompt.relevantPages?.length && <div className="persona-prompt-links">{prompt.relevantPages.map((page, index) => <a href={page.url} target="_blank" rel="noopener noreferrer" key={page.url}>Use page {index + 1}: {page.pageTitle || new URL(page.url).pathname}</a>)}</div>}
              {!!prompt.competitorComparison?.length && <div className="persona-prompt-brief"><strong>Competitor evidence</strong>{prompt.competitorComparison.map((item, index) => <p key={item.competitorName + index}><b>{item.competitorName}:</b> {item.buyerAdvantage} {item.sourceUrls.map(url => <a key={url} href={url} target="_blank" rel="noopener noreferrer"> Source</a>)}</p>)}</div>}
            </article>}
          </section>

          <section className="persona-audit-section">
            <div className="persona-audit-section-head"><div><h4>Where should the website improve?</h4><p>Priorities point to exact pages and explain how the issue may affect a buyer's decision.</p></div></div>
            <div className="persona-audit-lists">
              <div className="persona-audit-list"><h5>Page improvement priorities</h5>
                {pageImprovements.length ? <ul>{pageImprovements.map((item, index) => <li key={item.url + index}><a href={item.url} target="_blank" rel="noopener noreferrer">{item.pageTitle || item.url}</a>: {item.issue} <b>Suggested change:</b> {item.recommendedChange}</li>)}</ul> : <p style={{ margin: 0, color: "#6b7280", fontSize: 12 }}>No page-specific improvement could be supported confidently from the pages analysed.</p>}
              </div>
              <div className="persona-audit-list"><h5>What the website does not yet establish</h5>
                {(profile.unknowns || []).length ? <ul>{profile.unknowns.slice(0, 6).map((item, index) => <li key={index}>{item}</li>)}</ul> : <p style={{ margin: 0, color: "#6b7280", fontSize: 12 }}>No additional unknowns were identified in this first-pass review.</p>}
              </div>
            </div>
          </section>

          <section className="persona-audit-section">
            <div className="persona-audit-section-head"><div><h4>Competitors buyers may also consider</h4><p>Only competitors with source-backed evidence are shown. This is not a market-share ranking.</p></div></div>
            {profile.competitorLandscape?.length ? <div className="persona-audit-competitors">{profile.competitorLandscape.map((competitor, index) => <div className="persona-audit-competitor" key={competitor.competitorName + index}><strong>{competitor.competitorName}</strong><span style={{ display: "block", maxWidth: 360, marginTop: 4, color: "#667085", fontSize: 11, lineHeight: 1.45 }}>{competitor.buyerAdvantage}</span>{competitor.sourceUrls?.map(url => <a href={url} target="_blank" rel="noopener noreferrer" key={url}>View evidence ↗</a>)}</div>)}</div> : <p style={{ margin: 0, color: "#6b7280", fontSize: 12 }}>No competitor advantage met the evidence threshold in this analysis. We won't invent a comparison.</p>}
          </section>

          <div className="persona-audit-evidence-note">{audit.evidenceNote} The analysis is a research starting point, not verified customer interviews, conversion data or a guarantee of ranking or AI citations.</div>

          <div className="persona-audit-cta">
            <div><h4>Turn this preview into your buyer intelligence workspace.</h4><p>Register free to save your analysis, build out the full buyer decision map, generate more prompts and create publish-ready content from your own website evidence.</p></div>
            <button type="button" className="persona-demo-button" onClick={register}>I want to register <span aria-hidden="true" style={{ marginLeft: 8 }}>→</span></button>
          </div>
        </div>
      )}
    </section>
  );
}
