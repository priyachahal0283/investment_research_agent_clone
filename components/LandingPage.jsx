import { useEffect, useRef, useState } from "react";
import "./LandingPage.css";

/* ---------------------------------------------------------------------------
 * Real pipeline data, copied from backend/src/agent/graph.js and the
 * individual node files under backend/src/agent/nodes/. Node order, the
 * "Gemini call #N" numbering, and the Tavily query strings are taken
 * directly from that code — this file should never invent a node or a call
 * that isn't actually in graph.js.
 * ------------------------------------------------------------------------- */
const PIPELINE = [
  {
    n: 1,
    title: "Identify",
    kind: "gemini",
    accent: "#D4A72C",
    callLabel: "Gemini call #1",
    query: "\u201c{company} company overview stock exchange listing sector\u201d",
    does: "Gemini reads the Tavily search results and fills a structured schema: ticker, sector, and a short factual summary.",
    sourceLabel: "Company overview & exchange listing data",
  },
  {
    n: 2,
    title: "Financials",
    kind: "gemini",
    accent: "#D4A72C",
    callLabel: "Gemini call #2",
    query: "\u201c{company} annual revenue net income profit margin last 4 years\u201d",
    does: "Gemini estimates 4 years of revenue / net income / margin and the last 4 quarters of EPS estimate vs. actual.",
    sourceLabel: "Financial statement analysis",
  },
  {
    n: 3,
    title: "Sentiment",
    kind: "gemini",
    accent: "#D4A72C",
    callLabel: "Gemini call #3",
    query: "\u201c{company} news recent analyst opinion investor discussion\u201d",
    does: "Gemini writes an 8-week sentiment trend and 4 representative retail-investor-style snippets \u2014 synthesized by the model, not scraped from Reddit.",
    sourceLabel: "News & social sentiment scan",
  },
  {
    n: 4,
    title: "Competitive",
    kind: "rules",
    accent: "#22C55E",
    callLabel: "Deterministic \u00b7 0 Gemini calls",
    query: "\u201c{company} competitors peers {sector} market share comparison\u201d",
    does: "Plain JavaScript math on state gathered so far: 6 factor scores computed from revenue growth, average margin, and earnings-beat count.",
    sourceLabel: "Peer & competitive benchmarking",
  },
  {
    n: 5,
    title: "Risk",
    kind: "rules",
    accent: "#22C55E",
    callLabel: "Deterministic \u00b7 0 Gemini calls",
    query: null,
    does: "No search, no LLM call. Fixed thresholds on the average factor score classify risk as Low / Moderate / Elevated / High.",
    sourceLabel: null,
  },
  {
    n: 6,
    title: "Valuation",
    kind: "rules",
    accent: "#22C55E",
    callLabel: "Deterministic \u00b7 0 Gemini calls",
    query: "\u201c{company} stock price P/E ratio valuation multiple current\u201d",
    does: "Tavily is called for context sources only \u2014 the 30-session price line is a hash-seeded synthetic curve, not a market-data fetch.",
    sourceLabel: "Valuation multiples & price context",
  },
  {
    n: 7,
    title: "Decision",
    kind: "gemini",
    accent: "#D4A72C",
    callLabel: "Gemini call #4",
    query: null,
    does: "Gemini takes the full accumulated state and returns INVEST / PASS / WATCH, a 0\u2013100 confidence score, a one-liner, and 3\u20138 pro/con points.",
    sourceLabel: null,
  },
];

const SAMPLE_SOURCES = [
  "Company overview & exchange listing data",
  "Financial statement analysis",
  "News & social sentiment scan",
  "Peer & competitive benchmarking",
  "Valuation multiples & price context",
];

const FACTORS = [
  { label: "Growth", value: 72 },
  { label: "Profitability", value: 68 },
  { label: "Balance Sheet", value: 64 },
  { label: "Moat", value: 70 },
  { label: "Sentiment", value: 55 },
  { label: "Valuation", value: 48 },
];

