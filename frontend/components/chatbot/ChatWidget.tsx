"use client";
import { useReducer, useId, useEffect, useRef, useCallback, useState } from "react";
import Image from "next/image";
import ProjectPlanner from "./ProjectPlanner";
import { MONICA_RESOURCE_PATHS, monicaFallbackAnswer, monicaInstantAnswer } from "@/lib/monica-answers.mjs";
import { monicaProjectSummary, type ProjectPlan } from "@/lib/monica-project-plan";
import { wardrobeForSession, type ActiveWardrobe, type MonicaOutfit } from "@/lib/chat-wardrobe";
import { OPEN_SITE_CHAT, WHATSAPP_URL as WA_LINK } from "@/lib/site-support";
import { getAttribution } from "@/lib/attribution";
import { usePathname } from "next/navigation";
import { chatbot } from "@/lib/api";
import TurnstileWidget, { TURNSTILE_ENABLED } from "@/components/common/TurnstileWidget";
import { hasAuditLeadReceipt } from "@/lib/audit-lead-receipt";
import { leadSubmissionKey } from "@/lib/lead-intake-key";
import { trackChatbotLead } from "@/lib/analytics";
import { chatTextParts } from "@/lib/chat-text";
import { LEAD_BUDGETS, LEAD_SERVICES } from "@/lib/cta";
import { LEAD_TIMELINES, conversationSummary, guessLeadService, isQualifiedLead } from "@/lib/chat-qualify";

const STORAGE_KEY = "tgs_chat_v2";
const WARDROBE_KEY = "tgs_chat_wardrobe_v1";
const MAX_STORED = 40;
const REQUEST_TIMEOUT_MS = 15000;
const SOUND_KEY = "tgs_chat_sound_v1";
const CONTACT_TEXT = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const STARTERS = [
  { label: "Get more leads", prompt: "How can I get more qualified leads for my business?" },
  { label: "Improve my website", prompt: "Where should I start with improving my website?" },
  { label: "Review my ads", prompt: "What would you check first in my Google Ads or Meta Ads?" },
  { label: "Automate a workflow", prompt: "Which business workflows could I automate?" },
];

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

// ─── Types ────────────────────────────────────────────────────────────────────
interface Message {
  id: string;
  role: "user" | "bot" | "system";
  content: string;
  time: Date;
  quickReplies?: string[];
  basic?: boolean;
  resource?: { href: string; label: string };
}

interface State {
  messages: Message[];
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  online: boolean;
  sessionId: string;
  unread: number;
  soundOn: boolean;
  formDone: boolean;
}

type Action =
  | { type: "ADD"; msg: Message }
  | { type: "OPEN"; v: boolean }
  | { type: "LOADING"; v: boolean }
  | { type: "ERROR"; v: string | null }
  | { type: "ONLINE"; v: boolean }
  | { type: "UNREAD"; v: number }
  | { type: "SOUND"; v: boolean }
  | { type: "RESET"; sessionId: string }
  | { type: "FORM_DONE" }
  | { type: "LOAD"; msgs: Message[]; sessionId?: string; formDone: boolean };

function mkMsg(role: Message["role"], content: string, extra: Partial<Message> = {}): Message {
  return { id: genId(), role, content, time: new Date(), ...extra };
}

const LEGACY_WELCOME = "Hey there! 👋 I'm **Alex** from TechGeekStudio — your AI growth consultant. Whether it's SEO, Google Ads, web design, or AI-assisted automation, I'm here to help. What's on your mind?";
const WELCOME: Message = mkMsg("bot",
  "Hi, I’m **Monica AI**. Tell me what you want to improve and we’ll figure out where to start."
);

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "ADD":           return { ...s, messages: [...s.messages, a.msg] };
    case "OPEN":      return { ...s, isOpen: a.v, unread: a.v ? 0 : s.unread };
    case "LOADING":   return { ...s, isLoading: a.v };
    case "ERROR":     return { ...s, error: a.v };
    case "ONLINE":    return { ...s, online: a.v };
    case "UNREAD":    return { ...s, unread: a.v };
    case "SOUND":     return { ...s, soundOn: a.v };
    case "FORM_DONE": return { ...s, formDone: true };
    case "RESET":     return { ...s, messages: [WELCOME], sessionId: a.sessionId, error: null, unread: 0, formDone: false };
    case "LOAD":      return { ...s, messages: a.msgs, sessionId: a.sessionId || s.sessionId, formDone: a.formDone };
    default:          return s;
  }
}

