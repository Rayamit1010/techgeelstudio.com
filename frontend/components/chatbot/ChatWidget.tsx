"use client";
import { useReducer, useEffect, useRef, useCallback, useState } from "react";
import { usePathname } from "next/navigation";
import { chatbot, leads, type ChatResponse } from "@/lib/api";

const WA_NUMBER = "919354223369";
const WA_PREFILL = encodeURIComponent(
  "Hi TechGeekStudio! 👋 I visited your website and I'm interested in your digital marketing / AI services. Can you help me?"
);
const WA_LINK = `https://wa.me/${WA_NUMBER}?text=${WA_PREFILL}`;
const STORAGE_KEY = "tgs_chat_v2";
const MAX_STORED = 40;
const REQUEST_TIMEOUT_MS = 15000;
const MAX_RETRIES = 2;

// ─── Safe localStorage (never throws) ────────────────────────────────────────
const safeLS = {
  get: (key: string): string | null => { try { return localStorage.getItem(key); } catch { return null; } },
  set: (key: string, v: string): void => { try { localStorage.setItem(key, v); } catch { /* full */ } },
  remove: (key: string): void => { try { localStorage.removeItem(key); } catch { /* ignore */ } },
  getJSON: <T,>(key: string, fallback: T): T => {
    try { const r = localStorage.getItem(key); return r ? (JSON.parse(r) as T) : fallback; } catch { return fallback; }
  },
  setJSON: (key: string, v: unknown): void => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* full */ } },
};

// ─── Retry with exponential backoff ──────────────────────────────────────────
async function withRetry<T,>(fn: () => Promise<T>, tries = MAX_RETRIES, delay = 800): Promise<T> {
  let err: Error = new Error("Unknown");
  for (let i = 0; i <= tries; i++) {
    try { return await fn(); } catch (e) {
      err = e instanceof Error ? e : new Error(String(e));
      if (i < tries) await new Promise(r => setTimeout(r, delay * 2 ** i));
    }
  }
  throw err;
}

// ─── Timeout race ─────────────────────────────────────────────────────────────
function withTimeout<T,>(p: Promise<T>, ms = REQUEST_TIMEOUT_MS): Promise<T> {
  return Promise.race([p, new Promise<never>((_, r) =>
    setTimeout(() => r(new Error("Request timed out — using smart mode")), ms))]);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const genId = (): string => `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
const genSession = (): string => `tgs_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

function formatTime(d: Date): string {
  try { return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }); } catch { return ""; }
}

function playBeep(): void {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = 880; osc.type = "sine";
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.start(); osc.stop(ctx.currentTime + 0.3);
    setTimeout(() => { try { ctx.close(); } catch { /* ok */ } }, 600);
  } catch { /* no audio */ }
}

