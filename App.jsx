import { useState } from "react";

// ── API ───────────────────────────────────────────────────────────
async function generateDescription(productName, category, keywords, tone) {
  const prompt = `You are an expert Shopify copywriter. Write a compelling product description for an online store.

Product: ${productName}
Category: ${category}
Keywords to include: ${keywords}
Tone: ${tone}

Write a product description with:
1. A punchy opening line (1 sentence, hooks the buyer)
2. 3-4 sentences describing benefits (not features)
3. A bullet list of 4 key features
4. A closing call-to-action sentence

Format as JSON:
{
  "headline": "string (punchy opening)",
  "body": "string (3-4 benefit sentences)",
  "bullets": ["feature 1", "feature 2", "feature 3", "feature 4"],
  "cta": "string (closing CTA)",
  "seo_title": "string (60 chars max, SEO optimized)",
  "meta_description": "string (155 chars max)"
}`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: "You are a professional ecommerce copywriter. Always respond with valid JSON only. No markdown, no explanation.",
      messages: [{ role: "user", content: prompt }]
    })
  });
  const d = await res.json();
  if (d.error) throw new Error(d.error.message);
  const txt = d.content?.[0]?.text || "{}";
  try { return JSON.parse(txt.replace(/```json|```/g, "").trim()); }
  catch { return { _raw: txt }; }
}

// ── Colors ────────────────────────────────────────────────────────
const C = {
  bg: "#fafaf8",
  surface: "#ffffff",
  dark: "#0f0f0d",
  accent: "#ff4d1c",
  accent2: "#1a1aff",
  muted: "#888880",
  border: "#e8e8e4",
  text: "#0f0f0d"
};

const serif = "'Playfair Display', Georgia, serif";
const sans = "'DM Sans', 'Helvetica Neue', sans-serif";
const mono = "'DM Mono', 'Courier New', monospace";

// ── Components ────────────────────────────────────────────────────
function Label({ children }) {
  return (
    <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 2, textTransform: "uppercase",
      color: C.muted, fontFamily: mono, marginBottom: 8 }}>
      {children}
    </div>
  );
}

function Input({ label, value, onChange, placeholder, type = "text" }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ marginBottom: 20 }}>
      <Label>{label}</Label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: "100%", padding: "12px 16px",
          border: `1.5px solid ${focused ? C.dark : C.border}`,
          borderRadius: 8, background: C.surface,
          fontSize: 14, fontFamily: sans, color: C.text,
          outline: "none", transition: "border-color .15s",
          boxSizing: "border-box"
        }}
      />
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <Label>{label}</Label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          width: "100%", padding: "12px 16px",
          border: `1.5px solid ${C.border}`, borderRadius: 8,
          background: C.surface, fontSize: 14,
          fontFamily: sans, color: C.text, outline: "none",
          appearance: "none", cursor: "pointer",
          boxSizing: "border-box"
        }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy}
      style={{ background: "none", border: `1px solid ${C.border}`, borderRadius: 6,
        padding: "4px 10px", fontSize: 11, fontFamily: mono, color: C.muted,
        cursor: "pointer", transition: "all .15s" }}>
      {copied ? "✓ Copied" : "Copy"}
    </button>
  );
}