const COMPANIES = [
  { name: "Tata Consultancy Services", ticker: "TCS", sector: "IT SERVICES", accent: "#22C55E" },
  { name: "HDFC Bank", ticker: "HDFCBANK", sector: "BANKING", accent: "#D4A72C" },
  { name: "Reliance Industries", ticker: "RELIANCE", sector: "ENERGY", accent: "#22C55E" },
  { name: "Zomato", ticker: "ZOMATO", sector: "E-COMMERCE", accent: "#D4A72C" },
  { name: "Tata Motors", ticker: "TATAMOTORS", sector: "AUTO", accent: "#EF4444" },
  { name: "Infosys", ticker: "INFY", sector: "IT SERVICES", accent: "#22C55E" },
];

const FEATURES = [
  {
    title: "Every step streams live",
    copy: "The SSE endpoint emits one event per completed node, so progress on screen reflects the real graph, not a fake timer.",
  },
  {
    title: "Risk is rule-based, on purpose",
    copy: "Risk level comes from fixed thresholds, not an LLM guess \u2014 the same inputs always produce the same risk label.",
  },
  {
    title: "Structured output, not free text",
    copy: "All 4 Gemini calls are bound to a Zod schema via withStructuredOutput, so the model can't return something the UI can't render.",
  },
  {
    title: "Labeled, not laundered",
    copy: "Synthetic data (sentiment snippets, price series) is disclosed as synthetic here, not presented as if it were live.",
  },
];

const EGG_SEQUENCE = [
  "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
  "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight",
  "b", "a",
];

/* ---------------------------------------------------------------------------
 * Reveal: wraps a section, watches when it enters the viewport with
 * IntersectionObserver, and toggles a CSS class. All animation timing lives
 * in the .reveal / .reveal.is-visible rules in LandingPage.css — this
 * component's only job is the visibility detection.
 * ------------------------------------------------------------------------- */
