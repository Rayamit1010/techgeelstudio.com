"use client";
import { useReducer, useEffect, useRef, useCallback, useState } from "react";
import Image from "next/image";
import { wardrobeForSession, type ActiveWardrobe, type MonicaOutfit } from "@/lib/chat-wardrobe";
import { OPEN_SITE_CHAT, WHATSAPP_URL as WA_LINK } from "@/lib/site-support";
import { getAttribution } from "@/lib/attribution";
import { usePathname } from "next/navigation";
import { chatbot, leads, type ChatResponse } from "@/lib/api";
import { trackChatbotLead } from "@/lib/analytics";
import { chatTextParts } from "@/lib/chat-text";
import { LEAD_BUDGETS, LEAD_SERVICES } from "@/lib/cta";
import { LEAD_TIMELINES, conversationSummary, guessLeadService, isQualifiedLead } from "@/lib/chat-qualify";

const STORAGE_KEY = "tgs_chat_v2";
const WARDROBE_KEY = "tgs_chat_wardrobe_v1";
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
    return { reply: "Hey there! 👋 I'm **Monica AI**, TechGeekStudio’s assistant. We help brands improve SEO, Google Ads, social media, web design, and AI-assisted workflows. What's on your mind today?", quickReplies: ["I need more website traffic 📈", "Help me get more leads 🎯", "I want to build something 🛠️", "Tell me about AI services 🤖"] };

  if (/(price|cost|pricing|how much|budget|package|plan|rate|fee|charges)/i.test(t))
    return { reply: "Our plans start at **₹25,000/month** (SEO, Google Ads and social media), or ₹20,000/month billed annually, with no setup fees. Landing pages are ₹15,000 one-time and email marketing is ₹18,000/month. Websites, apps, CRM and AI automation are quoted after a free scoping call. Want a tailored quote?", quickReplies: ["Get Custom Quote", "SEO Pricing", "Web Design Pricing", "AI Services Cost"] };

  if (/(seo|search engine|organic|rank|keyword|backlink|serp|traffic)/i.test(t))
    return { reply: "SEO is one of our core growth channels. We start with crawlability, indexation, keyword intent, content gaps, internal links, and conversion paths. Results typically need 3–6 months depending on competition and site health. Want a free SEO audit?", quickReplies: ["Free SEO Audit", "See Our Process", "How Long?", "Get SEO Quote"] };

  if (/(ppc|google ads|paid ads|adwords|facebook ads|meta ads|instagram ads)/i.test(t))
    return { reply: "We review Google Search, Shopping, YouTube, Meta, and LinkedIn campaigns for tracking gaps, wasted spend, weak search terms, and creative fatigue. Want us to audit your current campaigns?", quickReplies: ["Free Ads Audit", "PPC Pricing", "Audit My Campaigns", "Book Strategy Call"] };

  if (/(social media|instagram|facebook|linkedin|twitter|content calendar|posting)/i.test(t))
    return { reply: "Our social media work covers strategy, content creation, scheduling, paid social, and community management. We focus on useful content systems rather than vanity posting. Which platforms matter most to you?", quickReplies: ["Instagram Marketing", "LinkedIn B2B", "Full Social Package", "Social Media Quote"] };

  if (/(web design|website|landing page|redesign|wordpress|react|nextjs)/i.test(t))
    return { reply: "We build conversion-focused websites on Next.js, React, and WordPress. Landing pages start at ₹15,000 one-time; full websites are quoted after a short scoping call because they vary so much. What kind of site are you thinking?", quickReplies: ["Landing Page", "Corporate Site", "E-commerce", "Web Design Quote"] };

  if (/(shopify|ecommerce|e-commerce|online store|product)/i.test(t))
    return { reply: "Shopify is our go-to for e-commerce — custom themes, payments, logistics, and conversion optimisation, quoted per project after a free scoping call. What products are you selling?", quickReplies: ["Shopify Setup", "Theme Customisation", "Conversion Optimisation", "Get Quote"] };

  if (/(ai agent|ai automation|automate|automation|workflow|n8n|chatbot|bot)/i.test(t))
    return { reply: "Our AI agents can support sales, support, research, and operations with knowledge-base grounding and human escalation. Most projects start with workflow discovery before we quote. What process would you like to automate?", quickReplies: ["AI Sales Agent", "Support Bot", "Workflow Automation", "AI Quote"] };

  if (/(ai marketing|ai content|ai seo|artificial intelligence marketing)/i.test(t))
    return { reply: "AI Marketing is our edge — we use AI for content creation, keyword research, ad copy generation, and predictive analytics. It's built into our Growth and Scale plans, and we can quote it on its own after a free consultation.", quickReplies: ["AI SEO", "AI Ad Copy", "AI Content", "Get Quote"] };

  if (/(graphic|design|logo|brand|branding|identity|packaging|creative)/i.test(t))
    return { reply: "Our design team handles logo, brand identity, social templates, pitch decks, and packaging — all with a strong digital-first approach, quoted per project after a quick brief. What are you creating?", quickReplies: ["Logo Design", "Brand Identity", "Social Templates", "Design Quote"] };

  if (/(crm|app|mobile app|flutter|react native|software|portal|custom dev)/i.test(t))
    return { reply: "We build custom CRMs, mobile apps on React Native/Flutter, and web portals (quoted after a free scoping call) — all with WhatsApp, email, and payment integrations built in. What are you looking to build?", quickReplies: ["Custom CRM", "Mobile App", "Web Portal", "Software Quote"] };

  if (/(cms|wordpress|webflow|content management)/i.test(t))
    return { reply: "We implement WordPress, Webflow, and custom CMS solutions — giving your team full control over content updates without any tech knowledge. Quoted per project. What's your current setup?", quickReplies: ["WordPress Site", "Webflow Build", "CMS Migration", "CMS Quote"] };

  if (/(ui ux|ui\/ux|user experience|user interface|design system|figma|prototype)/i.test(t))
    return { reply: "Our UI/UX team works in Figma — user research, wireframes, prototypes, and full design systems. We also audit existing products for UX issues. Quoted per project. What are you building?", quickReplies: ["UI/UX Audit", "New Product Design", "Design System", "UX Quote"] };

  if (/(contact|talk|human|speak|call|meet|demo|reach|whatsapp)/i.test(t))
    return { reply: "You can reach us at **hello@techgeekstudio.com** or WhatsApp directly at **+91 93542 23369**. Our team is online 10am–7pm IST, Mon–Sat and typically responds within 1 business day. Want me to collect your details for a callback?", quickReplies: ["WhatsApp Now", "Request Callback", "Email the Team", "Book a Demo"] };

  if (/(case study|portfolio|result|proof|client|work|examples)/i.test(t))
    return { reply: "You can inspect selected live work and delivery examples in our portfolio. We are moving toward proof visitors can verify instead of inflated claims. Check it here: https://techgeekstudio.com/portfolio", quickReplies: ["View Portfolio", "SEO Process", "Case Studies", "Book a Call"] };

  if (/(free|audit|trial|demo|check|review|analyse)/i.test(t))
    return { reply: "Absolutely! We offer a **free SEO audit**, **Google Ads audit**, or **website performance review** — just share your URL and we send a detailed report within one business day. No strings attached. What's your website?", quickReplies: ["Free SEO Audit", "Free Ads Audit", "Website Review", "Get Started"] };

  if (/(whatsapp|wa\.me|message)/i.test(t))
    return { reply: "WhatsApp us directly at **+91 93542 23369** 💬 Our team responds within 1 business day during business hours (10am–7pm IST).", quickReplies: ["Open WhatsApp", "Leave My Number", "Email Instead"] };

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
  /** Render the one-shot contact form inside this bubble. */
  form?: boolean;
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
  | { type: "LOAD"; msgs: Message[]; sessionId?: string };