function ResultBox({ label, content, color = C.dark }) {
  return (
    <div style={{ marginBottom: 16, padding: "16px 20px", background: C.bg,
      borderRadius: 10, border: `1px solid ${C.border}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <Label>{label}</Label>
        <CopyBtn text={typeof content === "string" ? content : content.join("\n")} />
      </div>
      {typeof content === "string" ? (
        <div style={{ fontSize: 14, lineHeight: 1.7, color, fontFamily: sans }}>{content}</div>
      ) : (
        <ul style={{ paddingLeft: 20, margin: 0 }}>
          {content.map((item, i) => (
            <li key={i} style={{ fontSize: 14, lineHeight: 1.8, color, fontFamily: sans }}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("app");
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("fashion");
  const [keywords, setKeywords] = useState("");
  const [tone, setTone] = useState("professional");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [count, setCount] = useState(0);

  const categories = [
    { value: "fashion", label: "Fashion & Apparel" },
    { value: "electronics", label: "Electronics & Tech" },
    { value: "home", label: "Home & Garden" },
    { value: "beauty", label: "Beauty & Skincare" },
    { value: "food", label: "Food & Beverage" },
    { value: "fitness", label: "Fitness & Sports" },
    { value: "jewelry", label: "Jewelry & Accessories" },
    { value: "toys", label: "Toys & Games" },
    { value: "other", label: "Other" },
  ];

  const tones = [
    { value: "professional", label: "Professional & Trustworthy" },
    { value: "playful", label: "Fun & Playful" },
    { value: "luxury", label: "Luxury & Premium" },
    { value: "urgent", label: "Urgent & Exciting" },
    { value: "minimal", label: "Clean & Minimal" },
  ];

  const generate = async () => {
    if (!productName.trim()) { setError("Enter a product name first"); return; }
    setLoading(true); setError(""); setResult(null);
    try {
      const r = await generateDescription(productName, category, keywords, tone);
      setResult(r);
      setCount(c => c + 1);
    } catch (e) {
      setError("Something went wrong. Try again.");
    } finally { setLoading(false); }
  };

  const fullText = result ? `${result.headline}\n\n${result.body}\n\n• ${result.bullets?.join("\n• ")}\n\n${result.cta}` : "";

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: sans, color: C.text }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Sans:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        .fade { animation: fadeUp .4s ease; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .spin { animation: spin .8s linear infinite; display: inline-block; }
      `}</style>

      {/* Nav */}
      <nav style={{ background: C.surface, borderBottom: `1px solid ${C.border}`,
        position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px",
          display: "flex", alignItems: "center", justifyContent: "space-between", height: 56 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 28, height: 28, background: C.dark, borderRadius: 6,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14 }}>✦</div>
            <span style={{ fontFamily: serif, fontSize: 18, fontWeight: 700 }}>Describer</span>
            <span style={{ fontSize: 10, padding: "2px 8px", background: C.accent + "18",
              color: C.accent, borderRadius: 4, fontFamily: mono, fontWeight: 600 }}>BETA</span>
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            {[["app", "Generator"], ["pricing", "Pricing"], ["about", "How it works"]].map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)}
                style={{ background: tab === id ? C.dark : "transparent",
                  color: tab === id ? "#fff" : C.muted,
                  border: "none", borderRadius: 7, padding: "6px 14px",
                  cursor: "pointer", fontSize: 13, fontWeight: 500, fontFamily: sans }}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Generator */}
      {tab === "app" && (
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px 80px" }}>

          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div style={{ display: "inline-block", background: C.accent + "12",
              border: `1px solid ${C.accent}30`, borderRadius: 20, padding: "4px 14px",
              fontSize: 11, fontFamily: mono, color: C.accent, marginBottom: 16 }}>
              {count > 0 ? `${count} description${count > 1 ? "s" : ""} generated` : "AI-Powered Copywriting"}
            </div>
            <h1 style={{ fontFamily: serif, fontSize: 42, fontWeight: 900,
              lineHeight: 1.1, marginBottom: 12 }}>
              Product descriptions<br />
              <span style={{ color: C.accent }}>that actually sell.</span>
            </h1>
            <p style={{ color: C.muted, fontSize: 16, maxWidth: 480, margin: "0 auto" }}>
              Paste your product info. Get a conversion-optimized description in seconds.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>

            {/* Left — Input */}
            <div style={{ background: C.surface, borderRadius: 16,
              border: `1px solid ${C.border}`, padding: 28 }}>
              <div style={{ fontFamily: serif, fontSize: 18, fontWeight: 700,
                marginBottom: 24 }}>Your product</div>

              <Input label="Product Name *" value={productName}
                onChange={setProductName} placeholder="e.g. Leather Weekend Bag" />
              <Select label="Category" value={category}
                onChange={setCategory} options={categories} />
              <Input label="Keywords (optional)" value={keywords}
                onChange={setKeywords} placeholder="e.g. handmade, sustainable, gift" />
              <Select label="Tone" value={tone} onChange={setTone} options={tones} />

              {error && (
                <div style={{ color: C.accent, fontSize: 13, fontFamily: mono,
                  marginBottom: 16 }}>⚠ {error}</div>
              )}

              <button onClick={generate} disabled={loading}
                style={{ width: "100%", background: loading ? C.muted : C.dark,
                  color: "#fff", border: "none", borderRadius: 10,
                  padding: "14px", fontSize: 15, fontWeight: 600,
                  cursor: loading ? "not-allowed" : "pointer",
                  fontFamily: sans, transition: "all .15s",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {loading ? <><span className="spin">⟳</span> Generating...</> : "✦ Generate Description"}
              </button>

              <div style={{ marginTop: 16, fontSize: 11, color: C.muted,
                textAlign: "center", fontFamily: mono }}>
                Free while in beta · No signup required
              </div>
            </div>

            {/* Right — Output */}
            <div>
              {!result && !loading && (
                <div style={{ height: "100%", display: "flex", alignItems: "center",
                  justifyContent: "center", flexDirection: "column", gap: 12,
                  color: C.muted, background: C.surface, borderRadius: 16,
                  border: `1.5px dashed ${C.border}`, minHeight: 400 }}>
                  <div style={{ fontSize: 32 }}>✦</div>
                  <div style={{ fontFamily: mono, fontSize: 12, textAlign: "center" }}>
                    Your description<br />will appear here
                  </div>
                </div>
              )}

              {loading && (
                <div style={{ height: "100%", display: "flex", alignItems: "center",
                  justifyContent: "center", flexDirection: "column", gap: 16,
                  background: C.surface, borderRadius: 16, border: `1px solid ${C.border}`,
                  minHeight: 400 }}>
                  <div className="spin" style={{ fontSize: 28 }}>⟳</div>
                  <div style={{ fontFamily: mono, fontSize: 12, color: C.muted }}>
                    Writing your description...
                  </div>
                </div>
              )}

              {result && !result._raw && (
                <div className="fade">
                  <div style={{ display: "flex", justifyContent: "space-between",
                    alignItems: "center", marginBottom: 16 }}>
                    <div style={{ fontFamily: serif, fontSize: 18, fontWeight: 700 }}>
                      Result
                    </div>
                    <CopyBtn text={fullText} />
                  </div>

                  <ResultBox label="Opening Headline" content={result.headline}
                    color={C.accent} />
                  <ResultBox label="Product Description" content={result.body} />
                  <ResultBox label="Key Features" content={result.bullets || []} />
                  <ResultBox label="Call to Action" content={result.cta} />

                  <div style={{ background: C.dark, borderRadius: 10,
                    padding: "16px 20px", marginTop: 8 }}>
                    <Label><span style={{ color: "#888" }}>SEO Title</span></Label>
                    <div style={{ fontSize: 13, color: "#fff", fontFamily: mono,
                      marginBottom: 12 }}>{result.seo_title}</div>
                    <Label><span style={{ color: "#888" }}>Meta Description</span></Label>
                    <div style={{ fontSize: 12, color: "#aaa", fontFamily: mono,
                      lineHeight: 1.5 }}>{result.meta_description}</div>
                  </div>

                  <button onClick={generate}
                    style={{ width: "100%", marginTop: 12, background: "transparent",
                      border: `1.5px solid ${C.border}`, borderRadius: 10,
                      padding: "11px", fontSize: 13, color: C.muted,
                      cursor: "pointer", fontFamily: sans }}>
                    ↺ Regenerate
                  </button>
                </div>
              )}

              {result?._raw && (
                <div style={{ background: C.surface, borderRadius: 16,
                  border: `1px solid ${C.border}`, padding: 24 }}>
                  <pre style={{ fontSize: 12, color: C.muted, whiteSpace: "pre-wrap",
                    fontFamily: mono }}>{result._raw}</pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Pricing */}
      {tab === "pricing" && (
        <div style={{ maxWidth: 800, margin: "0 auto", padding: "60px 24px" }}>
          <h2 style={{ fontFamily: serif, fontSize: 36, fontWeight: 900,
            textAlign: "center", marginBottom: 8 }}>Simple pricing</h2>
          <p style={{ color: C.muted, textAlign: "center", marginBottom: 48 }}>
            Start free. Scale when you're ready.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
            {[
              { name: "Free", price: "$0", desc: "Forever", features: ["10 descriptions/month", "All categories", "Copy to clipboard"], cta: "Start Free", highlight: false },
              { name: "Pro", price: "$19", desc: "/month", features: ["Unlimited descriptions", "Bulk generation (CSV)", "SEO optimization", "Priority support"], cta: "Start Free Trial", highlight: true },
              { name: "Agency", price: "$49", desc: "/month", features: ["Everything in Pro", "5 team members", "API access", "Custom tone presets"], cta: "Contact Us", highlight: false },
            ].map(plan => (
              <div key={plan.name} style={{ background: plan.highlight ? C.dark : C.surface,
                borderRadius: 16, padding: 28,
                border: `1.5px solid ${plan.highlight ? C.dark : C.border}` }}>
                <div style={{ fontFamily: serif, fontSize: 20, fontWeight: 700,
                  color: plan.highlight ? "#fff" : C.text, marginBottom: 4 }}>{plan.name}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 4 }}>
                  <span style={{ fontSize: 32, fontWeight: 800,
                    color: plan.highlight ? "#fff" : C.text }}>{plan.price}</span>
                  <span style={{ fontSize: 13, color: plan.highlight ? "#aaa" : C.muted }}>{plan.desc}</span>
                </div>
                <div style={{ height: 1, background: plan.highlight ? "#333" : C.border, margin: "16px 0" }} />
                {plan.features.map(f => (
                  <div key={f} style={{ fontSize: 13, color: plan.highlight ? "#ccc" : C.muted,
                    marginBottom: 8, display: "flex", gap: 8 }}>
                    <span style={{ color: plan.highlight ? "#4ade80" : C.accent }}>✓</span>{f}
                  </div>
                ))}
                <button style={{ width: "100%", marginTop: 20,
                  background: plan.highlight ? C.accent : C.dark,
                  color: "#fff", border: "none", borderRadius: 8,
                  padding: "11px", fontSize: 13, fontWeight: 600,
                  cursor: "pointer", fontFamily: sans }}>
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* How it works */}
      {tab === "about" && (
        <div style={{ maxWidth: 700, margin: "0 auto", padding: "60px 24px" }}>
          <h2 style={{ fontFamily: serif, fontSize: 36, fontWeight: 900, marginBottom: 8 }}>
            How it works
          </h2>
          <p style={{ color: C.muted, marginBottom: 48, fontSize: 15 }}>
            From product name to ready-to-publish copy in under 10 seconds.
          </p>
          {[
            ["01", "Enter your product", "Product name, category, and any keywords you want to include. No writing skills needed."],
            ["02", "Choose your tone", "Professional, playful, luxury, urgent — match your brand voice perfectly."],
            ["03", "Get your description", "AI writes a headline, benefits, feature bullets, CTA, and SEO metadata — all at once."],
            ["04", "Copy to Shopify", "One click to copy. Paste directly into your Shopify product editor. Done."],
          ].map(([num, title, desc]) => (
            <div key={num} style={{ display: "flex", gap: 20, marginBottom: 36 }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: C.dark,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontFamily: mono, color: "#fff", flexShrink: 0, fontWeight: 700 }}>
                {num}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 6 }}>{title}</div>
                <div style={{ color: C.muted, fontSize: 14, lineHeight: 1.6 }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div style={{ borderTop: `1px solid ${C.border}`, padding: "20px 24px",
        textAlign: "center", color: C.muted, fontSize: 11, fontFamily: mono }}>
        Describer © 2026 · AI-powered product copy for Shopify stores
      </div>
    </div>
  );
}