// ─── Smart Fallback (comprehensive — all 14 services) ────────────────────────
function smartFallback(input: string): { reply: string; quickReplies: string[] } {
  const t = input.toLowerCase();

  if (/^(hi|hello|hey|hiya|good\s*(morning|afternoon|evening)|namaste|howdy)/i.test(t))
    return { reply: "Hey there! 👋 I'm **Alex** from TechGeekStudio — India's AI-powered digital marketing studio. We help brands grow through SEO, Google Ads, social media, web design, and custom AI solutions. What's on your mind today?", quickReplies: ["I need more website traffic 📈", "Help me get more leads 🎯", "I want to build something 🛠️", "Tell me about AI services 🤖"] };

  if (/(price|cost|pricing|how much|budget|package|plan|rate|fee|charges)/i.test(t))
    return { reply: "Our pricing is fully customised to your goals — SEO from ₹15K/month, Google Ads from ₹12K/month, web design from ₹25K, and AI automation from ₹50K/project. Want a tailored quote for your specific needs?", quickReplies: ["Get Custom Quote", "SEO Pricing", "Web Design Pricing", "AI Services Cost"] };

  if (/(seo|search engine|organic|rank|keyword|backlink|serp|traffic)/i.test(t))
    return { reply: "SEO is our foundation — we've generated 10M+ organic visits for clients across India and globally 🚀 Results typically appear in 3–4 months with significant ranking jumps by month 6. We use AI-powered in-house tools, not generic software. Want a free SEO audit?", quickReplies: ["Free SEO Audit", "See Our Results", "How Long?", "Get SEO Quote"] };

  if (/(ppc|google ads|paid ads|adwords|facebook ads|meta ads|instagram ads)/i.test(t))
    return { reply: "We manage ₹10Cr+ in annual ad spend with an average 4.2× ROAS for clients 📈 — Google Search, Shopping, YouTube, Meta (FB + Instagram), and LinkedIn. No wasted spend. Want us to audit your current campaigns?", quickReplies: ["Free Ads Audit", "PPC Pricing", "See ROAS Proof", "Book Strategy Call"] };

  if (/(social media|instagram|facebook|linkedin|twitter|content calendar|posting)/i.test(t))
    return { reply: "Our social media management averages 5× engagement growth in 90 days — strategy, content creation, scheduling, paid social, and community management all in one. Which platforms matter most to you?", quickReplies: ["Instagram Marketing", "LinkedIn B2B", "Full Social Package", "Social Media Quote"] };

  if (/(web design|website|landing page|redesign|wordpress|react|nextjs)/i.test(t))
    return { reply: "We build high-converting websites on Next.js, React, and WordPress — delivered in 2–4 weeks with 3 months post-launch support. From ₹25K for landing pages, ₹60K+ for full corporate sites. What kind of site are you thinking?", quickReplies: ["Landing Page", "Corporate Site", "E-commerce", "Web Design Quote"] };

  if (/(shopify|ecommerce|e-commerce|online store|product)/i.test(t))
    return { reply: "Shopify is our go-to for e-commerce — custom themes, payments, logistics, and conversion optimisation. From ₹35K. We make your store look great AND sell. What products are you selling?", quickReplies: ["Shopify Setup", "Theme Customisation", "Conversion Optimisation", "Get Quote"] };

  if (/(ai agent|ai automation|automate|automation|workflow|n8n|chatbot|bot)/i.test(t))
    return { reply: "Our AI agents are built on Claude, GPT-4, and Gemini — they handle sales, support, and ops 24/7. Most go live in 3–5 weeks, saving clients 40+ hours/month. From ₹50K/project. What process would you like to automate?", quickReplies: ["AI Sales Agent", "Support Bot", "Workflow Automation", "AI Quote"] };

  if (/(ai marketing|ai content|ai seo|artificial intelligence marketing)/i.test(t))
    return { reply: "AI Marketing is our edge — we use AI for content creation, keyword research, ad copy generation, and predictive analytics. Your campaigns run smarter and faster than competitors. From ₹25K/month.", quickReplies: ["AI SEO", "AI Ad Copy", "AI Content", "Get Quote"] };

  if (/(graphic|design|logo|brand|branding|identity|packaging|creative)/i.test(t))
    return { reply: "Our design team handles logo, brand identity, social templates, pitch decks, and packaging — all with a strong digital-first approach. From ₹8K/month retainer or project-based. What are you creating?", quickReplies: ["Logo Design", "Brand Identity", "Social Templates", "Design Quote"] };

  if (/(crm|app|mobile app|flutter|react native|software|portal|custom dev)/i.test(t))
    return { reply: "We build custom CRMs (from ₹60K), mobile apps on React Native/Flutter (from ₹1.5L), and web portals — all with WhatsApp, email, and payment integrations built in. What are you looking to build?", quickReplies: ["Custom CRM", "Mobile App", "Web Portal", "Software Quote"] };

  if (/(cms|wordpress|webflow|content management)/i.test(t))
    return { reply: "We implement WordPress, Webflow, and custom CMS solutions — giving your team full control over content updates without any tech knowledge. From ₹20K. What's your current setup?", quickReplies: ["WordPress Site", "Webflow Build", "CMS Migration", "CMS Quote"] };

  if (/(ui ux|ui\/ux|user experience|user interface|design system|figma|prototype)/i.test(t))
    return { reply: "Our UI/UX team works in Figma — user research, wireframes, prototypes, and full design systems. We also audit existing products for UX issues. From ₹30K. What are you building?", quickReplies: ["UI/UX Audit", "New Product Design", "Design System", "UX Quote"] };

  if (/(contact|talk|human|speak|call|meet|demo|reach|whatsapp)/i.test(t))
    return { reply: "You can reach us at **hello@techgeekstudio.com** or WhatsApp directly at **+91 93542 23369**. Our team is online 10am–7pm IST, Mon–Sat and typically responds within 30 minutes. Want me to collect your details for a callback?", quickReplies: ["WhatsApp Now", "Request Callback", "Email the Team", "Book a Demo"] };

  if (/(case study|portfolio|result|proof|client|work|examples)/i.test(t))
    return { reply: "Real results: 340% organic traffic for a healthcare brand, 4.8× ROAS for D2C, 120% lead growth for real estate 📊 — all verified. Check the full portfolio at techgeekstudio.in/portfolio", quickReplies: ["View Portfolio", "SEO Results", "Case Studies", "Book a Call"] };

  if (/(free|audit|trial|demo|check|review|analyse)/i.test(t))
    return { reply: "Absolutely! We offer a **free SEO audit**, **Google Ads audit**, or **website performance review** — just share your URL and we send a detailed report within 24 hours. No strings attached. What's your website?", quickReplies: ["Free SEO Audit", "Free Ads Audit", "Website Review", "Get Started"] };

  if (/(whatsapp|wa\.me|message)/i.test(t))
    return { reply: "WhatsApp us directly at **+91 93542 23369** 💬 Our team responds within 30 minutes during business hours (10am–7pm IST).", quickReplies: ["Open WhatsApp", "Leave My Number", "Email Instead"] };

  return {
    reply: "That's a great question! I'd love to help with your digital marketing or AI needs — SEO, Google Ads, social media, web design, or custom AI automation. What's your biggest business challenge right now?",
    quickReplies: ["Grow My Traffic", "Get More Leads", "Build Something Custom", "See Pricing"],
  };
}