function mkMsg(role: Message["role"], content: string, extra: Partial<Message> = {}): Message {
  return { id: genId(), role, content, time: new Date(), ...extra };
}

const LEGACY_WELCOME = "Hey there! 👋 I'm **Alex** from TechGeekStudio — your AI growth consultant. Whether it's SEO, Google Ads, web design, or AI-assisted automation, I'm here to help. What's on your mind?";
const WELCOME: Message = mkMsg("bot",
  "Hi! I'm **Monica AI**, TechGeekStudio’s website assistant. Tell me what you’re trying to improve and I’ll help you find the first step.",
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
    case "LOAD":      return { ...s, messages: a.msgs, sessionId: a.sessionId || s.sessionId };
    default:          return s;
  }
}

// ─── Lead questions (3-step fast capture) ───────────────────────────────────
const LEAD_QS: Record<number, string> = {
  1: "Sure! What's your name? 😊",
  2: "Nice to meet you, {name}! What's your WhatsApp number so we can send you a personalised quote?",
  3: "And your email address? (We'll send you the details here too)",
};

const LEAD_STEP_NAMES = ["Your Name", "WhatsApp Number", "Email Address"];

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

// ─── Component ────────────────────────────────────────────────────────────────
function MonicaAvatar({ outfit, header = false }: { outfit: MonicaOutfit; header?: boolean }) {
  return (
    <div className={header ? "chat-av" : "msg-av"} aria-hidden="true" style={{ overflow: "hidden" }}>
      <Image src={`/brand/monica/${outfit}.webp`} width={header ? 48 : 29} height={header ? 48 : 29}
        alt="" unoptimized style={{ width: "100%", height: "100%", objectFit: "cover", background: "#233C69" }} />
    </div>
  );
}
const HIDDEN_ON = ["/dashboard", "/portal", "/embed", "/login", "/forgot-password", "/reset-password"];