function Reveal({ children, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect(); // reveal once, then stop watching
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${visible ? "is-visible" : ""} ${className}`}>
      {children}
    </div>
  );
}

export default function LandingPage({ onLaunch }) {
  const [activeNode, setActiveNode] = useState(1);
  const [autoPlay, setAutoPlay] = useState(true);
  const [eggOpen, setEggOpen] = useState(false);
  const eggProgress = useRef(0);
  const tiltRef = useRef(null);

  const active = PIPELINE.find((p) => p.n === activeNode);

  /* Pipeline animation: auto-advance the highlighted node every 2.6s.
   * Stops permanently once the visitor clicks a node themselves, so it
   * never fights with what they're looking at. */
  useEffect(() => {
    if (!autoPlay) return;
    const id = setInterval(() => {
      setActiveNode((current) => (current % PIPELINE.length) + 1);
    }, 2600);
    return () => clearInterval(id);
  }, [autoPlay]);

  function selectNode(n) {
    setAutoPlay(false);
    setActiveNode(n);
  }

  /* Cursor spotlight: writes the pointer position straight onto CSS custom
   * properties on the background layer via a ref, instead of React state.
   * Using state here would re-render the whole tree on every mousemove;
   * writing directly to style avoids that and is the simplest thing that
   * still updates smoothly, since the browser only repaints the gradient. */
  const bgLayerRef = useRef(null);
  useEffect(() => {
    function onMouseMove(e) {
      const el = bgLayerRef.current;
      if (!el) return;
      const xPct = (e.clientX / window.innerWidth) * 100;
      const yPct = (e.clientY / window.innerHeight) * 100;
      el.style.setProperty("--spot-x", `${xPct}%`);
      el.style.setProperty("--spot-y", `${yPct}%`);
    }
    window.addEventListener("mousemove", onMouseMove);
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, []);

  /* Single 3D hover interaction, on the sample dashboard card only. Maps
   * the pointer's position inside the card (0 to 1 on each axis) to a
   * small rotation, written directly to the element via CSS variables. */
  function handleTiltMove(e) {
    const el = tiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--tilt-x", `${py * -6}deg`);
    el.style.setProperty("--tilt-y", `${px * 8}deg`);
  }
  function handleTiltLeave() {
    const el = tiltRef.current;
    if (!el) return;
    el.style.setProperty("--tilt-x", "0deg");
    el.style.setProperty("--tilt-y", "0deg");
  }

  /* Easter egg: classic Konami-style key sequence, matched one keydown at
   * a time against EGG_SEQUENCE. */
  useEffect(() => {
    function onKeyDown(e) {
      const expected = EGG_SEQUENCE[eggProgress.current];
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === expected) {
        eggProgress.current += 1;
        if (eggProgress.current === EGG_SEQUENCE.length) {
          setEggOpen(true);
          eggProgress.current = 0;
        }
      } else {
        eggProgress.current = key === EGG_SEQUENCE[0] ? 1 : 0;
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="landing">
      {/* Background: aurora + grid + cursor spotlight + grain, all pinned
          to inset:0 so none of it can ever be wider than the viewport. */}
      <div className="bg-layer" ref={bgLayerRef}>
        <div className="bg-aurora" />
        <div className="bg-grid" />
        <div className="bg-spotlight" />
        <div className="bg-grain" />
      </div>

      <nav className="nav">
        <div className="nav-logo">InvestIQ</div>
        <div className="nav-links">
          <a href="#pipeline">Pipeline</a>
          <a href="#services">Architecture</a>
          <a href="#sample">Sample Run</a>
          <a href="#coverage">Coverage</a>
        </div>
        <button className="btn" onClick={onLaunch}>Launch Agent</button>
      </nav>

      {/* HERO */}
      <div className="landing-inner hero">
        <Reveal>
          <span className="eyebrow card">
            7-node LangGraph pipeline &middot; 4 Gemini calls &middot; Tavily sourced
          </span>
        </Reveal>
        <Reveal>
          <h1>AI Investment Research Agent</h1>
        </Reveal>
        <Reveal>
          <p>
            Research a company using live web evidence, computed financial
            analysis, and a transparent AI reasoning pipeline. Watch all 7
            pipeline steps run in order and get an explainable Invest / Pass
            / Watch call.
          </p>
        </Reveal>
        <Reveal>
          <button className="btn btn-lg" onClick={onLaunch}>Launch the Agent</button>
          <div className="hero-note">no login required &middot; runs the real backend</div>
        </Reveal>
      </div>

      {/* PIPELINE */}
      <div className="landing-inner section" id="pipeline">
        <Reveal>
          <div className="section-head">
            <div className="section-eyebrow">THE ACTUAL PIPELINE</div>
            <h2>7 nodes. 4 call Gemini. 3 don&apos;t.</h2>
            <p>Click a node — this is the exact order and logic from graph.js.</p>
          </div>
        </Reveal>

        <Reveal>
          <div className="pipeline-grid">
            {PIPELINE.map((node) => (
              <button
                key={node.n}
                className={`card card-hover pipeline-node ${activeNode === node.n ? "is-active" : ""}`}
                style={{ "--node-accent": node.accent }}
                onClick={() => selectNode(node.n)}
              >
                <div className="pipeline-node-top">
                  <span className="pipeline-node-index">{node.n}</span>
                  <span className="pipeline-node-tag">{node.kind === "gemini" ? "Gemini" : "Rules"}</span>
                </div>
                <div className="pipeline-node-title">{node.title}</div>
                <div className="pipeline-node-call">{node.callLabel}</div>
              </button>
            ))}
          </div>
          <div className="pipeline-progress-track">
            <div
              className="pipeline-progress-fill"
              style={{ width: `${(activeNode / PIPELINE.length) * 100}%` }}
            />
          </div>
        </Reveal>

        {active && (
          <div className="card node-detail" style={{ "--node-accent": active.accent }}>
            <div className="node-detail-title-row">
              <span className="node-detail-title">{active.n}. {active.title}Node</span>
              <span className="pipeline-node-tag" style={{ "--node-accent": active.accent }}>
                {active.callLabel}
              </span>
            </div>
            <p>{active.does}</p>
            {active.query && (
              <div className="node-detail-query">
                <strong style={{ color: "var(--accent-cyan)" }}>Tavily query — </strong>
                {active.query}
              </div>
            )}
            {active.sourceLabel && (
              <div className="node-detail-source">
                Cited to dashboard as: &ldquo;{active.sourceLabel}&rdquo;
              </div>
            )}
          </div>
        )}
      </div>

      {/* ARCHITECTURE */}
      <div className="landing-inner section" id="services">
        <Reveal>
          <div className="section-head">
            <div className="section-eyebrow">WHAT&apos;S ACTUALLY WIRED UP</div>
            <h2>Two real external services. That&apos;s it.</h2>
          </div>
        </Reveal>

        <Reveal>
          <div className="grid-1 grid-sm-3" style={{ display: "grid", gap: 16 }}>
            <div className="card pad-card">
              <div className="feature-title" style={{ marginTop: 0 }}>Tavily Search API</div>
              <div className="node-detail-source" style={{ color: "var(--accent-violet)" }}>
                The agent&apos;s only live, real-world data source
              </div>
              <p className="feature-copy">
                Called from 5 of the 7 nodes. Every fact the agent reasons
                over starts as a Tavily search result.
              </p>
            </div>
            <div className="card pad-card">
              <div className="feature-title" style={{ marginTop: 0 }}>Google Gemini API</div>
              <div className="node-detail-source" style={{ color: "var(--accent-violet)" }}>
                gemini-2.0-flash, via LangChain structured output
              </div>
              <p className="feature-copy">
                4 calls per run, each bound to a Zod schema. Swappable to
                OpenAI gpt-4o-mini through an LLM_PROVIDER env var.
              </p>
            </div>
            <div className="card pad-card">
              <div className="feature-title" style={{ marginTop: 0 }}>LangGraph.js</div>
              <div className="node-detail-source" style={{ color: "var(--accent-violet)" }}>
                Orchestrates the 7-node StateGraph
              </div>
              <p className="feature-copy">
                One shared AgentState threads through all 7 nodes, START to
                END, no branching.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="card pad-card" style={{ marginTop: 16 }}>
            <div className="section-eyebrow" style={{ color: "var(--accent-red)" }}>
              NOT IN THIS BUILD
            </div>
            <p className="feature-copy" style={{ marginTop: 10 }}>
              No live market-data feed — the price chart is a deterministic
              synthetic series. No Reddit API — sentiment snippets are
              Gemini-generated. No database — each run is stateless.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <div style={{ marginTop: 30 }}>
            <div className="section-eyebrow" style={{ textAlign: "center", display: "block" }}>
              REQUEST FLOW
            </div>
            <div className="flow-list" style={{ marginTop: 14 }}>
              <span className="card flow-pill">React + Vite</span>
              <span className="card flow-pill">POST /api/research</span>
              <span className="card flow-pill">Express route</span>
              <span className="card flow-pill">researchAgent.invoke()</span>
              <span className="card flow-pill">toAgentResult() JSON</span>
            </div>
          </div>
        </Reveal>
      </div>

      {/* SAMPLE RUN */}
      <div className="landing-inner section" id="sample">
        <Reveal>
          <div className="section-head">
            <div className="section-eyebrow">SAMPLE RUN</div>
            <h2>The shape of a finished report</h2>
            <p>Illustrative only — figures below are placeholders showing the output structure, not a captured live result.</p>
          </div>
        </Reveal>

        <Reveal>
          <div className="tilt-wrap">
            <div
              ref={tiltRef}
              className="tilt-card"
              onMouseMove={handleTiltMove}
              onMouseLeave={handleTiltLeave}
            >
              <div className="card sample-card">
                <div className="sample-top">
                  <span className="sample-tag">Sample run &middot; illustrative</span>
                  <span className="sample-badge">WATCH &middot; 61%</span>
                </div>
                <div className="sample-company">
                  Tata Consultancy Services <span className="sample-ticker">&mdash; TCS</span>
                </div>
                <p className="sample-oneliner">
                  Placeholder one-liner: this is where the Decision node&apos;s
                  single-sentence verdict summary renders.
                </p>

                <div className="factor-grid">
                  {FACTORS.map((f) => (
                    <div key={f.label} className="card factor-cell">
                      <div className="factor-label">{f.label}</div>
                      <div className="factor-value">{f.value}</div>
                      <div className="factor-bar-track">
                        <div className="factor-bar-fill" style={{ width: `${f.value}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="source-chips">
                  {SAMPLE_SOURCES.map((s) => (
                    <span key={s} className="card source-chip">{s}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* WHY IT'S BUILT THIS WAY */}
      <div className="landing-inner section">
        <Reveal>
          <div className="section-head">
            <div className="section-eyebrow">WHY IT&apos;S BUILT THIS WAY</div>
            <h2>Explainable over impressive</h2>
          </div>
        </Reveal>
        <Reveal>
          <div className="grid-2 grid-lg-4" style={{ display: "grid", gap: 16 }}>
            {FEATURES.map((f) => (
              <div key={f.title} className="card card-hover feature-card">
                <div className="feature-title">{f.title}</div>
                <div className="feature-copy">{f.copy}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      {/* COVERAGE */}
      <div className="landing-inner section" id="coverage">
        <Reveal>
          <div className="section-head">
            <div className="section-eyebrow">EXAMPLE INPUTS</div>
            <h2>Companies you could type in</h2>
            <p>The agent works on any company name Tavily can find — these are just starting points.</p>
          </div>
        </Reveal>
        <Reveal>
          <div className="coverage-grid">
            {COMPANIES.map((c) => (
              <div
                key={c.ticker}
                className="card coverage-card"
                style={{ "--card-accent": c.accent }}
              >
                <div className="coverage-name">{c.name}</div>
                <div className="coverage-meta">
                  <span className="coverage-ticker">{c.ticker}</span>
                  <span className="coverage-sector">{c.sector}</span>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      {/* CTA */}
      <div className="landing-inner section" style={{ paddingBottom: 60 }}>
        <Reveal>
          <div className="card cta-panel">
            <h2>Ready to run your first research call?</h2>
            <p>Real backend, real Tavily calls, real Gemini calls — no seeded demo data.</p>
            <button className="btn btn-lg" onClick={onLaunch}>Launch the Agent</button>
            <div className="footer-note">BUILT FOR THE ACDYON TECHNOLOGIES TAKE-HOME</div>
          </div>
        </Reveal>
      </div>

      {/* EASTER EGG */}
      <div
        className={`egg-overlay ${eggOpen ? "is-open" : ""}`}
        onClick={(e) => { if (e.target === e.currentTarget) setEggOpen(false); }}
      >
        <div className="card egg-box">
          <div className="node-detail-source" style={{ color: "var(--accent-cyan)" }}>
            &uarr; &uarr; &darr; &darr; &larr; &rarr; &larr; &rarr; B A
          </div>
          <h3>Node 8: Unlisted</h3>
          <p>
            There&apos;s no node 8 — but since you found this: this page has
            zero animation libraries. Every motion here is a CSS transition
            or a setInterval.
          </p>
          <button className="btn" onClick={() => setEggOpen(false)}>Back to the brief</button>
        </div>
      </div>
    </div>
  );
}