// ─── Types ────────────────────────────────────────────────────────────────────
interface Message {
  id: string;
  role: "user" | "bot" | "system";
  content: string;
  time: Date;
  quickReplies?: string[];
  isError?: boolean;
  retryText?: string;
}

interface LeadData { name: string; email: string; phone: string; company: string; services: string; budget: string; }
const EMPTY_LEAD: LeadData = { name: "", email: "", phone: "", company: "", services: "", budget: "" };

interface State {
  messages: Message[];
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  online: boolean;
  leadStep: number;
  leadData: LeadData;
  sessionId: string;
  unread: number;
  soundOn: boolean;
  proactiveFired: boolean;
}

type Action =
  | { type: "ADD"; msg: Message }
  | { type: "REPLACE_LAST_BOT"; msg: Message }
  | { type: "OPEN"; v: boolean }
  | { type: "LOADING"; v: boolean }
  | { type: "ERROR"; v: string | null }
  | { type: "ONLINE"; v: boolean }
  | { type: "LEAD_STEP"; v: number }
  | { type: "LEAD_DATA"; key: keyof LeadData; val: string }
  | { type: "UNREAD"; v: number }
  | { type: "SOUND" }
  | { type: "PROACTIVE" }
  | { type: "RESET"; sessionId: string }
  | { type: "LOAD"; msgs: Message[] };

function mkMsg(role: Message["role"], content: string, extra: Partial<Message> = {}): Message {
  return { id: genId(), role, content, time: new Date(), ...extra };
}

const WELCOME: Message = mkMsg("bot",
  "Hey there! 👋 I'm **Alex** from TechGeekStudio — your AI growth consultant. Whether it's SEO, Google Ads, web design, or cutting-edge AI automation, I'm here to help. What's on your mind?",
  { quickReplies: ["I need more website traffic 📈", "Help me get more leads 🎯", "I want to build something 🛠️", "Tell me about AI services 🤖"] }
);

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "ADD":           return { ...s, messages: [...s.messages, a.msg] };
    case "REPLACE_LAST_BOT": {
      const msgs = [...s.messages];
      const idx = [...msgs].reverse().findIndex(m => m.role === "bot");
      if (idx >= 0) msgs[msgs.length - 1 - idx] = a.msg; else msgs.push(a.msg);
      return { ...s, messages: msgs };
    }
    case "OPEN":      return { ...s, isOpen: a.v, unread: a.v ? 0 : s.unread };
    case "LOADING":   return { ...s, isLoading: a.v };
    case "ERROR":     return { ...s, error: a.v };
    case "ONLINE":    return { ...s, online: a.v };
    case "LEAD_STEP": return { ...s, leadStep: a.v };
    case "LEAD_DATA": return { ...s, leadData: { ...s.leadData, [a.key]: a.val } };
    case "UNREAD":    return { ...s, unread: a.v };
    case "SOUND":     return { ...s, soundOn: !s.soundOn };
    case "PROACTIVE": return { ...s, proactiveFired: true };
    case "RESET":     return { ...s, messages: [WELCOME], leadStep: 0, leadData: EMPTY_LEAD, sessionId: a.sessionId, error: null, unread: 0 };
    case "LOAD":      return { ...s, messages: a.msgs };
    default:          return s;
  }
}

// ─── Lead questions ──────────────────────────────────────────────────────────
const LEAD_QS: Record<number, string> = {
  1: "Great! What's your name? 😊",
  2: "Nice to meet you, {name}! What's your phone number so we can call you?",
  3: "Got it. And your email address?",
  4: "Which company or brand do you represent?",
  5: "What services are you most interested in? (e.g., SEO, Google Ads, Web Design, AI Automation)",
  6: "Last one — what's your approximate monthly marketing budget? (e.g., ₹15K–₹30K, ₹30K–₹1L, ₹1L+)",
};

function leadQ(step: number, name: string): string {
  return (LEAD_QS[step] || "").replace("{name}", name || "there");
}

function buildHistory(msgs: Message[]): { role: "user" | "assistant"; content: string }[] {
  return msgs.filter(m => m.role === "user" || m.role === "bot")
    .slice(-12)
    .map(m => ({ role: (m.role === "bot" ? "assistant" : "user") as "user" | "assistant", content: m.content }));
}