export default function ChatWidget() {
  const pathname = usePathname();
  const abortCtrl = useRef<AbortController | null>(null);
  const captureTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeWardrobe = useRef<ActiveWardrobe | null>(null);
  const [outfit, setOutfit] = useState<MonicaOutfit>("cobalt");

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
  const [footerVisible, setFooterVisible] = useState(false);
  const footerChatTrigger = useRef<HTMLElement | null>(null);
  const [input, setInput] = useState("");
  const [savingLead, setSavingLead] = useState(false);
  // One-shot inline capture form (replaces the 3-turn conversational capture).
  const [formShown, setFormShown] = useState(false);
  const [formDone, setFormDone] = useState(false);
  const [formBusy, setFormBusy] = useState(false);
  const [formErr, setFormErr] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // The footer supplies in-flow support controls so the floating
  // launchers do not cover contact and policy links while the footer is visible.
  useEffect(() => {
    const footer = document.getElementById("site-footer");
    const observer = footer && typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting))
      : null;
    if (footer) observer?.observe(footer);

    function openFromFooter() {
      footerChatTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dispatch({ type: "OPEN", v: true });
    }
    window.addEventListener(OPEN_SITE_CHAT, openFromFooter);
    return () => {
      observer?.disconnect();
      window.removeEventListener(OPEN_SITE_CHAT, openFromFooter);
    };
  }, [pathname]);

  function closeChat() {
    dispatch({ type: "OPEN", v: false });
    footerChatTrigger.current?.focus({ preventScroll: true });
    footerChatTrigger.current = null;
  }

  // ── Restore from localStorage ──
  useEffect(() => {
    try {
      const saved = safeLS.getJSON<{ messages?: Partial<Message>[]; sessionId?: string }>(STORAGE_KEY, {});
      if (Array.isArray(saved.messages) && saved.messages.length > 0) {
        const loaded = saved.messages
          .filter(m => m?.role && m?.content)
          .map(m => ({ ...mkMsg(m.role as Message["role"], m.role === "bot" && m.content === LEGACY_WELCOME ? WELCOME.content : m.content as string), id: m.id || genId(), time: m.time ? new Date(m.time as unknown as string) : new Date(), quickReplies: m.quickReplies }))
          .slice(-MAX_STORED);
        if (loaded.length > 0) dispatch({ type: "LOAD", msgs: loaded, sessionId: saved.sessionId });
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

  // Opening/closing a chat is not a new conversation. Use the existing
  // session identifier, and touch wardrobe storage only when chat is opened.
  useEffect(() => {
    if (!isOpen) return;
    const previous = activeWardrobe.current || safeLS.getJSON<ActiveWardrobe | null>(WARDROBE_KEY, null);
    const active = wardrobeForSession(previous, sessionId);
    activeWardrobe.current = active;
    safeLS.set("tgs_session", sessionId);
    safeLS.setJSON(WARDROBE_KEY, active);
    setOutfit(active.outfit);
  }, [isOpen, sessionId]);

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
    if (isOpen || proactiveFired || /^\/(contact|free-[^/]+|checkout)(\/|$)/.test(pathname)) return;
    const map: Record<string, string> = {
      "/pricing": "Thinking about our pricing? 💡 Plans start at ₹25,000/month with no setup fees. I can help you find the right fit!",
      "/services": "Exploring our services? 🎯 I can tell you exactly which ones match your business goals.",
      "/contact":  "Ready to connect? 📞 Drop your details here and we'll set up a free strategy call!",
      "/portfolio":"Checking our work? 📊 These are real client sites you can open — want to know how we built them?",
    };
    const key = Object.keys(map).find(k => pathname?.includes(k));
    if (!key) return;
    const t = setTimeout(() => {
      dispatch({ type: "PROACTIVE" });
      dispatch({ type: "ADD", msg: mkMsg("bot", map[key], { quickReplies: ["Tell Me More", "Get a Quote", "View Services"] }) });
      if (!isOpen) dispatch({ type: "UNREAD", v: 1 });
    }, 7000);
    return () => clearTimeout(t);
  }, [pathname, isOpen, proactiveFired]);

  // ── Cleanup on unmount ──
  useEffect(() => () => {
    if (captureTimer.current !== null) clearTimeout(captureTimer.current);
    try { abortCtrl.current?.abort(); } catch { /* ok */ }
  }, []);

  // ── Send to AI ──────────────────────────────────────────────────────────────
  const sendToAI = useCallback(async (text: string) => {
    dispatch({ type: "LOADING", v: true });
    dispatch({ type: "ERROR", v: null });
    dispatch({ type: "ADD", msg: mkMsg("bot", "...") });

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

      if (reply.includes("having a little hiccup") || reply.includes("credit balance")) {
        const fb = smartFallback(text);
        reply = fb.reply;
        qrs = fb.quickReplies;
      }

      dispatch({ type: "REPLACE_LAST_BOT", msg: mkMsg("bot", reply, { quickReplies: qrs }) });
      if (soundOn) playBeep();
      if (!isOpen) dispatch({ type: "UNREAD", v: unread + 1 });

      // Trigger lead capture: keyword match OR after 2nd user message (was 3 — too late)
      const userMsgCount = messages.filter(m => m.role === "user").length;
      // Show ONE form instead of a three-message interrogation.
      //
      // The previous flow asked for name, then phone, then email as separate
      // chat turns. Production logs show why that failed: of 17 real
      // conversations only ONE produced a lead, and most sessions were a single
      // turn — people who had already said "I want a quote for SEO" were being
      // asked to send three more messages, and simply left. One form is one
      // interaction. `capture` comes from the server's deterministic intent
      // check; the local trigger stays as a fallback when the API is down.
      const wantsCapture = data?.capture === true || isLeadTrigger(text) || userMsgCount >= 1;
      if (!data?.lead_captured && !formShown && wantsCapture) {
        setFormShown(true);
        captureTimer.current = setTimeout(() => {
          captureTimer.current = null;
          dispatch({ type: "ADD", msg: mkMsg("bot",
            "Happy to put real numbers to that. Where should I send it? I'll come back within one business day — no cost, no obligation.",
            { form: true },
          )});
        }, 700);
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
  }, [messages, sessionId, isOpen, unread, soundOn, formShown]);

  // ── Inline lead form ────────────────────────────────────────────────────────
  const submitInlineLead = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const phone = String(fd.get("phone") || "").trim();
    const service = String(fd.get("service") || "").trim();
    const budget = String(fd.get("budget") || "").trim();
    const timeline = String(fd.get("timeline") || "").trim();
    const website = String(fd.get("website") || "").trim();
    if (!name || !email) { setFormErr("Name and email please."); return; }
    if (!service || !budget || !timeline) { setFormErr("Pick a service, budget and timeline so we can reply with the right plan."); return; }
    const userWords = messages.filter(m => m.role === "user").map(m => m.content);
    const qualified = isQualifiedLead(budget, timeline);

    setFormBusy(true);
    setFormErr("");
    try {
      const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "https://techgeekstudio.com";
      const res = await fetch(`${BACKEND}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...getAttribution(),
          name, email, phone,
          // Field names must match LeadController's validate() keys, or Laravel
          // silently drops them and the lead loses its attribution.
          source_type: "chatbot",
          service_interest: service,
          budget_range: budget,
          website: website || undefined,
          message: [
            `Website assistant enquiry (${qualified ? "qualified: budget and timeline fit" : "not yet qualified"}).`,
            `Timeline: ${timeline}.`,
            `Page: ${pathname || "/"}.`,
            `Visitor said: ${conversationSummary(userWords) || "(used the form straight away)"}`,
            `Session: ${sessionId}`,
          ].join("\n"),
        }),
      });
      // Check the response. Reporting success on a 422 is how the exit-intent
      // popup quietly lost leads for weeks.
      if (!res.ok) throw new Error(`lead submit failed: ${res.status}`);

      setFormDone(true);
      trackChatbotLead(qualified);
      dispatch({ type: "ADD", msg: mkMsg("bot",
        `Got it, ${name.split(" ")[0]} — I'll come back to you within one business day. Anything else you want to know meanwhile?`,
        { quickReplies: ["What do you charge?", "How long does SEO take?", "See your work"] },
      )});
    } catch {
      setFormErr("Could not send — email hello@techgeekstudio.com and we'll pick it up.");
    } finally {
      setFormBusy(false);
    }
  }, [sessionId, messages, pathname]);

  // ── Handle lead step ────────────────────────────────────────────────────────
  const handleLeadStep = useCallback(async (value: string): Promise<boolean> => {
    if (leadStep < 1 || leadStep > 3) return false;
    // 3-step fast capture: name → phone → email
    const keys: (keyof LeadData)[] = ["name", "phone", "email"];
    const key = keys[leadStep - 1];
    dispatch({ type: "LEAD_DATA", key, val: value });

    if (leadStep < 3) {
      const next = leadStep + 1;
      dispatch({ type: "LEAD_STEP", v: next });
      const name = leadStep === 1 ? value : leadData.name;
      setTimeout(() => dispatch({ type: "ADD", msg: mkMsg("bot", leadQ(next, name)) }), 400);
      return true;
    }

    dispatch({ type: "LEAD_STEP", v: 0 });
    setSavingLead(true);
    const final: LeadData = { ...leadData, [key]: value };

    try {
      await withTimeout(withRetry(async () => {
        await leads.submit({
          name: final.name,
          email: final.email,
          phone: final.phone,
          message: `Chatbot lead capture. Page: ${typeof window !== "undefined" ? window.location.pathname : "/"}`,
          source_page: typeof window !== "undefined" ? window.location.pathname : "/",
          source_type: "chatbot",
        });
      }, 2));

      // GA4 conversion — chatbot successfully captured a lead
      trackChatbotLead();

      dispatch({ type: "ADD", msg: mkMsg("bot",
        `🎉 Thanks, **${final.name}**! We've got your details and someone from our team will reach out within one business day. You can also WhatsApp us at +91 93542 23369 for a faster response!`,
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

    if (/^(whatsapp now|open whatsapp)/i.test(msg)) {
      try { window.open(WA_LINK, "_blank", "noopener,noreferrer"); } catch { /* ok */ }
      dispatch({ type: "ADD", msg: mkMsg("bot", "Opening WhatsApp now 💬 — see you there! We're usually online 10am–7pm IST.", { quickReplies: ["Ask Another Question", "View Services", "See Pricing"] }) });
      return;
    }

    if (leadStep > 0) {
      const handled = await handleLeadStep(msg).catch(e => { console.error(e); return false; });
      if (handled) return;
    }

    await sendToAI(msg).catch(e => console.error("[ChatWidget] sendToAI failed:", e));
  }, [input, isLoading, leadStep, handleLeadStep, sendToAI]);

  // ── Clear chat ───────────────────────────────────────────────────────────────
  const clearChat = useCallback(() => {
    if (isLoading || formBusy || savingLead) return;
    if (!confirm("Start a new chat? The conversation currently shown will be cleared from this device.")) return;
    if (captureTimer.current !== null) {
      clearTimeout(captureTimer.current);
      captureTimer.current = null;
    }
    setFormShown(false);
    setFormDone(false);
    setFormErr("");
    setInput("");
    const ns = genSession();
    safeLS.remove(STORAGE_KEY);
    safeLS.set("tgs_session", ns);
    dispatch({ type: "RESET", sessionId: ns });
  }, [isLoading, formBusy, savingLead]);

  // ── Last quick replies ───────────────────────────────────────────────────────
  const lastQRs = (() => {
    if (isLoading) return [];
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "bot" && messages[i].quickReplies?.length) return messages[i].quickReplies!;
    }
    return [];
  })();

  const charsLeft = 500 - input.length;

  // The admin dashboard and auth screens are ours, not a prospect's. Every
  // other floating element (navbar, WhatsApp button, CTA bar, exit popup)
  // already hides there; this one did not, and on narrow screens its WhatsApp
  // button sat on top of dashboard controls - a click on "All agents" in the
  // automation panel opened WhatsApp instead. Checked here, after every hook,
  // so the hook order never changes between routes.
  if (HIDDEN_ON.some((p) => pathname === p || pathname?.startsWith(p + "/"))) return null;

  return (
    <>
      {/* ── WhatsApp Float ── */}
      <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="wa-float" data-footer-visible={footerVisible} aria-label="Chat on WhatsApp">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
        <span className="wa-label">WhatsApp Us</span>
      </a>

      {/* ── Chat Toggle Button ── */}
      <button
        className="chat-toggle"
        data-footer-visible={footerVisible && !isOpen}
        onClick={() => isOpen ? closeChat() : dispatch({ type: "OPEN", v: true })}
        aria-label={isOpen ? "Close chat" : "Open chat"}
      >
        {!isOpen && <span className="chat-toggle-ring" />}
        {!isOpen && unread > 0 && <span className="chat-badge">{unread > 9 ? "9+" : unread}</span>}
        {isOpen
          ? <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          : <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        }
      </button>

      {/* ── Chat Panel ── */}
      {isOpen && (
        <div className="chat-panel" role="dialog" aria-label="Chat with Monica AI">

          {/* Header */}
          <div className="chat-hdr">
            <div className="chat-hdr-left">
              <div className="chat-av-wrap">
                <MonicaAvatar outfit={outfit} header />
                <span className="av-ring" />
              </div>
              <div className="chat-hdr-info">
                <div className="chat-hdr-name">Monica <span className="chat-hdr-badge">AI</span></div>
                <div className="chat-hdr-org">TechGeekStudio Assistant</div>
                <div className="chat-hdr-status">
                  <span className={`dot ${online ? "dot--on" : "dot--off"}`} />
                  <span>{online ? "Online · Replies in seconds" : "Offline — smart mode active"}</span>
                </div>
              </div>
            </div>
            <div className="chat-hdr-acts">
              <button onClick={() => dispatch({ type: "SOUND" })} title={soundOn ? "Mute" : "Unmute"} className="hdr-btn">
                {soundOn
                  ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                  : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
                }
              </button>
              <button onClick={clearChat} title="New conversation" aria-label="New conversation" disabled={isLoading || formBusy || savingLead} className="hdr-btn">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
              </button>
              <button onClick={closeChat} title="Close" className="hdr-btn hdr-btn--close">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          </div>

          {/* Lead capture progress bar */}
          {leadStep > 0 && (
            <div className="lead-prog">
              <div className="lead-prog-track">
                <div className="lead-prog-fill" style={{ width: `${(leadStep / 3) * 100}%` }} />
              </div>
              <div className="lead-prog-label">
                <span>Step {leadStep} of 3</span>
                <span className="lead-prog-step">{LEAD_STEP_NAMES[leadStep - 1]}</span>
              </div>
            </div>
          )}

          {/* Banners */}
          {!online && (
            <div className="chat-banner chat-banner--warn">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 6s3-4 11-4 11 4 11 4"/><path d="M5 10s2.5-3 7-3 7 3 7 3"/><path d="M9 14s1.5-2 3-2 3 2 3 2"/><circle cx="12" cy="18" r="1"/></svg>
              Offline — smart mode active
            </div>
          )}
          {error && (
            <div className="chat-banner chat-banner--err">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {error}
              <button onClick={() => dispatch({ type: "ERROR", v: null })} className="banner-x">✕</button>
            </div>
          )}

          {/* Messages */}
          <div className="chat-msgs">
            {messages.map((msg, idx) => (
              <div
                key={msg.id}
                className={`msg msg--${msg.role}`}
                style={{ animationDelay: `${Math.min(idx * 0.04, 0.3)}s` }}
              >
                {msg.role === "bot" && (
                  <MonicaAvatar outfit={outfit} />
                )}
                <div className="msg-body">
                  <div
                    className={`msg-bubble${msg.isError ? " msg-bubble--err" : ""}${msg.content === "..." ? " msg-bubble--typing" : ""}`}
                  >
                    {msg.content === "..." ? <span className="tdots" aria-label="Typing"><span /><span /><span /></span> : chatTextParts(msg.content).map((part, index) => {
                      switch (part.kind) {
                        case "strong": return <strong key={index}>{part.text}</strong>;
                        case "emphasis": return <em key={index}>{part.text}</em>;
                        case "code": return <code key={index}>{part.text}</code>;
                        case "link": return <a key={index} href={part.href} style={{ color: "#2563EB" }}>{part.text}</a>;
                        case "break": return <br key={index} />;
                        default: return part.text;
                      }
                    })}
                  </div>
                  <span className="msg-time">{formatTime(msg.time instanceof Date ? msg.time : new Date(msg.time))}</span>
                  {msg.isError && msg.retryText && (
                    <button className="retry-btn" onClick={() => handleSend(msg.retryText)}>↺ Retry</button>
                  )}
                  {msg.form && !formDone && (
                    <form className="lead-inline tgs-form" onSubmit={submitInlineLead}>
                      <label className="lead-inline-label" htmlFor={`lead-service-${msg.id}`}>What do you need?</label>
                      <select id={`lead-service-${msg.id}`} name="service" required
                        defaultValue={guessLeadService(pathname, messages.filter(m => m.role === "user").map(m => m.content))}>
                        <option value="" disabled>Choose a service</option>
                        {LEAD_SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <label className="lead-inline-label" htmlFor={`lead-budget-${msg.id}`}>Monthly budget</label>
                      <select id={`lead-budget-${msg.id}`} name="budget" required defaultValue="">
                        <option value="" disabled>Choose a range</option>
                        {LEAD_BUDGETS.map(b => <option key={b.value} value={b.value}>{b.label}</option>)}
                      </select>
                      <label className="lead-inline-label" htmlFor={`lead-timeline-${msg.id}`}>When do you want to start?</label>
                      <select id={`lead-timeline-${msg.id}`} name="timeline" required defaultValue="">
                        <option value="" disabled>Choose a timeline</option>
                        {LEAD_TIMELINES.map(x => <option key={x} value={x}>{x}</option>)}
                      </select>
                      <label htmlFor={`lead-name-${msg.id}`}>Name *</label>
                      <input id={`lead-name-${msg.id}`} name="name" placeholder="Your name" required autoComplete="name" />
                      <label htmlFor={`lead-email-${msg.id}`}>Email address *</label>
                      <input id={`lead-email-${msg.id}`} name="email" type="email" placeholder="Email" required autoComplete="email" />
                      <label htmlFor={`lead-phone-${msg.id}`}>Phone / WhatsApp (optional)</label>
                      <input id={`lead-phone-${msg.id}`} name="phone" placeholder="Phone / WhatsApp (optional)" autoComplete="tel" />
                      <label htmlFor={`lead-website-${msg.id}`}>Website (optional)</label>
                      <input id={`lead-website-${msg.id}`} name="website" placeholder="Website (optional)" autoComplete="url" inputMode="url" />
                      {formErr && <span className="lead-inline-err" role="alert">{formErr}</span>}
                      <button type="submit" disabled={formBusy}>
                        {formBusy ? "Sending…" : "Send it over →"}
                      </button>
                    </form>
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

            {/* Lead saving */}
            {savingLead && (
              <div className="msg msg--bot">
                <MonicaAvatar outfit={outfit} />
                <div className="msg-body">
                  <div className="msg-bubble">
                    <span className="saving-dots">
                      <span className="saving-spinner" />
                      Saving your details securely…
                    </span>
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} style={{ height: 1 }} />
          </div>

          {/* Input + Footer */}
          <div className="chat-footer-wrap">
            <div className="chat-input-pill">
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
              {charsLeft <= 100 && (
                <span className="char-count" style={{ color: charsLeft <= 20 ? "#7C3AED" : "rgba(139,139,174,0.6)" }}>
                  {charsLeft}
                </span>
              )}
              <button
                className="chat-send"
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                aria-label="Send message"
              >
                {isLoading
                  ? <span className="send-spin" />
                  : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                }
              </button>
            </div>

            <div className="chat-foot">
              <span className="chat-foot-ai">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                GROQ AI
              </span>
              <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="chat-foot-wa">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      )}

      <style>{`
        /* Inline lead form — one interaction instead of a three-turn ask. */
        .lead-inline { display: flex; flex-direction: column; gap: 7px; margin-top: 9px;
          padding: 12px; border-radius: 12px; background: #F1F5F9; border: 1px solid #E2E8F0; }
        .lead-inline input { padding: 9px 11px; border-radius: 8px; border: 1px solid #CBD5E1;
          font-size: 13.5px; font-family: inherit; color: #0F172A; background: #FFFFFF; outline: none; }
        .lead-inline input:focus, .lead-inline select:focus { border-color: #2563EB; box-shadow: 0 0 0 3px rgba(37,99,235,.14); }
        .lead-inline select { padding: 9px 11px; border-radius: 8px; border: 1px solid #CBD5E1;
          font-size: 13.5px; font-family: inherit; color: #0F172A; background: #FFFFFF; outline: none; }
        .lead-inline-label { font-size: 12px; font-weight: 600; color: #334155; margin-top: 2px; }
        .lead-inline input::placeholder { color: #94A3B8; }
        .lead-inline button { margin-top: 2px; padding: 10px 12px; border: none; border-radius: 8px;
          background: #2563EB; color: #FFFFFF; font-weight: 600; font-size: 13.5px;
          font-family: inherit; cursor: pointer; }
        .lead-inline button:hover:not(:disabled) { background: #1D4ED8; }
        .lead-inline button:disabled { opacity: .6; cursor: default; }
        .lead-inline-err { color: #B91C1C; font-size: 12px; }

        /* ─── WhatsApp Float ─────────────────────────────────────────────── */
        .wa-float{position:fixed;bottom:96px;right:24px;z-index:9998;display:flex;align-items:center;gap:8px;background:#25D366;color:#fff;border-radius:50px;padding:11px 14px;text-decoration:none;font-size:.8rem;font-weight:600;box-shadow:0 4px 20px rgba(37,211,102,.4);transition:all .3s cubic-bezier(.34,1.56,.64,1);overflow:hidden;max-width:44px;}
        .wa-float:hover{max-width:180px;box-shadow:0 6px 28px rgba(37,211,102,.5);}
        .wa-label{white-space:nowrap;opacity:0;transition:opacity .2s .1s;font-size:.78rem;}
        .wa-float:hover .wa-label{opacity:1;}

        /* ─── Chat Toggle ────────────────────────────────────────────────── */
        .chat-toggle{position:fixed;bottom:24px;right:24px;z-index:9999;width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#4338CA,#2563EB);border:none;cursor:pointer;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 24px rgba(67,56,202,.55),0 0 0 0 rgba(37,99,235,.4);transition:transform .2s cubic-bezier(.34,1.56,.64,1),box-shadow .2s;}
        .chat-toggle:hover{transform:scale(1.1);box-shadow:0 6px 32px rgba(67,56,202,.65),0 0 0 0 rgba(37,99,235,.4);}
        .chat-toggle-ring{position:absolute;inset:-8px;border-radius:50%;border:2px solid rgba(37,99,235,.3);animation:chat-ring-out 2.5s ease-out infinite;}
        @keyframes chat-ring-out{0%{transform:scale(1);opacity:.6}100%{transform:scale(1.55);opacity:0}}
        .chat-badge{position:absolute;top:-5px;right:-5px;background:#7C3AED;color:#fff;width:20px;height:20px;border-radius:50%;font-size:.62rem;font-weight:800;display:flex;align-items:center;justify-content:center;border:2.5px solid #FFFFFF;animation:badge-pop .3s cubic-bezier(.34,1.56,.64,1);}
        @keyframes badge-pop{from{transform:scale(0)}to{transform:scale(1)}}

        /* ─── Panel ──────────────────────────────────────────────────────── */
        .chat-panel{position:fixed;bottom:96px;right:24px;z-index:9997;width:420px;max-height:min(610px, calc(100dvh - 112px));background:rgba(7,7,18,.97);border:1px solid rgba(37,99,235,.12);border-radius:24px;display:flex;flex-direction:column;box-shadow:0 24px 80px rgba(0,0,0,.7),0 0 0 1px rgba(15, 23, 42, .04),inset 0 1px 0 rgba(15, 23, 42, .06);backdrop-filter:blur(24px);animation:chat-slide-up .35s cubic-bezier(.34,1.56,.64,1);overflow:hidden;}
        @keyframes chat-slide-up{from{opacity:0;transform:translateY(20px) scale(.95)}to{opacity:1;transform:none}}

        /* ─── Header ─────────────────────────────────────────────────────── */
        .chat-hdr{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 12px;background:linear-gradient(180deg,rgba(67,56,202,.1) 0%,transparent 100%);border-bottom:1px solid rgba(15, 23, 42, .06);}
        .chat-hdr-left{display:flex;align-items:center;gap:11px;}
        .chat-av-wrap{position:relative;flex-shrink:0;}
        .chat-av{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#4338CA,#2563EB);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:.9rem;color:#fff;}
        .av-ring{position:absolute;inset:-3px;border-radius:50%;border:2px solid transparent;background:linear-gradient(rgba(7,7,18,0),rgba(7,7,18,0)) padding-box,linear-gradient(135deg,rgba(37,99,235,.7),rgba(67,56,202,.7)) border-box;animation:av-ring-pulse 3s ease-in-out infinite;}
        @keyframes av-ring-pulse{0%,100%{opacity:1}50%{opacity:.4}}
        .chat-hdr-info{display:flex;flex-direction:column;gap:1px;}
        .chat-hdr-name{font-weight:700;font-size:.88rem;color:#0F172A;display:flex;align-items:center;gap:6px;}
        .chat-hdr-badge{background:linear-gradient(135deg,#4338CA,#2563EB);color:#fff;font-size:.5rem;font-weight:800;padding:1px 6px;border-radius:100px;letter-spacing:.06em;}
        .chat-hdr-org{font-size:.68rem;color:rgba(139,139,174,.7);margin-bottom:2px;}
        .chat-hdr-status{font-size:.68rem;color:#475569;display:flex;align-items:center;gap:5px;}
        .dot{width:6px;height:6px;border-radius:50%;flex-shrink:0;}
        .dot--on{background:#2563EB;box-shadow:0 0 5px rgba(37,99,235,.8);animation:dot-blink 2.5s ease-in-out infinite;}
        @keyframes dot-blink{0%,100%{opacity:1}50%{opacity:.5}}
        .dot--off{background:#ff6060;}
        .chat-hdr-acts{display:flex;gap:2px;}
        .hdr-btn{background:transparent;border:none;cursor:pointer;color:rgba(139,139,174,.7);padding:6px 7px;border-radius:8px;transition:all .2s;display:flex;align-items:center;justify-content:center;}
        .hdr-btn:hover{background:rgba(255,255,255,.08);color:#F0F0FF;}
        .hdr-btn--close:hover{background:rgba(255,96,96,.12);color:#ff6060;}

        /* ─── Lead Progress ───────────────────────────────────────────────── */
        .lead-prog{padding:8px 16px 6px;background:rgba(67,56,202,.05);border-bottom:1px solid rgba(67,56,202,.1);}
        .lead-prog-track{height:3px;background:rgba(255,255,255,.1);border-radius:3px;overflow:hidden;margin-bottom:5px;}
        .lead-prog-fill{height:100%;background:linear-gradient(90deg,#4338CA,#2563EB);border-radius:3px;transition:width .4s cubic-bezier(.4,0,.2,1);}
        .lead-prog-label{display:flex;justify-content:space-between;font-size:.65rem;color:rgba(139,139,174,.65);}
        .lead-prog-step{color:rgba(37,99,235,.8);font-weight:600;}

        /* ─── Banners ─────────────────────────────────────────────────────── */
        .chat-banner{padding:6px 14px;font-size:.72rem;display:flex;align-items:center;gap:7px;}
        .chat-banner--warn{background:rgba(255,180,0,.07);color:#FFB400;border-bottom:1px solid rgba(255,180,0,.12);}
        .chat-banner--err{background:rgba(255,60,60,.07);color:#ff8080;border-bottom:1px solid rgba(255,60,60,.12);}
        .banner-x{background:transparent;border:none;cursor:pointer;color:inherit;font-size:.8rem;margin-left:auto;flex-shrink:0;}

        /* ─── Messages ───────────────────────────────────────────────────── */
        .chat-msgs{flex:1;min-height:0;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;}
        .chat-msgs::-webkit-scrollbar{width:3px;}
        .chat-msgs::-webkit-scrollbar-thumb{background:rgba(67,56,202,.25);border-radius:3px;}
        .msg{display:flex;gap:8px;align-items:flex-end;animation:msg-in .25s cubic-bezier(.4,0,.2,1) both;}
        @keyframes msg-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
        .msg--user{flex-direction:row-reverse;}
        .msg-av{width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#4338CA,#2563EB);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:.68rem;color:#fff;flex-shrink:0;}
        .msg-body{display:flex;flex-direction:column;gap:3px;max-width:78%;}
        .msg--user .msg-body{align-items:flex-end;}
        .msg-bubble{padding:10px 13px;border-radius:4px 16px 16px 16px;font-size:.84rem;line-height:1.65;word-break:break-word;background:rgba(255,255,255,.06);color:#E0E0F0;border:1px solid rgba(255,255,255,.09);border-left:3px solid rgba(37,99,235,.5);}
        .msg--user .msg-bubble{background:linear-gradient(135deg,#4338CA,#5518E6);color:#fff;border:none;border-radius:16px 4px 16px 16px;}
        .msg-bubble--err{border-color:rgba(255,60,60,.3)!important;background:rgba(255,60,60,.05)!important;}
        .msg-time{font-size:.62rem;color:rgba(139,139,174,.5);padding:0 3px;}
        .retry-btn{font-size:.68rem;color:#4338CA;background:transparent;border:1px solid rgba(67,56,202,.3);border-radius:4px;padding:2px 8px;cursor:pointer;margin-top:2px;}

        /* ─── Typing animation ───────────────────────────────────────────── */
        .msg-bubble--typing{min-width:50px;border-left-color:rgba(67,56,202,.4);}
        .tdots{display:flex;gap:4px;align-items:center;justify-content:center;height:14px;}
        .tdots span{width:5px;height:5px;border-radius:50%;background:#4338CA;animation:tdot 1.2s ease-in-out infinite;}
        .tdots span:nth-child(2){animation-delay:.18s;}
        .tdots span:nth-child(3){animation-delay:.36s;}
        @keyframes tdot{0%,80%,100%{transform:scale(.55);opacity:.35}40%{transform:scale(1);opacity:1}}

        /* ─── Saving dots ─────────────────────────────────────────────────── */
        .saving-dots{display:flex;align-items:center;gap:8px;}
        .saving-spinner{width:12px;height:12px;border:1.5px solid rgba(37,99,235,.2);border-top-color:#2563EB;border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0;}
        @keyframes spin{to{transform:rotate(360deg)}}

        /* ─── Quick replies ───────────────────────────────────────────────── */
        .qrs{display:flex;flex-wrap:wrap;gap:6px;padding:2px 0 4px;}
        .qr{max-width:100%;padding:6px 13px;border-radius:100px;font-size:.73rem;cursor:pointer;background:rgba(37,99,235,.05);color:rgba(37,99,235,.9);border:1px solid rgba(37,99,235,.2);transition:all .2s;white-space:normal;overflow-wrap:anywhere;}
        .qr:hover:not(:disabled){background:rgba(37,99,235,.12);border-color:rgba(37,99,235,.5);transform:translateY(-1px);}
        .qr:disabled{opacity:.45;cursor:not-allowed;}

        /* ─── Footer + Input ──────────────────────────────────────────────── */
        .chat-footer-wrap{padding:10px 12px 12px;border-top:1px solid rgba(255,255,255,.07);background:rgba(0,0,0,.2);}
        .chat-input-pill{display:flex;align-items:center;background:rgba(255,255,255,.06);border:1px solid rgba(67,56,202,.35);border-radius:100px;padding:5px 5px 5px 14px;gap:8px;transition:border-color .2s,box-shadow .2s;margin-bottom:8px;}
        .chat-input-pill:focus-within{border-color:rgba(37,99,235,.45);box-shadow:0 0 0 3px rgba(37,99,235,.06);}
        .chat-input{flex:1;background:transparent;border:none;outline:none;font-size:.84rem;color:#F0F0FF;min-width:0;}
        .chat-input::placeholder{color:rgba(139,139,174,.5);}
        .chat-input:disabled{opacity:.6;}
        .char-count{font-size:.62rem;flex-shrink:0;transition:color .2s;}
        .chat-send{width:34px;height:34px;border-radius:50%;border:none;background:linear-gradient(135deg,#4338CA,#2563EB);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .2s,opacity .2s;flex-shrink:0;}
        .chat-send:hover:not(:disabled){transform:scale(1.1);}
        .chat-send:disabled{opacity:.4;cursor:not-allowed;}
        .send-spin{width:13px;height:13px;border:1.5px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite;}

        .chat-foot{display:flex;align-items:center;justify-content:space-between;padding:0 2px;}
        .chat-foot-ai{display:flex;align-items:center;gap:4px;font-size:.62rem;color:rgba(37,99,235,.5);font-weight:700;}
        .chat-foot-wa{display:flex;align-items:center;gap:4px;font-size:.62rem;color:rgba(37,211,102,.7);text-decoration:none;font-weight:600;transition:color .2s;}
        .chat-foot-wa:hover{color:#25D366;}

        /* ─── Code in bubbles ─────────────────────────────────────────────── */
        .msg-bubble code{background:rgba(67,56,202,.15);border:1px solid rgba(67,56,202,.2);border-radius:4px;padding:1px 5px;font-size:.78rem;font-family:monospace;}

        /* ─── Mobile — must sit ABOVE the 64px MobileBottomNav ─────────── */
        @media(max-width:960px){
          /* chat-toggle: 64px nav + 12px gap = 76px from bottom */
          .chat-toggle{right:14px;bottom:calc(80px + env(safe-area-inset-bottom, 0px));width:52px;height:52px;}
          /* wa-float: above toggle (52px) + 8px gap = 140px */
          .wa-float{bottom:calc(144px + env(safe-area-inset-bottom, 0px));right:14px;max-width:44px;}
          .wa-label{display:none;}
          /* chat panel: above toggle + gap */
          .chat-panel{width:calc(100vw - 16px);right:8px;bottom:calc(144px + env(safe-area-inset-bottom, 0px));border-radius:18px;max-height:calc(100dvh - 160px - env(safe-area-inset-bottom, 0px));}
        }
        @media(max-width:480px){
          .chat-panel{width:calc(100vw - 16px);right:8px;bottom:calc(144px + env(safe-area-inset-bottom, 0px));border-radius:16px;max-height:calc(100dvh - 160px - env(safe-area-inset-bottom, 0px));}
        }
      `}</style>
    </>
  );
}