function buildHistory(msgs: Message[]): { role: "user" | "assistant"; content: string }[] {
  return msgs.filter(m => (m.role === "user" || m.role === "bot") && !m.basic && m.content !== "..." && !CONTACT_TEXT.test(m.content))
    .slice(-12)
    .map(m => ({ role: (m.role === "bot" ? "assistant" : "user") as "user" | "assistant", content: m.content.slice(0, 1900) }));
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
  const formSubmitLock = useRef(false);
  const panelId = useId();
  const launcherRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isOpenRef = useRef(false);
  const activeWardrobe = useRef<ActiveWardrobe | null>(null);
  const [outfit, setOutfit] = useState<MonicaOutfit>("cobalt");

  const [state, dispatch] = useReducer(reducer, {
    messages: [WELCOME],
    isOpen: false,
    isLoading: false,
    error: null,
    online: true,
    sessionId: safeLS.get("tgs_session") || genSession(),
    unread: 0,
    soundOn: false,
    formDone: false,
  });

  const { messages, isOpen, isLoading, error, online, sessionId, unread, soundOn, formDone } = state;
  const [footerVisible, setFooterVisible] = useState(false);
  const footerChatTrigger = useRef<HTMLElement | null>(null);
  const [suggestContact, setSuggestContact] = useState(false);
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [projectBrief, setProjectBrief] = useState<ProjectPlan | null>(null);
  const [plannerDraft, setPlannerDraft] = useState<ProjectPlan | null>(null);
  const plannerButton = useRef<HTMLButtonElement>(null);
  const plannerSlot = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState("");

  // One-shot inline capture form (replaces the 3-turn conversational capture).
  const [formShown, setFormShown] = useState(false);
  const [formBusy, setFormBusy] = useState(false);
  const [formErr, setFormErr] = useState("");
  const [leadTurnstileToken, setLeadTurnstileToken] = useState("");
  const [leadChallengeAttempt, setLeadChallengeAttempt] = useState(0);
  const leadAttempt = useRef<{ signature: string; key: string } | null>(null);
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
      isOpenRef.current = true;
      dispatch({ type: "OPEN", v: true });
    }
    window.addEventListener(OPEN_SITE_CHAT, openFromFooter);
    return () => {
      observer?.disconnect();
      window.removeEventListener(OPEN_SITE_CHAT, openFromFooter);
    };
  }, [pathname]);

  function closeChat() {
    setLeadTurnstileToken("");
    isOpenRef.current = false;
    dispatch({ type: "OPEN", v: false });
    (footerChatTrigger.current ?? launcherRef.current)?.focus({ preventScroll: true });
    footerChatTrigger.current = null;
  }

  // ── Restore from localStorage ──
  useEffect(() => {
    try {
      const saved = safeLS.getJSON<{ messages?: (Partial<Message> & { form?: boolean })[]; sessionId?: string; formDone?: boolean }>(STORAGE_KEY, {});
      if (Array.isArray(saved.messages) && saved.messages.length > 0) {
        const loaded = saved.messages
          .filter(m => (m?.role === "user" || m?.role === "bot") && typeof m.content === "string" && m.content !== "..." && !m.form)
          .map(m => {
            const time = new Date(String(m.time ?? ""));
            return { ...mkMsg(m.role as Message["role"], m.role === "bot" && m.content === LEGACY_WELCOME ? WELCOME.content : m.content as string),
              id: m.id || genId(), time: Number.isNaN(time.valueOf()) ? new Date() : time,
              quickReplies: Array.isArray(m.quickReplies) ? m.quickReplies.filter(q => typeof q === "string") : undefined, basic: m.basic === true,
              resource: m.resource && MONICA_RESOURCE_PATHS.includes(m.resource.href) && typeof m.resource.label === "string" ? m.resource : undefined };
          })
          .slice(-MAX_STORED);
        if (loaded.length > 0) dispatch({ type: "LOAD", msgs: loaded, sessionId: saved.sessionId, formDone: saved.formDone === true });
      }
      if (saved.sessionId) safeLS.set("tgs_session", saved.sessionId);
      dispatch({ type: "SOUND", v: safeLS.get(SOUND_KEY) === "on" });
    } catch { /* ignore */ }
  }, []);

  // ── Persist messages ──
  useEffect(() => {
    if (messages.length <= 1 && !formDone) return;
    safeLS.setJSON(STORAGE_KEY, {
      messages: messages.slice(-MAX_STORED).map(m => ({ ...m, time: (m.time instanceof Date ? m.time : new Date()).toISOString() })),
      sessionId, formDone,
    });
  }, [messages, sessionId, formDone]);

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

  // Avoid moving the page or opening the mobile keyboard on launch.
  useEffect(() => {
    if (isOpen) closeRef.current?.focus({ preventScroll: true });
  }, [isOpen]);
  useEffect(() => {
    const area = bottomRef.current?.parentElement;
    if (area && isOpen && !plannerOpen) area.scrollTop = area.scrollHeight;
  }, [messages, isLoading, isOpen, plannerOpen]);

  useEffect(() => () => abortCtrl.current?.abort(), []);

  function toggleSound() {
    safeLS.set(SOUND_KEY, soundOn ? "off" : "on");
    dispatch({ type: "SOUND", v: !soundOn });
  }

  function showPlanner() {
    setPlannerOpen(true);
    requestAnimationFrame(() => plannerSlot.current?.scrollIntoView?.({ block: "start" }));
  }

  function closePlanner() {
    setPlannerOpen(false);
    requestAnimationFrame(() => plannerButton.current?.focus({ preventScroll: true }));
  }

  function openContact() {
    setPlannerOpen(false);
    setFormShown(true);
    setFormErr("");
    requestAnimationFrame(() => {
      const control = formRef.current?.querySelector<HTMLElement>("select");
      control?.focus({ preventScroll: true });
      formRef.current?.scrollIntoView?.({ block: "nearest" });
    });
  }

  function stopReply() {
    const controller = abortCtrl.current;
    abortCtrl.current = null;
    controller?.abort();
    dispatch({ type: "LOADING", v: false });
    dispatch({ type: "ERROR", v: "Stopped waiting for that reply. You can send another question." });
    inputRef.current?.focus({ preventScroll: true });
  }

  // A chat POST can be saved by the server even if the connection drops.
  // Send one request per turn and never automatically replay it.
  const sendToAI = useCallback(async (text: string) => {
    if (abortCtrl.current) return;
    const instant = monicaInstantAnswer(text);
    if (instant) {
      dispatch({ type: "ADD", msg: mkMsg("bot", instant.content, instant) });
      if (soundOn && isOpenRef.current) playBeep();
      return;
    }
    const guide = () => {
      const reply = monicaFallbackAnswer(text, messages.filter(m => m.role === "user").map(m => m.content));
      dispatch({ type: "ADD", msg: mkMsg("bot", reply.content, { ...reply, basic: true }) });
    };
    if (!online) { guide(); return; }
    const controller = new AbortController();
    abortCtrl.current = controller;
    const deadline = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    dispatch({ type: "LOADING", v: true });
    try {
      const data = await chatbot.message({
        message: text, session_id: sessionId,
        page_url: (window.location.origin + (pathname || "/")).slice(0, 500),
        history: buildHistory(messages),
      }, controller.signal);
      if (abortCtrl.current !== controller) return;
      if (controller.signal.aborted) { guide(); return; }
      const reply = typeof data?.reply === "string" ? data.reply.trim() : "";
      if (!reply || /having a little hiccup|credit balance|service (?:is )?unavailable|providers? (?:are |is )?unavailable/i.test(reply)) { guide(); return; }
      const quickReplies = Array.isArray(data?.quick_replies)
        ? [...new Set(data.quick_replies.filter(q => typeof q === "string").map(q => q.trim()).filter(Boolean))]
          .filter(q => q.length <= 90).slice(0, 3)
        : [];
      dispatch({ type: "ADD", msg: mkMsg("bot", reply, { quickReplies }) });
      if (data.lead_captured) { dispatch({ type: "FORM_DONE" }); setSuggestContact(false); }
      else if (data.capture) setSuggestContact(true);
      if (soundOn && isOpenRef.current) playBeep();
      if (!isOpenRef.current) dispatch({ type: "UNREAD", v: 1 });
    } catch {
      if (abortCtrl.current === controller) {
        guide();
        if (!isOpenRef.current) dispatch({ type: "UNREAD", v: 1 });
      }
    } finally {
      clearTimeout(deadline);
      if (abortCtrl.current === controller) {
        abortCtrl.current = null;
        dispatch({ type: "LOADING", v: false });
      }
    }
  }, [messages, online, pathname, sessionId, soundOn]);

  // ── Inline lead form ────────────────────────────────────────────────────────
  const submitInlineLead = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (formSubmitLock.current || formDone) return;
    if (TURNSTILE_ENABLED && !leadTurnstileToken) {
      setFormErr("Complete the verification before sending.");
      return;
    }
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

    formSubmitLock.current = true;
    setFormBusy(true);
    setFormErr("");
    try {
      const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "https://techgeekstudio.com";
      const enquiry = {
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
            projectBrief ? "Visitor-approved project brief:\n" + monicaProjectSummary(projectBrief) : "",
            `Session: ${sessionId}`,
          ].filter(Boolean).join("\n"),
        };
      const res = await fetch(`${BACKEND}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({ ...getAttribution(), ...enquiry, turnstile_token: leadTurnstileToken || undefined, submission_key: leadSubmissionKey(leadAttempt, enquiry) }),
      });
      // Check the response. Reporting success on a 422 is how the exit-intent
      // popup quietly lost leads for weeks.
      const receipt = await res.json().catch(() => null);
      if (!res.ok || !hasAuditLeadReceipt(receipt)) throw new Error("Unconfirmed enquiry receipt");

      dispatch({ type: "FORM_DONE" });
      requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
      if (receipt.is_test === false && receipt.replayed !== true) {
        try { trackChatbotLead(qualified); } catch { /* analytics cannot undo a saved lead */ }
      }
      dispatch({ type: "ADD", msg: mkMsg("bot",
        `Thanks, ${name.split(" ")[0]}. Your enquiry was sent to TechGeekStudio. You can keep chatting here while the team reviews it.`,
        { quickReplies: ["What do you charge?", "How long does SEO take?", "See your work"] },
      )});
    } catch {
      setLeadTurnstileToken("");
      setLeadChallengeAttempt(n => n + 1);
      setFormErr("Could not confirm your enquiry. You can retry it or email hello@techgeekstudio.com.");
    } finally {
      formSubmitLock.current = false;
      setFormBusy(false);
    }
  }, [sessionId, messages, pathname, formDone, projectBrief, leadTurnstileToken]);

  function handleSend(text?: string) {
    const msg = (text ?? input).trim();
    if (!msg || abortCtrl.current || isLoading) return;
    dispatch({ type: "ERROR", v: null });
    if (CONTACT_TEXT.test(msg)) {
      // The legacy chat endpoint automatically extracts addresses. Only send
      // contact details when the visitor explicitly submits a lead form.
      setInput("");
      if (formDone) {
        dispatch({ type: "ERROR", v: "You already sent an enquiry. Please keep contact details out of chat." });
      } else {
        openContact();
        dispatch({ type: "ERROR", v: "Use the enquiry form to share your email. It wasn’t sent in chat." });
      }
      return;
    }
    setInput("");
    if (/^(get (a |custom )?quote|request (a )?callback|contact (the|our) team|book (a )?(call|demo)|ask our team)[.!?]?$/i.test(msg)) {
      if (!formDone) openContact();
      else dispatch({ type: "ERROR", v: "Your enquiry has already been sent." });
      return;
    }
    if (/^(whatsapp now|open whatsapp)[.!?]?$/i.test(msg)) {
      window.open(WA_LINK, "_blank", "noopener,noreferrer");
      return;
    }
    dispatch({ type: "ADD", msg: mkMsg("user", msg) });
    void sendToAI(msg);
  }

  // ── Clear chat ───────────────────────────────────────────────────────────────
  const clearChat = useCallback(() => {
    if (isLoading || formBusy) return;
    if ((messages.length > 1 || formShown || plannerOpen || plannerDraft || input.trim()) &&
      !confirm("Start a new chat? This clears the conversation shown on this device.")) return;
    setSuggestContact(false);
    setPlannerOpen(false);
    setProjectBrief(null);
    setPlannerDraft(null);
    setLeadTurnstileToken("");
    leadAttempt.current = null;
    setFormShown(false);
    setFormErr("");
    setInput("");
    const ns = genSession();
    safeLS.remove(STORAGE_KEY);
    safeLS.set("tgs_session", ns);
    dispatch({ type: "RESET", sessionId: ns });
  }, [isLoading, formBusy, messages.length, formShown, plannerOpen, plannerDraft, input]);

  // ── Last quick replies ───────────────────────────────────────────────────────
  const last = messages[messages.length - 1];
  const lastQRs = !isLoading && last?.role === "bot" ? last.quickReplies ?? [] : [];
  const welcomeOnly = messages.length === 1 && !isLoading && !formShown && !plannerOpen;
  const isProperty = /property-(management|maintenance)/.test(pathname ?? "");
  const isMaintenance = (pathname ?? "").includes("property-maintenance");
  const usdTopic = isProperty ? (isMaintenance ? "us-property-maintenance" : "us-property-management") : "us-business";
  const starters = isProperty ? [
    isMaintenance ? { label: "Win maintenance contracts", prompt: "How can a U.S. property maintenance company get more commercial enquiries?" }
      : { label: "Get more owner enquiries", prompt: "How can a U.S. property management company get more owner enquiries without attracting tenant requests?" },
    ...STARTERS.slice(1),
  ] : STARTERS;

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
      <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="wa-float" data-footer-visible={footerVisible || isOpen} hidden={isOpen} aria-label="Chat on WhatsApp">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
        <span className="wa-label">WhatsApp Us</span>
      </a>

      {/* ── Chat Toggle Button ── */}
      <button
        ref={launcherRef}
        className="chat-toggle"
        data-footer-visible={footerVisible && !isOpen}
        onClick={() => {
          if (isOpen) closeChat();
          else { isOpenRef.current = true; dispatch({ type: "OPEN", v: true }); }
        }}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        aria-label={isOpen ? "Close chat" : "Open chat"}
      >
        {!isOpen && unread > 0 && <span className="chat-badge">{unread > 9 ? "9+" : unread}</span>}
        {isOpen
          ? <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          : <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        }
      </button>

      {/* ── Chat Panel ── */}
      {isOpen && (
        <div ref={panelRef} id={panelId} className="chat-panel monica-chat" role="dialog" aria-label="Chat with Monica AI"
          onKeyDown={e => { if (e.key === "Escape") { e.stopPropagation(); closeChat(); } }}>

          {/* Header */}
          <div className="chat-hdr">
            <div className="chat-hdr-left">
              <div className="chat-av-wrap">
                <MonicaAvatar outfit={outfit} header />
              </div>
              <div className="chat-hdr-info">
                <div className="chat-hdr-name">Monica <span className="chat-hdr-badge">AI</span></div>
                <div className="chat-hdr-org">TechGeekStudio</div>
                <div className="chat-hdr-status">
                  <span className={`dot ${online ? "dot--on" : "dot--off"}`} />
                  <span>{online ? "Website assistant" : "Offline · basic guidance"}</span>
                </div>
              </div>
            </div>
            <div className="chat-hdr-acts">
              <button onClick={toggleSound} aria-label="Reply sound" aria-pressed={soundOn} title={soundOn ? "Mute replies" : "Turn on reply sound"} className="hdr-btn">
                {soundOn
                  ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                  : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
                }
              </button>
              <button onClick={clearChat} title="New conversation" aria-label="New conversation" disabled={isLoading || formBusy} className="hdr-btn">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
              </button>
              <button ref={closeRef} onClick={closeChat} aria-label="Close conversation panel" title="Close" className="hdr-btn hdr-btn--close">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          </div>

          {/* Banners */}
          {!online && (
            <div className="chat-banner chat-banner--warn">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 6s3-4 11-4 11 4 11 4"/><path d="M5 10s2.5-3 7-3 7 3 7 3"/><path d="M9 14s1.5-2 3-2 3 2 3 2"/><circle cx="12" cy="18" r="1"/></svg>
              You’re offline. Monica can still offer basic guidance.
            </div>
          )}
          {error && (
            <div className="chat-banner chat-banner--err" role="status">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {error}
              <button onClick={() => dispatch({ type: "ERROR", v: null })} className="banner-x" aria-label="Dismiss notice">✕</button>
            </div>
          )}

          {/* Messages */}
          <div className="chat-msgs">
            {welcomeOnly && <div className="monica-intro"><span>THE STUDIO DESK</span><strong>What are we working on?</strong></div>}
            <div className="chat-transcript" hidden={plannerOpen} role="log" aria-label="Conversation" aria-live="polite">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`msg msg--${msg.role}`}
              >
                {msg.role === "bot" && (
                  <MonicaAvatar outfit={outfit} />
                )}
                <div className="msg-body">
                  <div className="msg-bubble">
                    <span className="monica-sr">{msg.role === "user" ? "You: " : "Monica AI: "}</span>
                    {msg.basic && <span className="monica-basic">Studio guidance · Live reply unavailable</span>}
                    {chatTextParts(msg.content).map((part, index) => {
                      switch (part.kind) {
                        case "strong": return <strong key={index}>{part.text}</strong>;
                        case "emphasis": return <em key={index}>{part.text}</em>;
                        case "code": return <code key={index}>{part.text}</code>;
                        case "link": return <a key={index} href={part.href} >{part.text}</a>;
                        case "break": return <br key={index} />;
                        default: return part.text;
                      }
                    })}
                  </div>
                  <span className="msg-time">{formatTime(msg.time instanceof Date ? msg.time : new Date(msg.time))}</span>
                  {msg.resource && <a className="monica-resource" href={msg.resource.href}>{msg.resource.label} <span aria-hidden="true">↗</span></a>}
                </div>
              </div>
            ))}
            </div>

            {isLoading && !plannerOpen && <div className="monica-wait" role="status"><span className="tdots" aria-hidden="true"><span/><span/><span/></span> Monica is working on a reply…</div>}
            {welcomeOnly && <div className="monica-starters" aria-label="Suggested questions">
              {starters.map(({ label, prompt }) => <button key={label} className="qr" onClick={() => handleSend(prompt)}>{label}<span aria-hidden="true">↗</span></button>)}
            </div>}
            {!plannerOpen && !welcomeOnly && lastQRs.length > 0 && <div className="qrs" aria-label="Suggested follow-ups">
              {lastQRs.map(qr => <button key={qr} className="qr" onClick={() => handleSend(qr)}>{qr}</button>)}
            </div>}
            {suggestContact && !plannerOpen && !formShown && !formDone && <p className="monica-handoff">Want a tailored recommendation? Choose <strong>Ask our team</strong>.</p>}
            {plannerOpen && <div ref={plannerSlot}>
              <ProjectPlanner pathname={pathname || "/"} previous={plannerDraft} canAttach={!formDone} onReview={setPlannerDraft}
                onClose={closePlanner} onAttach={brief => { setProjectBrief(brief); openContact(); }} />
            </div>}
            {formShown && !formDone && (
                    <form ref={formRef} className="lead-inline tgs-form" aria-label="Enquiry for TechGeekStudio" onSubmit={submitInlineLead}>
                      <div className="monica-form-title"><strong>Ask our team</strong><button type="button" aria-label="Hide enquiry form" disabled={formBusy} onClick={() => {
                        setLeadTurnstileToken("");
                        setFormShown(false);
                        requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>(".monica-team")?.focus({ preventScroll: true }));
                      }}>Close</button></div>
                      <p>We’ll send your details and a short summary of this chat to TechGeekStudio.</p>
                      <a className="monica-resource" href={`/contact/?topic=${usdTopic}&request=usd-quote`}>Request a quote in USD <span aria-hidden="true">↗</span></a>
                      {projectBrief && <div className="monica-brief-attached">
                        <span><strong>Brief attached:</strong> {projectBrief.title}</span>
                        <button className="monica-plan-secondary" type="button" onClick={() => setProjectBrief(null)}>Remove brief</button>
                      </div>}
                      <label className="lead-inline-label" htmlFor={`lead-service-${panelId}`}>What do you need?</label>
                      <select id={`lead-service-${panelId}`} name="service" required
                        defaultValue={projectBrief?.service || guessLeadService(pathname, messages.filter(m => m.role === "user").map(m => m.content))}>
                        <option value="" disabled>Choose a service</option>
                        {LEAD_SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <label className="lead-inline-label" htmlFor={`lead-budget-${panelId}`}>Budget range</label>
                      <select id={`lead-budget-${panelId}`} name="budget" required defaultValue="">
                        <option value="" disabled>Choose a range</option>
                        {LEAD_BUDGETS.map(b => <option key={b.value} value={b.value}>{b.label}</option>)}
                      </select>
                      <label className="lead-inline-label" htmlFor={`lead-timeline-${panelId}`}>When do you want to start?</label>
                      <select id={`lead-timeline-${panelId}`} name="timeline" required defaultValue={projectBrief?.timeline || ""}>
                        <option value="" disabled>Choose a timeline</option>
                        {LEAD_TIMELINES.map(x => <option key={x} value={x}>{x}</option>)}
                      </select>
                      <label htmlFor={`lead-name-${panelId}`}>Name *</label>
                      <input id={`lead-name-${panelId}`} name="name" placeholder="Your name" required autoComplete="name" />
                      <label htmlFor={`lead-email-${panelId}`}>Email address *</label>
                      <input id={`lead-email-${panelId}`} name="email" type="email" placeholder="Email" required autoComplete="email" />
                      <label htmlFor={`lead-phone-${panelId}`}>Phone / WhatsApp (optional)</label>
                      <input id={`lead-phone-${panelId}`} name="phone" placeholder="Phone / WhatsApp (optional)" autoComplete="tel" />
                      <label htmlFor={`lead-website-${panelId}`}>Website (optional)</label>
                      <input id={`lead-website-${panelId}`} name="website" placeholder="Website (optional)" autoComplete="url" inputMode="url" />
                      <TurnstileWidget key={leadChallengeAttempt} onToken={setLeadTurnstileToken} />
                      {TURNSTILE_ENABLED && !leadTurnstileToken && <span role="status">Complete the verification to send your enquiry.</span>}
                      {formErr && <span className="lead-inline-err" role="alert">{formErr}</span>}
                      <button type="submit" disabled={formBusy || (TURNSTILE_ENABLED && !leadTurnstileToken)}>
                        {formBusy ? "Sending…" : "Send enquiry"}
                      </button>
                    </form>
            )}
            <div ref={bottomRef} style={{ height: 1 }} />
          </div>

          {/* Input + Footer */}
          <div className="chat-footer-wrap">
            <div className="chat-input-pill" hidden={plannerOpen}>
              <input
                ref={inputRef}
                className="chat-input"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); handleSend(); } }}
                placeholder="Type your question…"
                aria-label="Message Monica AI"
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
                onClick={() => isLoading ? stopReply() : handleSend()}
                disabled={!isLoading && !input.trim()}
                aria-label={isLoading ? "Stop waiting for reply" : "Send message"}
              >
                {isLoading
                  ? <span className="monica-stop" aria-hidden="true" />
                  : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                }
              </button>
            </div>

            <div className="chat-foot">
              {formDone ? <span className="monica-sent">Enquiry sent</span>
                : <button className="monica-team" type="button" onClick={openContact}>Ask our team</button>}
              {(!formShown || formDone) && <button ref={plannerButton} className="monica-team" type="button"
                aria-expanded={plannerOpen} onClick={plannerOpen ? closePlanner : showPlanner}>Plan a project</button>}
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
        .wa-float[hidden]{display:none;}
        .wa-float:hover{max-width:180px;box-shadow:0 6px 28px rgba(37,211,102,.5);}
        .wa-label{white-space:nowrap;opacity:0;transition:opacity .2s .1s;font-size:.78rem;}
        .wa-float:hover .wa-label{opacity:1;}

        /* ─── Chat Toggle ────────────────────────────────────────────────── */
        .chat-toggle{position:fixed;bottom:24px;right:24px;z-index:9999;width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#4338CA,#2563EB);border:none;cursor:pointer;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 24px rgba(67,56,202,.55),0 0 0 0 rgba(37,99,235,.4);transition:transform .2s cubic-bezier(.34,1.56,.64,1),box-shadow .2s;}
        .chat-toggle:hover{transform:scale(1.1);box-shadow:0 6px 32px rgba(67,56,202,.65),0 0 0 0 rgba(37,99,235,.4);}
        .chat-badge{position:absolute;top:-5px;right:-5px;background:#7C3AED;color:#fff;width:20px;height:20px;border-radius:50%;font-size:.62rem;font-weight:800;display:flex;align-items:center;justify-content:center;border:2.5px solid #FFFFFF;animation:badge-pop .3s cubic-bezier(.34,1.56,.64,1);}
        @keyframes badge-pop{from{transform:scale(0)}to{transform:scale(1)}}

        .monica-chat{--mc-ink:#101828;--mc-muted:#475467;--mc-action:#1747BC;--mc-rule:#D0D5DD;
          position:fixed;bottom:96px;right:24px;z-index:9997;width:min(424px,calc(100vw - 24px));
          height:min(620px,calc(100dvh - 112px));max-height:calc(100dvh - 112px);
          display:flex;flex-direction:column;overflow:hidden;border:1px solid #C9D5E6;border-radius:22px;
          background:#F6F8FC;color:var(--mc-ink);box-shadow:0 18px 68px rgba(16,24,40,.19),0 3px 12px rgba(16,24,40,.08);
          font-size:14px;line-height:1.45;animation:monica-in .18s ease-out;}
        @keyframes monica-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
        .monica-chat, .monica-chat *, .monica-chat *::before, .monica-chat *::after{box-sizing:border-box;}
        .monica-chat :is(button,a,input,select):focus-visible,.chat-toggle:focus-visible{
          outline:2px solid #1747BC;outline-offset:2px;}
        .monica-chat button{font-family:inherit;}
        .chat-toggle{background:#1747BC;border:2px solid #fff;box-shadow:0 6px 20px rgba(16,24,40,.26);}
        .chat-toggle:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(16,24,40,.3);}
        .chat-toggle .chat-av{width:44px;height:44px;border:0;}
        .chat-hdr{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:12px 12px 12px 16px;
          background:#fff;border-bottom:1px solid #E0E7F1;flex-shrink:0;}
        .chat-hdr-left{display:flex;align-items:center;gap:10px;min-width:0;}
        .chat-av-wrap,.chat-av,.msg-av{flex-shrink:0;}
        .chat-av,.msg-av{overflow:hidden;border-radius:50%;background:#233C69;}
        .chat-av{width:44px;height:44px;border:1px solid #D0D5DD;}
        .msg-av{width:26px;height:26px;}
        .chat-hdr-info{min-width:0;}
        .chat-hdr-name{font-weight:740;font-size:16px;line-height:1.2;display:flex;align-items:center;gap:6px;}
        .chat-hdr-badge{font-size:10px;color:#1747BC;background:#E9EFFD;font-weight:800;border-radius:5px;padding:2px 5px;}
        .chat-hdr-org{font-size:12px;font-weight:600;color:var(--mc-muted);margin-top:2px;}
        .chat-hdr-status{font-size:11px;color:var(--mc-muted);display:flex;align-items:center;gap:5px;line-height:1.35;}
        .dot{width:5px;height:5px;border-radius:50%;flex-shrink:0;background:#667085;}
        .dot--off{background:#A34B0A;}
        .chat-hdr-acts{display:flex;align-items:center;gap:2px;flex-shrink:0;}
        .hdr-btn{width:44px;height:44px;display:grid;place-items:center;background:transparent;border:0;border-radius:8px;color:#344054;cursor:pointer;}
        .hdr-btn:hover,.hdr-btn[aria-pressed=true]{color:#1747BC;background:#EDF2FD;}
        .hdr-btn:disabled{opacity:.45;cursor:default;}
        .chat-banner{display:flex;align-items:center;gap:7px;padding:7px 12px;font-size:12px;flex-shrink:0;}
        .chat-banner svg{flex-shrink:0;}
        .chat-banner--warn{background:#FFF3D9;color:#71460B;}
        .chat-banner--err{background:#FDEDEA;color:#8D2118;}
        .banner-x{margin-left:auto;border:0;color:inherit;background:transparent;min-width:44px;min-height:36px;cursor:pointer;}
        .chat-msgs{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:14px 15px;display:flex;flex-direction:column;gap:12px;}
        .monica-intro{padding:4px 0 0;display:grid;gap:4px;}
        .monica-intro span{font-size:10px;font-weight:750;letter-spacing:.13em;color:#1747BC;}
        .monica-intro strong{font-size:clamp(19px,4.5vw,23px);line-height:1.2;letter-spacing:-.035em;}
        .chat-transcript{display:grid;gap:12px;}
        .msg{display:flex;align-items:flex-end;gap:7px;min-width:0;}
        .msg--user{flex-direction:row-reverse;}
        .msg-body{display:flex;flex-direction:column;gap:3px;max-width:89%;min-width:0;}
        .msg--user .msg-body{align-items:flex-end;max-width:84%;}
        .msg-bubble{font-size:14px;line-height:1.55;overflow-wrap:anywhere;padding:9px 11px;border-radius:12px 12px 12px 4px;
          background:#fff;border:1px solid #DBE3F0;color:#172338;}
        .msg--user .msg-bubble{background:#1747BC;color:#FFF;border-color:#1747BC;border-radius:12px 12px 4px 12px;}
        .msg-bubble a{color:#1747BC;text-decoration:underline;}
        .msg--user .msg-bubble a{color:#fff;}
        .msg-bubble code{font-size:.9em;background:rgba(101,120,176,.14);border-radius:3px;padding:1px 3px;}
        .msg-time{font-size:10px;color:#566379;padding-inline:2px;}
        .monica-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;}
        .monica-basic{display:block;color:#71460B;font-size:11px;font-weight:750;margin-bottom:4px;}
        .monica-resource{display:flex;align-items:center;gap:7px;min-height:44px;color:#1747BC;font-weight:680;text-underline-offset:3px;}
        .monica-wait{display:flex;align-items:center;gap:8px;color:var(--mc-muted);font-size:12px;}
        .tdots{display:flex;gap:3px;}
        .tdots span{width:4px;height:4px;border-radius:50%;background:#1747BC;animation:monica-dot .8s alternate infinite;}
        .tdots span:nth-child(2){animation-delay:.15s}.tdots span:nth-child(3){animation-delay:.3s}
        @keyframes monica-dot{to{opacity:.35}}
        .monica-starters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;}
        .qrs{display:flex;flex-wrap:wrap;gap:6px;}
        .monica-chat .qr{display:flex;gap:6px;align-items:center;justify-content:space-between;text-align:left;min-height:44px;
          background:#fff;color:#1747BC;border:1px solid #B9C9E6;border-radius:10px;font-size:12px;font-weight:650;
          padding:6px 9px;cursor:pointer;max-width:100%;overflow-wrap:anywhere;}
        .monica-chat .qr:hover{background:#EDF2FD;border-color:#6380C3;}
        .monica-handoff{font-size:12px;color:#344054;background:#EBF1FD;padding:8px 10px;border-radius:8px;margin:0;}
        .chat-footer-wrap{background:#FFF;border-top:1px solid #DCE4F1;padding:9px 12px 5px;flex-shrink:0;}
        .chat-input-pill{display:flex;align-items:center;border:1px solid #77869B;border-radius:12px;padding:3px 4px 3px 10px;gap:6px;}
        .chat-input-pill:focus-within{border-color:#1747BC;box-shadow:0 0 0 2px #D8E3FF;}
        .monica-chat .chat-input{flex:1;min-width:0;min-height:42px;border:0;background:transparent;color:#101828;font-size:16px;padding:0;outline:none;}
        .monica-chat .chat-input::placeholder{color:#566379;}
        .char-count{font-size:11px;flex-shrink:0;}
        .chat-send{width:44px;height:44px;border-radius:9px;border:0;background:#1747BC;color:#fff;cursor:pointer;display:grid;place-items:center;flex-shrink:0;}
        .chat-send:hover:not(:disabled){background:#103896;}
        .chat-send:disabled{background:#E6EBF5;color:#566379;cursor:default;}
        .monica-stop{width:12px;height:12px;border-radius:2px;background:currentColor;}
        .chat-foot{display:flex;align-items:center;justify-content:space-between;gap:6px;}
        .monica-team,.chat-foot-wa,.monica-sent{display:inline-flex;align-items:center;gap:5px;min-height:44px;font-size:12px;font-weight:700;}
        .monica-team{border:0;background:none;color:#1747BC;padding:0 2px;cursor:pointer;}
        .chat-foot-wa{color:#13623B;text-decoration:none;padding:0 2px;}
        .chat-foot-wa:hover,.monica-team:hover{text-decoration:underline;}
        .monica-sent{color:#13623B;}
        .monica-form-title{display:flex;align-items:center;justify-content:space-between;gap:8px;}
        .monica-chat .monica-form-title button{margin:0;padding:0 4px;background:transparent;color:#1747BC;min-height:44px;}
        .monica-chat .monica-form-title button:hover:not(:disabled){background:#EDF2FD;}
        .monica-chat .lead-inline{margin:0;background:#fff;}
        .monica-chat .lead-inline p{margin:0 0 5px;font-size:12px;color:#475467;}
        .monica-chat .lead-inline label{color:#344054;font-size:12px;font-weight:650;}
        .monica-chat .lead-inline :is(select,input){min-height:44px;font-size:16px;border-color:#77869B;min-width:0;width:100%;}
        .monica-chat .lead-inline input::placeholder{color:#566379;}
        .monica-chat .lead-inline button[type=submit]{min-height:44px;background:#1747BC;}
        .monica-chat .lead-inline button[type=submit]:hover:not(:disabled){background:#103896;}
        .monica-chat :is(.chat-transcript,.chat-input-pill)[hidden]{display:none;}
        .monica-plan{background:#fff;border:1px solid #D2DCEC;border-radius:12px;padding:12px;display:grid;gap:10px;scroll-margin:10px;overflow-wrap:anywhere;}
        .monica-plan-top{display:flex;align-items:center;justify-content:space-between;gap:7px;}
        .monica-plan-top span{font-size:10px;letter-spacing:.11em;color:#1747BC;font-weight:750;}
        .monica-plan h3{font-size:17px;line-height:1.25;margin:0;letter-spacing:-.02em;}
        .monica-plan h3:focus{outline:none;}
        .monica-plan p{font-size:13px;line-height:1.45;color:#344054;margin:0;}
        .monica-plan label{font-size:12px;color:#344054;font-weight:700;}
        .monica-plan .monica-plan-note,[role=status].monica-plan-status{font-size:12px;color:#475467;}
        .monica-plan-choices{display:grid;gap:6px;}
        .monica-plan-choices button{display:flex;align-items:center;gap:9px;text-align:left;color:#1747BC;background:#F3F6FD;border:1px solid #C2D1EC;border-radius:8px;min-height:44px;padding:8px;font-size:13px;font-weight:680;cursor:pointer;}
        .monica-plan-choices button span{display:grid;place-items:center;width:23px;height:23px;background:#E1EAFE;color:#1747BC;border-radius:5px;flex-shrink:0;font-size:10px;}
        .monica-plan-choices button:hover,.monica-plan-secondary:hover,.monica-plan-close:hover{background:#E9EFFD;}
        .monica-plan-close,.monica-plan-secondary{background:transparent;border:0;color:#1747BC;min-height:44px;padding:6px;border-radius:7px;cursor:pointer;font-size:12px;font-weight:700;}
        .monica-plan-links{display:grid;gap:3px;}
        .monica-plan-links a{display:flex;align-items:center;min-height:42px;border-bottom:1px solid #E0E7F1;color:#1747BC;font-size:13px;font-weight:650;text-underline-offset:3px;}
        .monica-plan textarea{width:100%;min-width:0;border:1px solid #77869B;border-radius:7px;font:inherit;color:#172338;background:#F6F8FC;padding:8px;resize:vertical;}
        .monica-plan-actions{display:flex;flex-wrap:wrap;align-items:center;gap:5px;}
        .monica-plan-submit{background:#1747BC;border:0;color:#fff;min-height:44px;padding:8px 10px;border-radius:8px;cursor:pointer;font-size:13px;font-weight:680;}
        .monica-plan-submit:hover{background:#103896;}
        .monica-brief-attached{background:#EDF3FF;border-radius:8px;padding:6px 8px;color:#344054;display:flex;align-items:center;gap:7px;justify-content:space-between;font-size:12px;}
        .monica-chat .monica-brief-attached button{padding:3px 4px;min-height:44px;min-width:72px;background:transparent;color:#1747BC;}
        .monica-chat .monica-brief-attached button:hover{background:#E0EAFF;}
        @media(max-width:960px){
          .chat-toggle{right:14px;bottom:calc(80px + env(safe-area-inset-bottom,0px));width:52px;height:52px;}
          .wa-float{bottom:calc(144px + env(safe-area-inset-bottom,0px));right:14px;max-width:44px;}
          .wa-label{display:none;}
          .monica-chat{width:min(424px,calc(100vw - 16px));right:8px;bottom:calc(142px + env(safe-area-inset-bottom,0px));
            height:min(605px,calc(100dvh - 152px - env(safe-area-inset-bottom,0px)));max-height:none;border-radius:17px;}
        }
        @media(max-width:480px){
          .monica-chat{bottom:0;right:0;width:100%;height:min(630px,100dvh);border-radius:18px 18px 0 0;z-index:10000;}
          .chat-footer-wrap{padding-bottom:max(5px,env(safe-area-inset-bottom,0px));}
        }
        @media(max-height:480px){
          .monica-chat{bottom:0;height:100dvh;max-height:none;z-index:10000;}
          .chat-hdr{padding-block:4px;}
          .monica-team,.chat-foot-wa,.monica-sent{min-height:36px;}
        }
        @media(prefers-reduced-motion:reduce){
          .monica-chat,.monica-chat *,.chat-toggle,.chat-badge{animation:none!important;transition:none!important;scroll-behavior:auto!important;}
        }
      `}</style>
    </>
  );
}

