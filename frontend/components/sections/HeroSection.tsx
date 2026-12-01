"use client";

import Link from "next/link";
import { trackBookCall, trackExperimentClick } from "@/lib/analytics";

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

const channels = [
  {
    number: "01", title: "Get discovered", detail: "SEO + Google Ads",
    href: "/services/seo/",
    icon: <><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 5 5" /></>,
  },
  {
    number: "02", title: "Turn interest into action", detail: "Websites + conversion",
    href: "/services/web-development/",
    icon: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18m-12 4 4 3-4 3" /></>,
  },
  {
    number: "03", title: "Connect every enquiry", detail: "Tracking + automation",
    href: "/services/conversion-tracking/",
    icon: <><path d="M5 7h14M5 17h14M8 7v10m8-10v10" /><circle cx="8" cy="7" r="3" /><circle cx="16" cy="17" r="3" /></>,
  },
];

const quickLinks = [
  { label: "Clear scope. Published pricing.", detail: "Monthly plans from ₹25,000", href: "/pricing/" },
  { label: "Real work you can explore.", detail: "See selected client websites", href: "/portfolio/" },
  { label: "Let's talk about your goals.", detail: "Book a free strategy call", href: "/contact/" },
];

/** Static-first hero: content and links remain visible without JavaScript. */
export default function HeroSection() {
  return (
    <section id="hero" aria-labelledby="home-hero-title" className="relative isolate overflow-hidden bg-[#f7f9ff] pt-28 pb-0 sm:pt-36 lg:pt-40">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 right-0 -z-10 h-[640px] w-[640px] rounded-full bg-blue-100/60 blur-[100px]" />
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
        <div className="grid items-center gap-12 pb-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-20">
          <div className="min-w-0">
            <p className="mb-7 flex items-center gap-3 text-[11px] font-bold tracking-[0.16em] text-blue-700 uppercase sm:text-xs">
              <span aria-hidden="true" className="h-px w-8 bg-blue-600" />
              Your next chapter of growth
            </p>
            <h1 id="home-hero-title" className="m-0 max-w-[670px] text-[clamp(2.65rem,4.75vw,4.5rem)] leading-[1.07] font-extrabold tracking-[-0.065em] text-slate-950">
              Build a stronger<br />digital presence.<br />
              <span className="text-blue-600">Make it count.</span>
            </h1>
            <p className="mt-7 max-w-[470px] text-base leading-[1.8] text-slate-600 sm:text-[17px]">
              Websites that work harder. Marketing that reaches the right people. SEO, Google Ads and AI automation, connected to your business goals.
            </p>
            <div className="mt-8 flex flex-col gap-3 min-[480px]:flex-row min-[480px]:items-center">
              <Link href="/free-website-audit/" onClick={() => trackExperimentClick("hero_redesign_20261129", "editorial", "cta_click")} className="group inline-flex min-h-14 items-center justify-center gap-4 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-[0_8px_22px_rgba(37,99,235,0.2)] transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
                Get my free website audit
                <Arrow className="shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
              </Link>
              <Link href="/portfolio/" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/70 px-5 text-sm font-semibold text-slate-800 transition-colors hover:border-blue-600 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
                Explore our work <Arrow className="h-4 w-4 shrink-0 -rotate-45" />
              </Link>
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-slate-600">
              <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m4 10 4 4 8-8" /></svg>
              Free instant audit. No signup required.
            </p>
            <div className="mt-8 flex items-center gap-4 border-t border-slate-200 pt-5">
              <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-white font-mono text-sm font-bold text-blue-700">&lt;/&gt;</span>
              <p className="text-xs leading-relaxed text-slate-600">
                <strong className="block font-semibold text-slate-900">Strategy meets hands-on development.</strong>
                Delhi-based. Working with businesses worldwide.
              </p>
            </div>
          </div>
          <div className="relative min-w-0 pb-4 lg:pt-3">
            <div aria-hidden="true" className="absolute inset-x-10 bottom-0 h-3/4 rounded-[40px] bg-blue-600/15 blur-3xl" />
            <div className="relative overflow-hidden rounded-[24px] border border-slate-700 bg-[#0b1428] p-5 shadow-[0_30px_65px_-25px_rgba(15,23,42,0.5)] sm:rounded-[28px] sm:p-8">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.24),transparent_65%)]" />
              <div className="relative">
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-5">
                  <span className="font-mono text-[11px] tracking-[0.12em] text-slate-400 uppercase">The TechGeekStudio approach</span>
                  <span aria-hidden="true" className="flex shrink-0 gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-400" /><span className="h-1.5 w-1.5 rounded-full bg-blue-400/50" /><span className="h-1.5 w-1.5 rounded-full bg-blue-400/20" />
                  </span>
                </div>
                <div className="py-6 sm:py-7">
                  <p className="mb-2 text-xs text-blue-300">One connected strategy</p>
                  <h2 className="text-[26px] leading-tight font-semibold tracking-[-0.04em] text-white sm:text-[32px]">
                    From first click.<br /><span className="text-slate-400">To your next customer.</span>
                  </h2>
                </div>
                <ol className="space-y-3" aria-label="How we connect your digital marketing">
                  {channels.map((channel) => (
                    <li key={channel.number}>
                      <Link href={channel.href} className="group flex min-h-[84px] items-center gap-4 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-4 transition-colors hover:border-blue-400/60 hover:bg-blue-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300 sm:gap-5">
                        <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300">
                          <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{channel.icon}</svg>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-white sm:text-[15px]">{channel.title}</span>
                          <span className="mt-1 block text-xs text-slate-400">{channel.detail}</span>
                        </span>
                        <span aria-hidden="true" className="font-mono text-[11px] text-slate-500 group-hover:text-blue-300">{channel.number}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
                <div className="mt-6 flex items-center gap-3 rounded-xl border border-blue-400/25 bg-blue-500/10 px-4 py-4">
                  <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-400 text-slate-950">
                    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2"><path d="m4 10 4 4 8-8" /></svg>
                  </span>
                  <p className="text-xs leading-relaxed text-slate-300">
                    <strong className="block font-semibold text-white">Know what brings your enquiries.</strong>
                    Build measurement into the plan.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="grid gap-0 border-t border-slate-200 sm:grid-cols-3">
          {quickLinks.map((item, index) => (
            <Link key={item.href} href={item.href} onClick={() => { if (item.href === "/contact/") trackBookCall("home_hero"); }} className={`group flex items-center justify-between gap-4 py-5 text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 sm:py-7 ${index > 0 ? "border-t border-slate-200 sm:border-t-0 sm:border-l sm:pl-6" : ""} ${index < 2 ? "sm:pr-6" : ""}`}>
              <span>
                <span className="block text-sm font-semibold">{item.label}</span>
                <span className="mt-1 block text-xs text-slate-600">{item.detail}</span>
              </span>
              <Arrow className="h-4 w-4 shrink-0 -rotate-45 text-blue-600 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