function isLeadTrigger(t: string): boolean {
  return /(quote|pricing|get started|book|call|start|interested|help me|hire|audit|proposal|work with|sign up|contact)/i.test(t);
}

function fmtContent(s: string): string {
  try { return s.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>"); } catch { return s; }
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function ChatWidget() {
  const pathname = usePathname();
  const abortCtrl = useRef<AbortController | null>(null);

  const [state, dispatch] = useReducer(reducer, {
    messages: [WELCOME],
    isOpen: false,
    isLoading: false,
    error: null,
    online: true,
    leadStep: 0,
    leadData: EMPTY_LEAD,
    sessionId: safeLS.get("tgs_session") || genSession(),
    unread: 0,
    soundOn: true,
    proactiveFired: false,
  });

  const { messages, isOpen, isLoading, error, online, leadStep, leadData, sessionId, unread, soundOn, proactiveFired } = state;
  const [input, setInput] = useState("");
  const [savingLead, setSavingLead] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // ── Restore from localStorage ──
  useEffect(() => {
    try {
      const saved = safeLS.getJSON<{ messages?: Partial<Message>[]; sessionId?: string }>(STORAGE_KEY, {});
      if (Array.isArray(saved.messages) && saved.messages.length > 0) {
        const loaded = saved.messages
          .filter(m => m?.role && m?.content)
          .map(m => ({ ...mkMsg(m.role as Message["role"], m.content as string), id: m.id || genId(), time: m.time ? new Date(m.time as unknown as string) : new Date(), quickReplies: m.quickReplies }))
          .slice(-MAX_STORED);
        if (loaded.length > 0) dispatch({ type: "LOAD", msgs: loaded });
      }
      if (saved.sessionId) safeLS.set("tgs_session", saved.sessionId);
    } catch { /* ignore */ }
  }, []);

  // ── Persist messages ──
  useEffect(() => {
    if (messages.length <= 1) return;
    safeLS.setJSON(STORAGE_KEY, {
      messages: messages.slice(-MAX_STORED).map(m => ({ ...m, time: (m.time instanceof Date ? m.time : new Date()).toISOString() })),
      sessionId,
    });
  }, [messages, sessionId]);

  // ── Network monitoring ──
  useEffect(() => {
    const on = () => dispatch({ type: "ONLINE", v: true });
    const off = () => dispatch({ type: "ONLINE", v: false });
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    dispatch({ type: "ONLINE", v: navigator.onLine });
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  // ── Auto-scroll ──
  useEffect(() => { try { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); } catch { /* ok */ } }, [messages, isLoading]);

  // ── Focus input on open ──
  useEffect(() => { if (isOpen) setTimeout(() => { try { inputRef.current?.focus(); } catch { /* ok */ } }, 120); }, [isOpen]);

  // ── Proactive triggers ──
  useEffect(() => {
    if (isOpen || proactiveFired) return;
    const map: Record<string, string> = {
      "/pricing": "Thinking about our pricing? 💡 Everything's customised — plans from ₹12K/month. I can help you find the right fit!",
      "/services": "Exploring our services? 🎯 I can tell you exactly which ones match your business goals.",
      "/contact":  "Ready to connect? 📞 Drop your details here and we'll set up a free strategy call!",
      "/portfolio":"Checking our work? 📊 These are real, verified results — want to know how we did it?",
    };
    const key = Object.keys(map).find(k => pathname?.includes(k));
    if (!key) return;
    const t = setTimeout(() => {
      dispatch({ type: "PROACTIVE" });
      dispatch({ type: "ADD", msg: mkMsg("bot", map[key], { quickReplies: ["Tell Me More", "Get a Quote", "View Services"] }) });
      if (!isOpen) { dispatch({ type: "OPEN", v: true }); dispatch({ type: "UNREAD", v: 1 }); }
    }, 7000);
    return () => clearTimeout(t);
  }, [pathname, isOpen, proactiveFired]);

  // ── Cleanup on unmount ──
  useEffect(() => () => { try { abortCtrl.current?.abort(); } catch { /* ok */ } }, []);

  // ── Send to AI ──────────────────────────────────────────────────────────────
  const sendToAI = useCallback(async (text: string) => {
    dispatch({ type: "LOADING", v: true });
    dispatch({ type: "ERROR", v: null });
    dispatch({ type: "ADD", msg: mkMsg("bot", "...") }); // typing indicator

    try {
      abortCtrl.current?.abort();
      abortCtrl.current = new AbortController();

      let data: ChatResponse;
      try {
        data = await withTimeout(withRetry(() => chatbot.message({
          message: text,
          session_id: sessionId,
          page_url: typeof window !== "undefined" ? window.location.href : "/",
          history: buildHistory(messages),
        }), MAX_RETRIES));
      } catch (apiErr) {
        // Graceful fallback — never fail silently
        console.warn("[ChatWidget] API error, using smart fallback:", apiErr instanceof Error ? apiErr.message : apiErr);
        const fb = smartFallback(text);
        dispatch({ type: "REPLACE_LAST_BOT", msg: mkMsg("bot", fb.reply, { quickReplies: fb.quickReplies }) });
        if (soundOn) playBeep();
        if (!isOpen) dispatch({ type: "UNREAD", v: unread + 1 });
        return;
      }

      let reply = (data?.reply || "").trim() || "I didn't quite catch that — could you rephrase?";
      let qrs = Array.isArray(data?.quick_replies) && data.quick_replies.length > 0
        ? data.quick_replies
        : ["Tell Me More", "Get a Quote", "View Services"];

      // If backend returned its own AI-unavailable fallback, use our smart frontend fallback instead
      if (reply.includes("having a little hiccup") || reply.includes("credit balance")) {
        const fb = smartFallback(text);
        reply = fb.reply;
        qrs = fb.quickReplies;
      }

      dispatch({ type: "REPLACE_LAST_BOT", msg: mkMsg("bot", reply, { quickReplies: qrs }) });
      if (soundOn) playBeep();
      if (!isOpen) dispatch({ type: "UNREAD", v: unread + 1 });

      // Trigger lead capture if user shows intent and we haven't started yet
      if (!data?.lead_captured && isLeadTrigger(text) && leadStep === 0) {
        setTimeout(() => {
          dispatch({ type: "LEAD_STEP", v: 1 });
          dispatch({ type: "ADD", msg: mkMsg("bot", leadQ(1, "")) });
        }, 900);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unexpected error";
      const fb = smartFallback(text);
      dispatch({ type: "REPLACE_LAST_BOT", msg: mkMsg("bot", fb.reply, { quickReplies: fb.quickReplies }) });
      dispatch({ type: "ERROR", v: msg.length > 100 ? msg.slice(0, 100) + "…" : msg });
      console.error("[ChatWidget] Unhandled error:", err);
    } finally {
      dispatch({ type: "LOADING", v: false });
    }
  }, [messages, sessionId, isOpen, unread, soundOn, leadStep]);

  // ── Handle lead step ────────────────────────────────────────────────────────
  const handleLeadStep = useCallback(async (value: string): Promise<boolean> => {
    if (leadStep < 1 || leadStep > 6) return false;
    const keys: (keyof LeadData)[] = ["name", "phone", "email", "company", "services", "budget"];
    const key = keys[leadStep - 1];
    dispatch({ type: "LEAD_DATA", key, val: value });

    if (leadStep < 6) {
      const next = leadStep + 1;
      dispatch({ type: "LEAD_STEP", v: next });
      const name = leadStep === 1 ? value : leadData.name;
      setTimeout(() => dispatch({ type: "ADD", msg: mkMsg("bot", leadQ(next, name)) }), 400);
      return true;
    }

    // Step 6 complete — submit
    dispatch({ type: "LEAD_STEP", v: 0 });
    setSavingLead(true);
    const final: LeadData = { ...leadData, [key]: value };

    try {
      await withTimeout(withRetry(async () => {
        await leads.submit({
          name: final.name,
          email: final.email,
          phone: final.phone,
          company: final.company,
          service_interest: final.services,
          budget_range: final.budget,
          message: `Chatbot lead. Interested in: ${final.services}. Budget: ${final.budget}`,
          source_page: typeof window !== "undefined" ? window.location.pathname : "/",
          source_type: "chatbot",
        });
      }, 2));

      dispatch({ type: "ADD", msg: mkMsg("bot",
        `🎉 Thanks, **${final.name}**! We've got your details and someone from our team will reach out within 2 hours. You can also WhatsApp us at +91 93542 23369 for a faster response!`,
        { quickReplies: ["WhatsApp Now", "View Our Services", "See Case Studies"] }
      )});
    } catch (err) {
      console.error("[ChatWidget] Lead submission error:", err);
      dispatch({ type: "ADD", msg: mkMsg("bot",
        `Thanks, **${final.name}**! I had a small hiccup saving your info, but you can reach us directly at **hello@techgeekstudio.com** or WhatsApp **+91 93542 23369** — we'll sort you out! 😊`,
        { quickReplies: ["WhatsApp Now", "Email Us", "Try Again Later"] }
      )});
    } finally {
      setSavingLead(false);
    }
    return true;
  }, [leadStep, leadData]);

  // ── Main send ────────────────────────────────────────────────────────────────
  const handleSend = useCallback(async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || isLoading) return;
    setInput("");
    dispatch({ type: "ERROR", v: null });
    dispatch({ type: "ADD", msg: mkMsg("user", msg) });

    // WhatsApp shortcut
    if (/^(whatsapp now|open whatsapp)/i.test(msg)) {
      try { window.open(WA_LINK, "_blank", "noopener,noreferrer"); } catch { /* ok */ }
      dispatch({ type: "ADD", msg: mkMsg("bot", "Opening WhatsApp now 💬 — see you there! We're usually online 10am–7pm IST.", { quickReplies: ["Ask Another Question", "View Services", "See Pricing"] }) });
      return;
    }

    // Lead capture flow
    if (leadStep > 0) {
      const handled = await handleLeadStep(msg).catch(e => { console.error(e); return false; });
      if (handled) return;
    }

    await sendToAI(msg).catch(e => console.error("[ChatWidget] sendToAI failed:", e));
  }, [input, isLoading, leadStep, handleLeadStep, sendToAI]);

  // ── Clear chat ───────────────────────────────────────────────────────────────
  const clearChat = useCallback(() => {
    if (!confirm("Clear chat history? This can't be undone.")) return;
    const ns = genSession();
    safeLS.remove(STORAGE_KEY);
    safeLS.set("tgs_session", ns);
    dispatch({ type: "RESET", sessionId: ns });
  }, []);

  // ── Last quick replies ───────────────────────────────────────────────────────
  const lastQRs = (() => {
    if (isLoading) return [];
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "bot" && messages[i].quickReplies?.length) return messages[i].quickReplies!;
    }
    return [];
  })();

  return (
    <>
      {/* WhatsApp Float */}
      <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="wa-float" aria-label="Chat on WhatsApp">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
        <span className="wa-label">Chat on WhatsApp</span>
      </a>

      {/* Chat Toggle */}
      <button className="chat-toggle" onClick={() => dispatch({ type: "OPEN", v: !isOpen })} aria-label={isOpen ? "Close chat" : "Open chat"}>
        {isOpen
          ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        }
        {!isOpen && unread > 0 && <span className="chat-badge">{unread > 9 ? "9+" : unread}</span>}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className="chat-panel" role="dialog" aria-label="Chat with Alex">
          {/* Header */}
          <div className="chat-hdr">
            <div className="chat-hdr-info">
              <div className="chat-av">A</div>
              <div>
                <div className="chat-hdr-name">Alex — TechGeekStudio</div>
                <div className="chat-hdr-status">
                  <span className={`dot ${online ? "dot--on" : "dot--off"}`} />
                  {online ? "Online · Replies in seconds" : "Offline — smart mode active"}
                </div>
              </div>
            </div>
            <div className="chat-hdr-acts">
              <button onClick={() => dispatch({ type: "SOUND" })} title={soundOn ? "Mute sounds" : "Enable sounds"} className="hdr-btn">{soundOn ? "🔔" : "🔕"}</button>
              <button onClick={clearChat} title="Clear chat" className="hdr-btn">🗑️</button>
              <button onClick={() => dispatch({ type: "OPEN", v: false })} title="Close" className="hdr-btn">✕</button>
            </div>
          </div>

          {/* Banners */}
          {!online && <div className="chat-banner chat-banner--warn">📶 You&apos;re offline — smart mode active, answers may vary.</div>}
          {error && (
            <div className="chat-banner chat-banner--err">
              ⚠️ {error}
              <button onClick={() => dispatch({ type: "ERROR", v: null })} className="banner-x">✕</button>
            </div>
          )}

          {/* Messages */}
          <div className="chat-msgs">
            {messages.map(msg => (
              <div key={msg.id} className={`chat-row chat-row--${msg.role}`}>
                {msg.role === "bot" && <div className="chat-av chat-av--sm">A</div>}
                <div className="chat-bwrap">
                  <div
                    className={`chat-bubble${msg.isError ? " chat-bubble--err" : ""}${msg.content === "..." ? " chat-bubble--typing" : ""}`}
                    dangerouslySetInnerHTML={{
                      __html: msg.content === "..."
                        ? "<span class='tdots'><span/><span/><span/></span>"
                        : fmtContent(msg.content)
                    }}
                  />
                  <span className="chat-ts">{formatTime(msg.time instanceof Date ? msg.time : new Date(msg.time))}</span>
                  {msg.isError && msg.retryText && (
                    <button className="retry-btn" onClick={() => handleSend(msg.retryText)}>↺ Retry</button>
                  )}
                </div>
              </div>
            ))}

            {/* Quick replies */}
            {lastQRs.length > 0 && (
              <div className="qrs">
                {lastQRs.map(qr => (
                  <button key={qr} className="qr" onClick={() => handleSend(qr)} disabled={isLoading}>
                    {qr}
                  </button>
                ))}
              </div>
            )}

            {/* Lead saving indicator */}
            {savingLead && (
              <div className="chat-row chat-row--bot">
                <div className="chat-av chat-av--sm">A</div>
                <div className="chat-bwrap">
                  <div className="chat-bubble">Saving your details securely… ⏳</div>
                </div>
              </div>
            )}
            <div ref={bottomRef} style={{ height: 1 }} />
          </div>

          {/* Input bar */}
          <div className="chat-input-bar">
            <input
              ref={inputRef}
              className="chat-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder={leadStep > 0 ? "Type your answer…" : "Ask me anything…"}
              disabled={isLoading}
              maxLength={500}
              autoComplete="off"
            />
            <button
              className="chat-send"
              onClick={() => handleSend()}
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
            >
              {isLoading
                ? <span className="send-spin" />
                : <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              }
            </button>
          </div>

          <div className="chat-foot">
            Powered by TechGeekStudio AI ·{" "}
            <a href={WA_LINK} target="_blank" rel="noopener noreferrer">WhatsApp Us</a>
          </div>
        </div>
      )}

      <style>{`
        /* ─── Floating Buttons ───────────────────────────────────────────── */
        .wa-float{position:fixed;bottom:96px;right:24px;z-index:9998;display:flex;align-items:center;gap:10px;background:#25D366;color:#fff;border-radius:50px;padding:12px 16px;text-decoration:none;font-size:.82rem;font-weight:600;box-shadow:0 4px 20px rgba(37,211,102,.45);transition:all .3s cubic-bezier(.34,1.56,.64,1);overflow:hidden;max-width:52px;}
        .wa-float:hover{max-width:240px;box-shadow:0 6px 28px rgba(37,211,102,.55);}
        .wa-label{white-space:nowrap;opacity:0;transition:opacity .2s .1s;}
        .wa-float:hover .wa-label{opacity:1;}
        .chat-toggle{position:fixed;bottom:24px;right:24px;z-index:9999;width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);border:none;cursor:pointer;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 24px rgba(123,47,255,.5);transition:transform .2s,box-shadow .2s;}
        .chat-toggle:hover{transform:scale(1.08);box-shadow:0 6px 32px rgba(123,47,255,.6);}
        .chat-badge{position:absolute;top:-4px;right:-4px;background:#FF3CAC;color:#fff;width:20px;height:20px;border-radius:50%;font-size:.65rem;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid #0D0D1F;}

        /* ─── Panel ──────────────────────────────────────────────────────── */
        .chat-panel{position:fixed;bottom:96px;right:24px;z-index:9997;width:380px;max-height:580px;background:#13132a;border:1px solid rgba(123,47,255,.35);border-radius:20px;display:flex;flex-direction:column;box-shadow:0 8px 48px rgba(0,0,0,.5);animation:chatIn .28s cubic-bezier(.34,1.56,.64,1);overflow:hidden;}
        @keyframes chatIn{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}

        /* ─── Header ─────────────────────────────────────────────────────── */
        .chat-hdr{display:flex;align-items:center;justify-content:space-between;padding:13px 15px;background:rgba(123,47,255,.1);border-bottom:1px solid rgba(123,47,255,.2);}
        .chat-hdr-info{display:flex;align-items:center;gap:10px;}
        .chat-av{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:.9rem;color:#fff;flex-shrink:0;}
        .chat-av--sm{width:28px;height:28px;font-size:.7rem;}
        .chat-hdr-name{font-weight:700;font-size:.87rem;color:#F0F0FF;}
        .chat-hdr-status{font-size:.7rem;color:#8B8BAE;display:flex;align-items:center;gap:5px;margin-top:2px;}
        .dot{width:7px;height:7px;border-radius:50%;}
        .dot--on{background:#0AFF9D;box-shadow:0 0 5px #0AFF9D;}
        .dot--off{background:#ff6060;}
        .chat-hdr-acts{display:flex;gap:3px;}
        .hdr-btn{background:transparent;border:none;cursor:pointer;font-size:.88rem;padding:5px 6px;border-radius:6px;color:#8B8BAE;transition:background .2s;}
        .hdr-btn:hover{background:rgba(255,255,255,.06);}

        /* ─── Banners ─────────────────────────────────────────────────────── */
        .chat-banner{padding:7px 14px;font-size:.74rem;display:flex;align-items:center;justify-content:space-between;gap:8px;}
        .chat-banner--warn{background:rgba(255,180,0,.1);color:#FFB400;border-bottom:1px solid rgba(255,180,0,.15);}
        .chat-banner--err{background:rgba(255,60,60,.1);color:#ff8080;border-bottom:1px solid rgba(255,60,60,.15);}
        .banner-x{background:transparent;border:none;cursor:pointer;color:inherit;font-size:.85rem;flex-shrink:0;}

        /* ─── Messages ───────────────────────────────────────────────────── */
        .chat-msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:11px;}
        .chat-msgs::-webkit-scrollbar{width:3px;}
        .chat-msgs::-webkit-scrollbar-thumb{background:rgba(123,47,255,.3);border-radius:3px;}
        .chat-row{display:flex;gap:8px;align-items:flex-end;}
        .chat-row--user{flex-direction:row-reverse;}
        .chat-bwrap{display:flex;flex-direction:column;gap:3px;max-width:78%;}
        .chat-row--user .chat-bwrap{align-items:flex-end;}
        .chat-bubble{padding:10px 13px;border-radius:14px;font-size:.84rem;line-height:1.6;word-break:break-word;background:rgba(255,255,255,.05);color:#E0E0F0;border:1px solid rgba(255,255,255,.06);}
        .chat-row--user .chat-bubble{background:linear-gradient(135deg,#7B2FFF,#5B1FDF);color:#fff;border-color:transparent;}
        .chat-bubble--err{border-color:rgba(255,60,60,.3)!important;background:rgba(255,60,60,.05)!important;}
        .chat-ts{font-size:.64rem;color:rgba(139,139,174,.65);padding:0 3px;}
        .retry-btn{font-size:.7rem;color:#7B2FFF;background:transparent;border:1px solid rgba(123,47,255,.3);border-radius:4px;padding:2px 8px;cursor:pointer;margin-top:2px;}

        /* ─── Typing animation ───────────────────────────────────────────── */
        .chat-bubble--typing{min-width:46px;}
        .tdots{display:flex;gap:3px;align-items:center;justify-content:center;height:14px;}
        .tdots span{width:5px;height:5px;border-radius:50%;background:#7B2FFF;animation:tdot 1.2s infinite;}
        .tdots span:nth-child(2){animation-delay:.2s;}
        .tdots span:nth-child(3){animation-delay:.4s;}
        @keyframes tdot{0%,80%,100%{transform:scale(.6);opacity:.4}40%{transform:scale(1);opacity:1}}

        /* ─── Quick replies ───────────────────────────────────────────────── */
        .qrs{display:flex;flex-wrap:wrap;gap:6px;padding:2px 0 4px;}
        .qr{padding:6px 12px;border-radius:20px;font-size:.74rem;cursor:pointer;background:rgba(123,47,255,.12);color:#0AFF9D;border:1px solid rgba(10,255,157,.25);transition:all .2s;white-space:nowrap;}
        .qr:hover:not(:disabled){background:rgba(10,255,157,.1);border-color:#0AFF9D;}
        .qr:disabled{opacity:.5;cursor:not-allowed;}

        /* ─── Input ───────────────────────────────────────────────────────── */
        .chat-input-bar{display:flex;gap:8px;padding:11px 14px;border-top:1px solid rgba(123,47,255,.2);background:rgba(0,0,0,.18);}
        .chat-input{flex:1;background:rgba(255,255,255,.05);border:1px solid rgba(123,47,255,.25);border-radius:12px;padding:9px 13px;font-size:.84rem;color:#F0F0FF;outline:none;transition:border .2s;}
        .chat-input:focus{border-color:rgba(123,47,255,.6);}
        .chat-input::placeholder{color:rgba(139,139,174,.55);}
        .chat-input:disabled{opacity:.6;}
        .chat-send{width:40px;height:40px;border-radius:50%;border:none;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .2s,opacity .2s;flex-shrink:0;}
        .chat-send:hover:not(:disabled){transform:scale(1.08);}
        .chat-send:disabled{opacity:.4;cursor:not-allowed;}
        .send-spin{width:15px;height:15px;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite;}
        @keyframes spin{to{transform:rotate(360deg)}}

        /* ─── Footer ─────────────────────────────────────────────────────── */
        .chat-foot{text-align:center;font-size:.64rem;color:rgba(139,139,174,.45);padding:6px 14px;}
        .chat-foot a{color:#25D366;text-decoration:none;}

        /* ─── Mobile ─────────────────────────────────────────────────────── */
        /* On mobile, MobileBottomNav is ~66px tall at bottom:0 (z-index 900)  */
        /* MobileCTABar sits at bottom:72px (z-index 890) above it             */
        /* Chat toggle must live above both → bottom:148px on mobile            */
        @media(max-width:768px){
          .chat-toggle{bottom:148px;right:14px;width:50px;height:50px;}
          .wa-float{bottom:208px;right:14px;}
          .chat-panel{bottom:148px;}
        }
        @media(max-width:480px){
          .chat-panel{width:calc(100vw - 16px);right:8px;bottom:148px;border-radius:16px;max-height:calc(100dvh - 200px);}
          .wa-float{bottom:210px;right:10px;max-width:52px;}
          .wa-label{display:none;}
          .chat-toggle{right:10px;bottom:148px;width:50px;height:50px;}
        }
      `}</style>
    </>
  );
}
