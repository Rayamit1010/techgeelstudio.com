(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,28046,e=>{"use strict";var t=e.i(43476),r=e.i(71645),s=e.i(22016),a=e.i(18566),i=e.i(7361),o=e.i(93977),n=e.i(12623),l=e.i(90286),d=e.i(79612),c=e.i(5227);let p={delhi:"Delhi",noida:"Noida",mumbai:"Mumbai",bangalore:"Bangalore",hyderabad:"Hyderabad",chennai:"Chennai",pune:"Pune",ahmedabad:"Ahmedabad",kolkata:"Kolkata"},m=new Set(["seo/pune","ppc/mumbai","ppc/ahmedabad","social-media/mumbai","social-media/bangalore","social-media/hyderabad","social-media/chennai","social-media/pune","social-media/kolkata","web-design/mumbai","web-design/bangalore","web-design/hyderabad","web-design/chennai","web-design/pune","web-design/ahmedabad","web-design/kolkata","content-marketing/mumbai","content-marketing/bangalore","content-marketing/chennai","content-marketing/pune","content-marketing/ahmedabad","shopify/chennai","shopify/pune","shopify/ahmedabad","app-development/bangalore","app-development/pune","graphic-design/pune","graphic-design/kolkata"]);var g=e.i(52050);let h={seo:"SEO",ppc:"PPC","social-media":"Social Media","web-design":"Web Design","content-marketing":"Content Marketing",shopify:"Shopify","app-development":"App Development","graphic-design":"Graphic Design"};function u({slug:e}){let r=(0,a.usePathname)(),i=r?.match(/^\/services\/([^/]+)\/?$/)?.[1],o=e||i;if(!o||!h[o])return null;let n=h[o],l=Object.entries(p).filter(([e])=>!m.has(`${o}/${e}`));return 0===l.length?null:(0,t.jsx)("section",{className:"section-padding",style:{background:"var(--color-bg-card)",borderTop:"1px solid var(--color-border)"},children:(0,t.jsxs)("div",{className:"container",children:[(0,t.jsxs)("div",{style:{textAlign:"center",maxWidth:640,margin:"0 auto 2rem"},children:[(0,t.jsx)("span",{className:"section-label",children:"Local Coverage"}),(0,t.jsxs)("h2",{style:{fontSize:"clamp(1.4rem,3vw,2rem)",fontWeight:800,margin:"0.75rem 0"},children:[n," Services by City"]}),(0,t.jsxs)("p",{style:{color:"var(--color-text-secondary)",lineHeight:1.7},children:["We deliver ",n," to businesses across India. Explore a city near you."]})]}),(0,t.jsx)("div",{style:{display:"flex",flexWrap:"wrap",gap:"0.6rem",justifyContent:"center",maxWidth:940,margin:"0 auto"},children:l.map(([e,r])=>(0,t.jsxs)(s.default,{href:`/services/${o}/${e}/`,style:{display:"inline-block",padding:"0.5rem 1rem",borderRadius:100,border:"1px solid var(--color-border)",background:"var(--color-bg)",color:"var(--color-text-secondary)",textDecoration:"none",fontSize:"0.85rem",fontWeight:600},children:[n," in ",r]},e))})]})})}function f({value:e,label:r,color:s}){return(0,t.jsxs)("div",{className:"sdt-stat",children:[(0,t.jsx)("div",{className:"sdt-stat__value",style:{color:s},children:e}),(0,t.jsx)("div",{className:"sdt-stat__label",children:r})]})}let y=[{style:{top:"22%",left:"12%"},delay:0},{style:{top:"15%",right:"18%"},delay:.7},{style:{top:"65%",right:"12%"},delay:1.2},{style:{bottom:"20%",left:"18%"},delay:.4},{style:{top:"45%",left:"8%"},delay:1.8}];function b({color:e}){let s=(0,r.useRef)(null);return(0,i.F)(()=>{let t=s.current;i.e.from(t,{opacity:0,x:50,duration:.8,delay:.3,ease:"power3.out"});let r=t.querySelector(".sdt-ring-center");r&&i.e.fromTo(r,{scale:1,boxShadow:`0 0 20px ${e}20`},{scale:1.06,boxShadow:`0 0 40px ${e}40`,duration:1.25,repeat:-1,yoyo:!0,ease:"sine.inOut"}),[[".sdt-metric-card--tl",-6,3.2,0],[".sdt-metric-card--br",6,3.8,0],[".sdt-metric-card--bl",-4,4.5,0]].forEach(([e,r,s])=>{let a=t.querySelector(e);a&&i.e.to(a,{y:r,duration:s,repeat:-1,yoyo:!0,ease:"sine.inOut"})}),t.querySelectorAll(".sdt-particle").forEach((e,t)=>{i.e.fromTo(e,{y:0,opacity:.15},{y:-16,opacity:.8,duration:2.5+.4*t,repeat:-1,yoyo:!0,ease:"sine.inOut",delay:y[t]?.delay??0})})},s,[e]),(0,t.jsxs)("div",{ref:s,className:"sdt-graphic",children:[(0,t.jsx)("div",{className:"sdt-graphic__grid"}),(0,t.jsx)("div",{className:"sdt-graphic__glow",style:{background:`radial-gradient(ellipse at center, ${e}18 0%, transparent 65%)`}}),(0,t.jsxs)("div",{className:"sdt-ring sdt-ring--outer",style:{borderColor:`${e}30`},children:[(0,t.jsx)("span",{className:"sdt-orbit-dot sdt-orbit-dot--n",style:{background:e}}),(0,t.jsx)("span",{className:"sdt-orbit-dot sdt-orbit-dot--e",style:{background:e}}),(0,t.jsx)("span",{className:"sdt-orbit-dot sdt-orbit-dot--s",style:{background:e}}),(0,t.jsx)("span",{className:"sdt-orbit-dot sdt-orbit-dot--w",style:{background:e}})]}),(0,t.jsx)("div",{className:"sdt-ring sdt-ring--mid",style:{borderColor:`${e}15`}}),(0,t.jsx)("div",{className:"sdt-ring-center",style:{borderColor:`${e}60`,background:"rgba(255,255,255,0.9)"},children:(0,t.jsx)("svg",{width:"30",height:"30",viewBox:"0 0 24 24",fill:"none",stroke:e,strokeWidth:"1.8",children:(0,t.jsx)("polygon",{points:"12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"})})}),(0,t.jsxs)("div",{className:"sdt-metric-card sdt-metric-card--tl",children:[(0,t.jsx)("div",{className:"sdt-metric-icon",style:{color:e},children:(0,t.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"currentColor",children:(0,t.jsx)("path",{d:"M13 2L3 14h9l-1 8 10-12h-9l1-8z"})})}),(0,t.jsx)("span",{className:"sdt-metric-val",style:{color:e},children:"Audit"}),(0,t.jsx)("span",{className:"sdt-metric-lbl",children:"Growth Leaks"})]}),(0,t.jsxs)("div",{className:"sdt-metric-card sdt-metric-card--br",children:[(0,t.jsx)("div",{className:"sdt-metric-icon",style:{color:e},children:(0,t.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",children:[(0,t.jsx)("path",{d:"M22 11.08V12a10 10 0 1 1-5.93-9.14"}),(0,t.jsx)("polyline",{points:"22 4 12 14.01 9 11.01"})]})}),(0,t.jsx)("span",{className:"sdt-metric-val",style:{color:e},children:"Weekly"}),(0,t.jsx)("span",{className:"sdt-metric-lbl",children:"Signal Review"})]}),(0,t.jsxs)("div",{className:"sdt-metric-card sdt-metric-card--bl",children:[(0,t.jsx)("div",{className:"sdt-metric-icon",style:{color:e},children:(0,t.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",children:[(0,t.jsx)("path",{d:"M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"}),(0,t.jsx)("circle",{cx:"9",cy:"7",r:"4"}),(0,t.jsx)("path",{d:"M23 21v-2a4 4 0 0 0-3-3.87"}),(0,t.jsx)("path",{d:"M16 3.13a4 4 0 0 1 0 7.75"})]})}),(0,t.jsx)("span",{className:"sdt-metric-val",style:{color:e},children:"90 Day"}),(0,t.jsx)("span",{className:"sdt-metric-lbl",children:"Roadmap"})]}),y.map((r,s)=>(0,t.jsx)("span",{className:"sdt-particle",style:{...r.style,background:e}},s)),(0,t.jsx)("span",{className:"sdt-corner sdt-corner--tl",style:{borderColor:`${e}40`}}),(0,t.jsx)("span",{className:"sdt-corner sdt-corner--br",style:{borderColor:`${e}40`}})]})}function x({title:e,titleHighlight:r,subtitle:s,slug:a}){let i=`${e} ${r}`,o={"@context":"https://schema.org","@type":"Service",name:i,description:s,provider:{"@type":"Organization",name:"TechGeekStudio",url:"https://techgeekstudio.com"},areaServed:{"@type":"Country",name:"India"},url:`https://techgeekstudio.com/services/${a||""}`},n={"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Home",item:"https://techgeekstudio.com"},{"@type":"ListItem",position:2,name:"Services",item:"https://techgeekstudio.com/services"},{"@type":"ListItem",position:3,name:i,item:`https://techgeekstudio.com/services/${a||""}`}]};return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("script",{type:"application/ld+json",dangerouslySetInnerHTML:{__html:JSON.stringify(o)}}),(0,t.jsx)("script",{type:"application/ld+json",dangerouslySetInnerHTML:{__html:JSON.stringify(n)}})]})}e.s(["default",0,function({color:e,badge:p,title:m,titleHighlight:h,subtitle:y,heroStats:v,services:w,process:j,faq:k,slug:N,proofItems:S=[],featuredReads:A=[],hideSchemas:I=!1,longForm:C=[]}){let O=(0,r.useRef)(null),_=(0,a.usePathname)(),E=N&&n.X[N]?N:(0,n.Z)(_)??"",z=n.X[E],W=n.A[E],B=[...A,...d.default[l.W[E]??E]??[]].filter((e,t,r)=>r.findIndex(t=>t.href.replace(/\/$/,"")===e.href.replace(/\/$/,""))===t).slice(0,6),R=(0,r.useRef)(null),P=(0,r.useRef)(null),M=(0,r.useRef)(null),T=(0,r.useRef)(null),G=(0,r.useRef)(new Map),[$,L]=(0,r.useState)(null),q=S.length>0||B.length>0;return(0,i.F)(()=>{i.e.timeline({defaults:{ease:"power3.out"}}).from(".section-label",{opacity:0,x:-20,duration:.5},0).from(".sdt-title",{opacity:0,y:30,duration:.7},.1).from(".sdt-subtitle",{opacity:0,y:20,duration:.6},.2).from(".sdt-stats",{opacity:0,y:20,duration:.6},.3).from(".sdt-hero-actions",{opacity:0,y:20,duration:.6},.45)},O,[]),(0,i.F)(()=>{i.e.from(".sdt-services-hdr",{opacity:0,y:30,duration:.6,ease:"power3.out",scrollTrigger:{trigger:R.current,start:"top 80%",toggleActions:"play none none none"}}),i.e.from(".sdt-service-card",{opacity:0,y:30,duration:.5,ease:"power2.out",stagger:{amount:.4},scrollTrigger:{trigger:R.current,start:"top 72%",toggleActions:"play none none none"}})},R,[]),(0,i.F)(()=>{i.e.from(".sdt-process-hdr",{opacity:0,y:30,duration:.6,ease:"power3.out",scrollTrigger:{trigger:P.current,start:"top 80%",toggleActions:"play none none none"}}),i.e.from(".sdt-process-step",{opacity:0,x:-40,duration:.6,ease:"power3.out",stagger:{amount:.6},scrollTrigger:{trigger:P.current,start:"top 75%",toggleActions:"play none none none"}}),i.e.from(".sdt-connector",{scaleY:0,transformOrigin:"top",duration:.5,ease:"power2.out",stagger:{amount:.4},scrollTrigger:{trigger:P.current,start:"top 70%",toggleActions:"play none none none"}})},P,[]),(0,i.F)(()=>{i.e.from(".sdt-proof-header",{opacity:0,y:30,duration:.6,ease:"power3.out",scrollTrigger:{trigger:M.current,start:"top 80%",toggleActions:"play none none none"}}),i.e.from(".sdt-proof-card",{opacity:0,y:24,duration:.5,ease:"power2.out",stagger:{amount:.3},scrollTrigger:{trigger:M.current,start:"top 75%",toggleActions:"play none none none"}}),i.e.from(".sdt-reads-panel",{opacity:0,x:24,duration:.55,ease:"power3.out",scrollTrigger:{trigger:M.current,start:"top 75%",toggleActions:"play none none none"}})},M,[]),(0,i.F)(()=>{i.e.from(".sdt-faq-header",{opacity:0,y:30,duration:.6,ease:"power3.out",scrollTrigger:{trigger:T.current,start:"top 80%",toggleActions:"play none none none"}}),i.e.from(".sdt-faq-item",{opacity:0,y:20,duration:.5,ease:"power2.out",stagger:{amount:.3},scrollTrigger:{trigger:T.current,start:"top 75%",toggleActions:"play none none none"}})},T,[]),(0,r.useEffect)(()=>{let e=!1;return(0,i.m)().then(()=>{e||k.forEach(({q:e})=>{let t=G.current.get(e);t&&($===e?i.e.to(t,{height:"auto",opacity:1,duration:.28,ease:"power2.out"}):i.e.to(t,{height:0,opacity:0,duration:.22,ease:"power2.in"}))})}).catch(()=>{}),()=>{e=!0}},[$,k]),(0,t.jsxs)(t.Fragment,{children:[!I&&(0,t.jsx)(x,{title:m,titleHighlight:h,subtitle:y,slug:N}),(0,t.jsxs)("section",{ref:O,className:"sdt-hero-section",children:[(0,t.jsx)("div",{className:"sdt-orb sdt-orb--1",style:{background:`${e}15`}}),(0,t.jsx)("div",{className:"sdt-orb sdt-orb--2"}),(0,t.jsx)("div",{className:"sdt-orb sdt-orb--3",style:{background:`${e}08`}}),(0,t.jsx)("div",{className:"container",children:(0,t.jsxs)("div",{className:"sdt-hero-grid",children:[(0,t.jsxs)("div",{className:"sdt-hero-content",children:[(0,t.jsx)("h1",{className:"section-label sdt-h1",children:z?.h1??p}),(0,t.jsxs)("p",{className:"sdt-title",children:[m,(0,t.jsx)("br",{}),(0,t.jsx)("span",{className:"sdt-title-hl",style:{color:e},children:h})]}),(0,t.jsx)("p",{className:"sdt-subtitle",children:y}),(0,t.jsx)("div",{className:"sdt-stats",children:v.map(r=>(0,t.jsx)(f,{value:r.value,label:r.label,color:e},r.label))}),(0,t.jsxs)("div",{className:"sdt-hero-actions",children:[(0,t.jsx)(s.default,{href:z?.href??"/contact/",className:"btn btn-primary",children:z?`${z.label} →`:"Get Free Strategy Call →"}),c.R?(0,t.jsx)(c.J,{className:"btn btn-ghost",children:"Book a Strategy Call"}):(0,t.jsx)(s.default,{href:"/pricing/",className:"btn btn-ghost",children:"View Pricing"})]})]}),(0,t.jsx)(b,{color:e})]})})]}),(0,t.jsxs)("section",{ref:R,className:"section-padding sdt-services-section",style:{background:"var(--color-bg)"},children:[(0,t.jsx)("div",{className:"sdt-grid-bg"}),(0,t.jsxs)("div",{className:"container",children:[(0,t.jsxs)("div",{className:"sdt-services-hdr",style:{marginBottom:"3rem"},children:[(0,t.jsx)("span",{className:"section-label",children:"What's Included"}),(0,t.jsxs)("h2",{children:["Everything You Need to ",(0,t.jsx)("span",{style:{color:e},children:"Improve"})]})]}),(0,t.jsx)("div",{className:"sdt-services-grid",children:w.map((r,s)=>(0,t.jsxs)("div",{className:"sdt-service-card",children:[(0,t.jsx)("div",{className:"sdt-card-stripe",style:{background:e}}),(0,t.jsx)("div",{className:"sdt-card-glow",style:{background:`${e}06`}}),(0,t.jsx)("div",{className:"sdt-service-num",style:{color:e,background:`${e}15`},children:String(s+1).padStart(2,"0")}),(0,t.jsx)("h4",{className:"sdt-service-title",children:r.title}),(0,t.jsx)("p",{className:"sdt-service-desc",children:r.desc})]},r.title))})]})]}),(0,t.jsxs)("section",{ref:P,className:"section-padding sdt-process-section",style:{background:"var(--color-bg-dark)"},children:[(0,t.jsx)("div",{className:"sdt-process-glow",style:{background:`radial-gradient(ellipse at 50% 0%, ${e}10 0%, transparent 60%)`}}),(0,t.jsxs)("div",{className:"container",children:[(0,t.jsxs)("div",{className:"sdt-process-hdr",style:{marginBottom:"3rem"},children:[(0,t.jsx)("span",{className:"section-label",children:"Our Process"}),(0,t.jsxs)("h2",{children:["How We Deliver ",(0,t.jsx)("span",{style:{color:e},children:"Results"})]})]}),(0,t.jsx)("div",{className:"sdt-process",children:j.map((r,s)=>(0,t.jsxs)("div",{className:"sdt-process-step",children:[(0,t.jsxs)("div",{className:"sdt-process-left",children:[(0,t.jsx)("div",{className:"sdt-process-num",style:{color:e,borderColor:`${e}50`,background:`${e}10`},children:r.step}),s<j.length-1&&(0,t.jsx)("div",{className:"sdt-connector",style:{background:`linear-gradient(to bottom, ${e}50, transparent)`}})]}),(0,t.jsxs)("div",{className:"sdt-process-body",children:[(0,t.jsx)("h4",{className:"sdt-process-title",children:r.title}),(0,t.jsx)("p",{className:"sdt-process-desc",children:r.desc})]})]},r.step))})]})]}),C.length>0&&(0,t.jsx)("section",{className:"section-padding sdt-longform",style:{background:"var(--color-bg)"},children:(0,t.jsx)("div",{className:"container sdt-lf-wrap",children:C.map(r=>(0,t.jsxs)("article",{className:"sdt-lf-block",children:[(0,t.jsxs)("h2",{className:"sdt-lf-h",children:[(0,t.jsx)("span",{className:"sdt-lf-bar",style:{background:e}}),r.heading]}),r.body.map((e,r)=>(0,t.jsx)("p",{className:"sdt-lf-p",children:e},r))]},r.heading))})}),q&&(0,t.jsx)("section",{ref:M,className:"section-padding sdt-proof-section",style:{background:"var(--color-bg)"},children:(0,t.jsxs)("div",{className:"container",children:[(0,t.jsxs)("div",{className:"sdt-proof-header",children:[(0,t.jsx)("span",{className:"section-label",children:"Proof & Next Reads"}),(0,t.jsxs)("h2",{children:["Execution You Can ",(0,t.jsx)("span",{style:{color:e},children:"Inspect"})]}),(0,t.jsx)("p",{className:"sdt-proof-intro",children:"We pair live delivery examples with topic-specific reads so this service page supports both trust and topical authority."})]}),(0,t.jsxs)("div",{className:"sdt-proof-grid",children:[S.length>0&&(0,t.jsx)("div",{className:"sdt-proof-cards",children:S.map(r=>(0,t.jsxs)("a",{href:r.href,target:"_blank",rel:"noreferrer",className:"sdt-proof-card",children:[(0,t.jsxs)("div",{className:"sdt-proof-card__top",children:[(0,t.jsx)("span",{className:"sdt-proof-card__label",style:{color:e,background:`${e}12`},children:r.service}),(0,t.jsx)("span",{className:"sdt-proof-card__company",children:r.company})]}),(0,t.jsx)("p",{className:"sdt-proof-card__summary",children:r.summary}),(0,t.jsx)("p",{className:"sdt-proof-card__outcome",children:r.outcome}),(0,t.jsx)("span",{className:"sdt-proof-card__cta",style:{color:e},children:"Open site →"})]},`${r.company}-${r.service}`))}),B.length>0&&(0,t.jsxs)("div",{className:"sdt-reads-panel",children:[(0,t.jsxs)("div",{className:"sdt-reads-panel__header",children:[(0,t.jsx)("h3",{children:"Guides on this topic"}),(0,t.jsx)("p",{children:"Practical articles from our blog if you want to understand the work before you talk to us."})]}),(0,t.jsx)("div",{className:"sdt-read-list",children:B.map(r=>(0,t.jsxs)(s.default,{href:r.href,className:"sdt-read-item",children:[(0,t.jsx)("span",{className:"sdt-read-item__category",style:{color:e},children:r.category}),(0,t.jsx)("h4",{children:r.title}),(0,t.jsx)("p",{children:r.summary}),(0,t.jsx)("span",{className:"sdt-read-item__cta",style:{color:e},children:"Read article →"})]},r.href))})]})]})]})}),W&&z&&(0,t.jsx)("section",{className:"sdt-pricing section-padding","aria-labelledby":"sdt-pricing-title",children:(0,t.jsx)("div",{className:"container",children:(0,t.jsxs)("div",{className:"sdt-pricing-card",children:[(0,t.jsxs)("div",{className:"sdt-pricing-main",children:[(0,t.jsx)("span",{className:"section-label",children:"Pricing"}),(0,t.jsx)("h2",{id:"sdt-pricing-title",className:"sdt-pricing-title",children:W.from?(0,t.jsxs)(t.Fragment,{children:["From ",(0,t.jsx)("span",{style:{color:e},children:W.from})]}):"Custom quote"}),(0,t.jsx)("p",{className:"sdt-pricing-note",children:W.note})]}),W.includes.length>0&&(0,t.jsx)("ul",{className:"sdt-pricing-list",children:W.includes.map(r=>(0,t.jsxs)("li",{children:[(0,t.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:e,strokeWidth:"2.5","aria-hidden":"true",children:(0,t.jsx)("polyline",{points:"20 6 9 17 4 12"})}),r]},r))}),(0,t.jsxs)("div",{className:"sdt-pricing-actions",children:[(0,t.jsx)(s.default,{href:z.href,className:"btn btn-primary",children:`${z.label} →`}),W.from&&(0,t.jsx)(s.default,{href:"/pricing/",className:"btn btn-ghost",children:"See all plans"})]})]})})}),(0,t.jsx)("section",{ref:T,className:"section-padding",style:{background:"var(--color-bg)"},children:(0,t.jsxs)("div",{className:"container",style:{maxWidth:760},children:[(0,t.jsxs)("div",{className:"sdt-faq-header",children:[(0,t.jsx)("span",{className:"section-label",children:"FAQ"}),(0,t.jsx)("h2",{children:"Common Questions"})]}),k.map(({q:r,a:s})=>(0,t.jsxs)("div",{className:`sdt-faq-item${$===r?" sdt-faq-item--open":""}`,children:[(0,t.jsxs)("button",{className:"sdt-faq-q",onClick:()=>L($===r?null:r),children:[(0,t.jsx)("span",{children:r}),(0,t.jsx)("span",{className:"sdt-faq-icon",style:{color:$===r?e:"var(--color-text-secondary)"},children:"+"})]}),(0,t.jsx)("div",{className:"sdt-faq-a",ref:e=>{e?G.current.set(r,e):G.current.delete(r)},style:{overflow:"hidden",height:0,opacity:0},children:(0,t.jsx)("p",{children:s})})]},r))]})}),(0,t.jsx)(g.f,{service:E}),(0,t.jsx)(u,{slug:N}),(0,t.jsx)(o.default,{}),(0,t.jsx)("style",{children:`
        /* ── HERO ──────────────────────────────────────────────────────── */
        .sdt-hero-section {
          position: relative;
          padding: clamp(80px, 8vw, 6rem) 0 clamp(3rem, 6vw, 5rem);
          background: var(--color-bg-dark);
          overflow: hidden;
        }
        .sdt-orb {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(90px);
        }
        .sdt-orb--1 {
          width: 560px; height: 560px;
          top: -180px; right: -80px;
          animation: sdt-orb1 14s ease-in-out infinite;
        }
        .sdt-orb--2 {
          width: 380px; height: 380px;
          bottom: -100px; left: 5%;
          background: rgba(67,56,202,0.1);
          animation: sdt-orb2 18s ease-in-out infinite;
        }
        .sdt-orb--3 {
          width: 260px; height: 260px;
          top: 40%; left: 30%;
          animation: sdt-orb3 11s ease-in-out infinite;
        }
        @keyframes sdt-orb1 {
          0%,100% { transform: translate(0,0) scale(1); }
          33% { transform: translate(-40px, 25px) scale(1.08); }
          66% { transform: translate(25px, -35px) scale(0.93); }
        }
        @keyframes sdt-orb2 {
          0%,100% { transform: translate(0,0); }
          50% { transform: translate(50px, -25px); }
        }
        @keyframes sdt-orb3 {
          0%,100% { transform: translate(0,0) scale(1); opacity: 0.5; }
          50% { transform: translate(-25px, 25px) scale(1.15); opacity: 1; }
        }
        .sdt-hero-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          align-items: center;
          min-height: 500px;
          position: relative;
          z-index: 1;
        }
        .sdt-hero-content { position: relative; }
        .sdt-h1 { margin: 0 0 0.25rem; line-height: 1.4; }
        .sdt-pricing { background: var(--color-bg-dark); }
        .sdt-pricing-card {
          display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 2rem 3rem; align-items: center;
          background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 20px; padding: clamp(1.5rem, 4vw, 2.75rem);
        }
        .sdt-pricing-title { font-size: clamp(1.8rem, 3.4vw, 2.6rem); margin: 0.5rem 0 0.75rem; }
        .sdt-pricing-note { margin: 0; color: var(--color-text-secondary); line-height: 1.7; max-width: 52ch; }
        .sdt-pricing-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.6rem; }
        .sdt-pricing-list li { display: flex; gap: 0.6rem; align-items: flex-start; font-size: 0.95rem; color: var(--color-text-primary); }
        .sdt-pricing-list svg { flex-shrink: 0; margin-top: 4px; }
        .sdt-pricing-actions { grid-column: 1 / -1; display: flex; gap: 1rem; flex-wrap: wrap; }
        @media (max-width: 860px) { .sdt-pricing-card { grid-template-columns: 1fr; } }
        .sdt-title {
          font-family: var(--font-display);
          color: var(--color-text-primary);
          font-size: clamp(2.1rem, 4vw, 3.4rem);
          font-weight: 800;
          line-height: 1.1;
          margin: 1rem 0 1.5rem;
          letter-spacing: -0.02em;
        }
        .sdt-title-hl {
          position: relative;
          display: inline-block;
        }
        .sdt-title-hl::after {
          content: '';
          position: absolute;
          bottom: -3px; left: 0; right: 0;
          height: 3px;
          background: currentColor;
          border-radius: 2px;
          opacity: 0.35;
        }
        .sdt-subtitle {
          font-size: 1.05rem;
          color: var(--color-text-secondary);
          max-width: 500px;
          line-height: 1.8;
        }
        .sdt-stats { display: flex; gap: 2.5rem; flex-wrap: wrap; margin: 2.5rem 0; }
        .sdt-stat__value { font-family: var(--font-display); font-size: 2rem; font-weight: 800; line-height: 1; }
        .sdt-stat__label { font-size: 0.7rem; color: var(--color-text-secondary); margin-top: 0.3rem; text-transform: uppercase; letter-spacing: 0.06em; }
        .sdt-hero-actions { display: flex; gap: 1rem; flex-wrap: wrap; margin-top: 2rem; }

        /* ── HERO GRAPHIC ──────────────────────────────────────────────── */
        .sdt-graphic {
          position: relative;
          height: 460px;
          display: flex; align-items: center; justify-content: center;
        }
        .sdt-graphic__grid {
          position: absolute; inset: 0;
          background-image: radial-gradient(circle, rgba(15, 23, 42, 0.07) 1px, transparent 1px);
          background-size: 28px 28px;
          border-radius: 20px;
          mask-image: radial-gradient(ellipse at center, black 40%, transparent 78%);
        }
        .sdt-graphic__glow {
          position: absolute; inset: 0;
          border-radius: 20px;
        }
        /* Rings — CSS-animated rotation */
        .sdt-ring {
          position: absolute;
          border: 1.5px dashed;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
        }
        .sdt-ring--outer {
          width: 200px; height: 200px;
          animation: sdt-spin-cw 22s linear infinite;
        }
        .sdt-ring--mid {
          width: 140px; height: 140px;
          animation: sdt-spin-ccw 14s linear infinite;
        }
        @keyframes sdt-spin-cw  { to { transform: rotate(360deg); } }
        @keyframes sdt-spin-ccw { to { transform: rotate(-360deg); } }
        /* Orbit dots */
        .sdt-orbit-dot {
          position: absolute;
          width: 9px; height: 9px;
          border-radius: 50%;
          box-shadow: 0 0 8px currentColor;
        }
        .sdt-orbit-dot--n { top: -4px; left: calc(50% - 4.5px); }
        .sdt-orbit-dot--e { right: -4px; top: calc(50% - 4.5px); }
        .sdt-orbit-dot--s { bottom: -4px; left: calc(50% - 4.5px); }
        .sdt-orbit-dot--w { left: -4px; top: calc(50% - 4.5px); }
        /* Center circle */
        .sdt-ring-center {
          position: absolute;
          width: 84px; height: 84px;
          border: 1.5px solid;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          backdrop-filter: blur(6px);
          z-index: 2;
        }
        /* Metric cards */
        .sdt-metric-card {
          position: absolute;
          background: rgba(255,255,255,0.88);
          border: 1px solid rgba(15, 23, 42, 0.08);
          border-radius: 12px;
          padding: 10px 14px;
          display: flex; flex-direction: column; gap: 3px;
          backdrop-filter: blur(12px);
          box-shadow: 0 3px 10px rgba(15,23,42,0.05), 0 10px 28px rgba(15,23,42,0.09);
          min-width: 120px; z-index: 3;
        }
        .sdt-metric-card--tl { top: 50px; left: 10px; }
        .sdt-metric-card--br { bottom: 70px; right: 10px; }
        .sdt-metric-card--bl { bottom: 70px; left: 10px; }
        .sdt-metric-icon { display: flex; margin-bottom: 2px; }
        .sdt-metric-val { font-family: var(--font-display); font-size: 1.05rem; font-weight: 700; }
        .sdt-metric-lbl { font-size: 0.62rem; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
        /* Particles */
        .sdt-particle {
          position: absolute;
          width: 4px; height: 4px;
          border-radius: 50%;
        }
        /* Corner decorators */
        .sdt-corner {
          position: absolute;
          width: 24px; height: 24px;
          border-style: solid;
          border-width: 0;
        }
        .sdt-corner--tl {
          top: 14px; left: 14px;
          border-top-width: 2px; border-left-width: 2px;
          border-top-left-radius: 6px;
        }
        .sdt-corner--br {
          bottom: 14px; right: 14px;
          border-bottom-width: 2px; border-right-width: 2px;
          border-bottom-right-radius: 6px;
        }

        /* ── SERVICES ──────────────────────────────────────────────────── */
        .sdt-services-section { position: relative; }
        .sdt-grid-bg {
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(15, 23, 42, 0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(15, 23, 42, 0.025) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
        }
        .sdt-services-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.25rem;
        }
        .sdt-service-card {
          position: relative;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          display: flex; flex-direction: column; gap: 0.75rem;
          overflow: hidden;
          cursor: default;
          transition: border-color 0.3s, box-shadow 0.3s, transform 0.25s;
        }
        .sdt-service-card:hover {
          border-color: rgba(15, 23, 42, 0.12);
          box-shadow: 0 6px 16px rgba(15,23,42,0.06), 0 18px 44px rgba(15,23,42,0.11);
          transform: translateY(-4px);
        }
        .sdt-card-stripe {
          position: absolute; top: 0; left: 0;
          width: 3px; height: 100%;
          opacity: 0.7;
          transition: opacity 0.3s;
        }
        .sdt-service-card:hover .sdt-card-stripe { opacity: 1; }
        .sdt-card-glow {
          position: absolute; inset: 0;
          opacity: 0;
          transition: opacity 0.35s;
          pointer-events: none;
        }
        .sdt-service-card:hover .sdt-card-glow { opacity: 1; }
        .sdt-service-num {
          width: 36px; height: 36px;
          border-radius: var(--radius-md);
          display: flex; align-items: center; justify-content: center;
          font-size: 0.72rem; font-weight: 700; font-family: var(--font-mono);
          flex-shrink: 0;
        }
        .sdt-service-title { font-size: 1rem; font-weight: 700; color: var(--color-text-primary); }
        .sdt-service-desc  { font-size: 0.85rem; color: var(--color-text-secondary); line-height: 1.65; }

        /* ── PROCESS ───────────────────────────────────────────────────── */
        .sdt-process-section { position: relative; }
        .sdt-process-glow {
          position: absolute;
          top: 0; left: 0; right: 0; height: 50%;
          pointer-events: none;
        }
        .sdt-process { display: flex; flex-direction: column; }
        .sdt-process-step { display: flex; gap: 1.5rem; }
        .sdt-process-left { display: flex; flex-direction: column; align-items: center; flex-shrink: 0; }
        .sdt-process-num {
          width: 52px; height: 52px; min-width: 52px;
          border-radius: 50%; border: 2px solid;
          display: flex; align-items: center; justify-content: center;
          font-family: var(--font-display); font-size: 0.9rem; font-weight: 700;
          transition: box-shadow 0.3s, transform 0.2s;
          cursor: default;
        }
        .sdt-process-num:hover { transform: scale(1.1); }
        .sdt-connector {
          width: 2px; height: 40px;
          transform-origin: top;
          flex-shrink: 0;
          margin: 4px 0;
        }
        .sdt-process-body { padding: 0.6rem 0 2.2rem; }
        .sdt-process-title { font-weight: 700; color: var(--color-text-primary); margin-bottom: 0.4rem; font-size: 1rem; }
        .sdt-process-desc  { font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.75; }

        /* ── PROOF ─────────────────────────────────────────────────────── */
        .sdt-proof-section { position: relative; }
        .sdt-proof-header {
          max-width: 720px;
          margin-bottom: 2.5rem;
        }
        .sdt-proof-intro {
          margin-top: 0.9rem;
          color: var(--color-text-secondary);
          line-height: 1.75;
          font-size: 0.95rem;
        }
        .sdt-proof-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.2fr) minmax(280px, 0.8fr);
          gap: 1.5rem;
          align-items: start;
        }
        .sdt-proof-cards {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
        }
        .sdt-proof-card {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          min-height: 100%;
          text-decoration: none;
          color: inherit;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 1.35rem;
          transition: transform 0.25s, border-color 0.25s, box-shadow 0.25s;
        }
        .sdt-proof-card:hover {
          transform: translateY(-4px);
          border-color: var(--color-border-glow);
          box-shadow: 0 6px 16px rgba(15,23,42,0.06), 0 18px 44px rgba(15,23,42,0.10);
        }
        .sdt-proof-card__top {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }
        .sdt-proof-card__label {
          width: fit-content;
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          padding: 0.25rem 0.55rem;
          border-radius: 999px;
        }
        .sdt-proof-card__company {
          font-size: 1rem;
          font-weight: 700;
          color: var(--color-text-primary);
        }
        .sdt-proof-card__summary,
        .sdt-proof-card__outcome {
          font-size: 0.84rem;
          line-height: 1.65;
          color: var(--color-text-secondary);
        }
        .sdt-proof-card__outcome {
          padding-top: 0.85rem;
          border-top: 1px solid var(--color-border);
        }
        .sdt-proof-card__cta {
          font-size: 0.8rem;
          font-weight: 700;
          margin-top: auto;
        }
        .sdt-reads-panel {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 1.5rem;
        }
        .sdt-reads-panel__header h3 {
          font-size: 1.1rem;
          font-weight: 700;
          margin-bottom: 0.55rem;
        }
        .sdt-reads-panel__header p {
          color: var(--color-text-secondary);
          font-size: 0.88rem;
          line-height: 1.65;
        }
        .sdt-read-list {
          display: flex;
          flex-direction: column;
          gap: 0.9rem;
          margin-top: 1.25rem;
        }
        .sdt-read-item {
          display: block;
          text-decoration: none;
          background: rgba(15, 23, 42, 0.02);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 1rem;
          transition: border-color 0.25s, transform 0.25s;
        }
        .sdt-read-item:hover {
          border-color: var(--color-border-glow);
          transform: translateY(-2px);
        }
        .sdt-read-item__category {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: 0.55rem;
        }
        .sdt-read-item h4 {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--color-text-primary);
          line-height: 1.45;
        }
        .sdt-read-item p {
          font-size: 0.82rem;
          color: var(--color-text-secondary);
          line-height: 1.65;
          margin-top: 0.55rem;
        }
        .sdt-read-item__cta {
          display: inline-block;
          margin-top: 0.75rem;
          font-size: 0.8rem;
          font-weight: 700;
        }

        /* ── FAQ ───────────────────────────────────────────────────────── */
        .sdt-faq-header { text-align: center; margin-bottom: 3rem; }
        .sdt-faq-item { border-bottom: 1px solid var(--color-border); }
        .sdt-faq-q {
          width: 100%; background: none; border: none; cursor: pointer;
          padding: 1.3rem 0;
          display: flex; align-items: center; justify-content: space-between; gap: 1rem;
          font-family: inherit; font-size: 0.97rem; font-weight: 600;
          color: var(--color-text-primary); text-align: left;
          transition: color 0.2s;
        }
        .sdt-faq-icon {
          font-size: 1.5rem; line-height: 1; flex-shrink: 0; font-weight: 300;
          transition: transform 0.22s ease;
        }
        .sdt-faq-item--open .sdt-faq-icon { transform: rotate(45deg); }
        .sdt-faq-a { overflow: hidden; }
        .sdt-faq-a p { padding: 0 0 1.3rem; font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.8; }

        /* ── LONG-FORM CONTENT ─────────────────────────────────────────── */
        .sdt-lf-wrap { max-width: 820px; }
        .sdt-lf-block { margin-bottom: 2.25rem; }
        .sdt-lf-block:last-child { margin-bottom: 0; }
        .sdt-lf-h {
          display: flex; align-items: center; gap: 0.7rem;
          font-size: clamp(1.2rem, 2.3vw, 1.55rem); font-weight: 800;
          line-height: 1.3; margin-bottom: 0.9rem; color: var(--color-text-primary);
        }
        .sdt-lf-bar { width: 4px; height: 1.1em; border-radius: 2px; flex-shrink: 0; }
        .sdt-lf-p { font-size: 0.97rem; color: var(--color-text-secondary); line-height: 1.85; margin-bottom: 0.9rem; }
        .sdt-lf-p:last-child { margin-bottom: 0; }

        /* ── RESPONSIVE ────────────────────────────────────────────────── */
        @media (max-width: 900px) {
          .sdt-hero-grid { grid-template-columns: 1fr; min-height: auto; }
          .sdt-graphic { height: 320px; }
          .sdt-metric-card--bl { display: none; }
          .sdt-ring--outer { width: 160px; height: 160px; }
          .sdt-ring--mid { width: 110px; height: 110px; }
          .sdt-ring-center { width: 68px; height: 68px; }
          .sdt-proof-grid { grid-template-columns: 1fr; }
          .sdt-proof-cards { grid-template-columns: 1fr; }
        }
        @media (max-width: 700px) {
          .sdt-services-grid { grid-template-columns: 1fr; }
          .sdt-graphic { height: 240px; }
          .sdt-ring--outer { width: 120px; height: 120px; }
          .sdt-ring--mid   { width:  80px; height:  80px; }
          .sdt-ring-center { width:  56px; height:  56px; }
          .sdt-metric-card--br { right: 0; }
          .sdt-metric-card--tl { left: 0; }
        }
        @media (max-width: 500px) {
          .sdt-hero { padding-top: 90px; }
          .sdt-hero-title { font-size: clamp(1.8rem, 7.5vw, 2.6rem); }
          .sdt-graphic { display: none; }
        }
      `})]})}],28046)},79612,(e,t,r)=>{t.exports=JSON.parse('{"lead-generation":[{"title":"How Real Estate Developers in India Generate Qualified Leads Online","href":"/blog/how-real-estate-developers-in-india-generate-qualified-leads-online-dmfO/","category":"Lead generation","summary":"Real estate lead generation India is a phrase you’ll see on almost every digital‑marketing forum these days. If you’re a developer, you already kno..."},{"title":"AI Chatbot vs Live Chat: Which Captures More Leads?","href":"/blog/ai-chatbot-vs-live-chat-which-captures-more-leads-DJIi/","category":"Lead generation","summary":"In the Indian digital landscape, every marketer asks the same question: ai chatbot vs live chat—which tool will actually turn a visitor into a…"}],"technical-seo":[{"title":"Technical SEO Audit Checklist for Growing Websites","href":"/blog/technical-seo-audit-checklist-for-growing-websites-Fv7V/","category":"Technical SEO","summary":"When a site starts pulling in real traffic, the buzz about rankings turns into a panic about crawl errors, slow load times, and lost conversions.…"}],"marketing-automation":[{"title":"Best CRM Automation for Small Businesses in India","href":"/blog/best-crm-automation-for-small-businesses-in-india-PKDB/","category":"Marketing automation","summary":"If you run a small business in India, you’ve probably heard the buzz around crm automation small business. The promise is simple: less manual data…"},{"title":"How to Automate Lead Follow-Up Without Losing the Personal Touch","href":"/blog/how-to-automate-lead-follow-up-without-losing-the-personal-touch-O5RM/","category":"Marketing automation","summary":"If you’ve ever stared at a spreadsheet of cold leads and wondered how many of them slip through the cracks, you’re not alone. The phrase automate…"},{"title":"AI Marketing Automation for Real Estate in India: Faster Lead Response, Better Nurture, Less Waste","href":"/blog/ai-marketing-automation-for-real-estate-india-guide/","category":"Marketing automation","summary":"A practical guide to AI marketing automation for Indian real-estate teams covering lead routing, follow-up, nurture, CRM handoff, and where…"}],"google-ads":[{"title":"Google Ads Mistakes That Waste Budget for Small Businesses","href":"/blog/google-ads-mistakes-that-waste-budget-for-small-businesses-FnMN/","category":"Google Ads","summary":"Published: 2026 --- Running Google Ads is like driving a rickshaw through Mumbai traffic. One wrong turn and you end up stuck in a jam that eats…"},{"title":"Google Ads Agency vs Doing It Yourself: The Real Trade-offs","href":"/blog/google-ads-agency-vs-doing-it-yourself-the-real-trade-offs-4gRM/","category":"Google Ads","summary":"If you’re reading this, you’ve probably already set aside a budget for Google Ads and are now stuck at the classic fork in the road: hire a Google…"},{"title":"Search Ads 360 Vs Google Ads — Complete Guide 2026","href":"/blog/search-ads-360-vs-google-ads-complete-guide-2026-4Bu5/","category":"Google Ads","summary":"If you manage paid search campaigns at scale, you\'ve hit this crossroads before. You\'re spending millions of rupees every month, managing hundr..."},{"title":"Performance Marketing India — Complete Guide 2026","href":"/blog/performance-marketing-india-complete-guide-2026-gpHM/","category":"Google Ads","summary":"Performance marketing India is a booming industry, with brands like Flipkart and Ola investing heavily in it. It\'s not hard to see why - with over…"},{"title":"PPC Management Agency India","href":"/blog/ppc-management-agency-india-k1qZ/","category":"Google Ads","summary":"Looking for a reliable ppc management agency India can be a daunting task, especially with so many options available. You\'ll want to find an…"},{"title":"PPC Agency for SaaS Startups in Bangalore: Budget, Funnel and Lead Quality Guide","href":"/blog/ppc-agency-for-saas-startups-bangalore-guide/","category":"Google Ads","summary":"A practical PPC guide for Bangalore SaaS startups covering channel mix, CAC control, demo quality, and how to evaluate the right agency."}],"conversion-rate-optimization":[{"title":"Why Your Website Gets Traffic but No Enquiries: 9 Fixes","href":"/blog/why-your-website-gets-traffic-but-no-enquiries-9-fixes-yJUc/","category":"Conversion optimisation","summary":"If you’re seeing page‑views climb but the contact form stays empty, you’ve landed in a classic trap: website not getting leads despite decent…"}],"web-design":[{"title":"Landing Page Design Cost and What Makes One Convert","href":"/blog/landing-page-design-cost-and-what-makes-one-convert-A1mU/","category":"Websites","summary":"When you’re ready to turn traffic into leads, the first thing you’ll hear is landing page design cost. It’s the price tag that sits between a…"}],"social-media":[{"title":"Social Media Management Packages in India: What’s Included","href":"/blog/social-media-management-packages-in-india-whats-included-3BJA/","category":"Social media","summary":"If you’ve typed social media management packages india into Google, you’re probably at the point where you’re ready to hand over the daily grind…"}],"seo":[{"title":"White-Label SEO from India: How Agencies Abroad Outsource Safely","href":"/blog/white-label-seo-from-india-how-agencies-abroad-outsource-safely-zN3p/","category":"SEO","summary":"In today’s hyper‑connected market, agencies in the US, UK, Australia and the UAE are turning to white label SEO India to keep their billable hours..."},{"title":"How to Choose an SEO Agency: 12 Questions to Ask Before You Sign","href":"/blog/how-to-choose-an-seo-agency-12-questions-to-ask-before-you-sign-UuD9/","category":"SEO","summary":"If you’re reading this, you’re probably at the stage where “how to choose an SEO agency” is the question on everyone’s mind. You’ve compared a…"},{"title":"SEO Agency vs Freelancer: Which Is Right for Your Business?","href":"/blog/seo-agency-vs-freelancer-which-is-right-for-your-business-7Irw/","category":"SEO","summary":"When you sit down to boost your site’s visibility, the first fork in the road is often seo agency vs freelancer. Both promise higher rankings,…"},{"title":"Seo Services Delhi Ncr — Complete Guide 2026","href":"/blog/seo-services-delhi-ncr-complete-guide-2026-ZsHH/","category":"SEO","summary":"If you\'re looking to dominate the online landscape in India, particularly in the Delhi NCR region, you\'ll need top-notch SEO services Delhi NCR to…"},{"title":"SEO Agency for D2C Brands in India: What Actually Drives Organic Revenue","href":"/blog/seo-agency-for-d2c-brands-india-guide/","category":"SEO","summary":"How Indian D2C brands should evaluate an SEO agency, prioritize category pages, and turn organic search into repeatable revenue."},{"title":"Best SEO Agency in Laxmi Nagar: How Local Businesses Should Choose in 2026","href":"/blog/best-seo-agency-in-laxmi-nagar-complete-guide-2026-0TQN/","category":"SEO","summary":"A practical guide for East Delhi businesses choosing the best SEO agency in Laxmi Nagar, including budget, red flags, and what results to expect."}],"local-seo":[{"title":"Local SEO Pricing: What a Delhi Business Should Budget","href":"/blog/local-seo-pricing-what-a-delhi-business-should-budget-gA3Z/","category":"Local SEO","summary":"Local SEO is the engine that drives foot traffic, phone calls, and online orders for a Delhi‑based business. If you’re scanning proposals,…"},{"title":"Local SEO for Dentists in India: How Clinics Win Maps, Calls, and High-Intent Patients","href":"/blog/local-seo-for-dentists-india-guide/","category":"Local SEO","summary":"A practical local SEO guide for dentists in India covering Google Business Profile, treatment pages, reviews, and how clinics turn visibility into…"}],"shopify":[{"title":"Shopify vs WordPress for an Indian Business: Cost, SEO and Speed","href":"/blog/shopify-vs-wordpress-for-an-indian-business-cost-seo-and-speed-Npur/","category":"Ecommerce","summary":"When you sit down to launch an online store in 2026, the first line of debate is always Shopify vs WordPress. Both platforms can power a thriving..."}],"whatsapp-marketing":[{"title":"WhatsApp Business API Pricing in India Explained","href":"/blog/whatsapp-business-api-pricing-in-india-explained-JyYz/","category":"WhatsApp","summary":"If you’ve typed “whatsapp business api pricing india” into Google today, you’re probably standing at the edge of a decision: which provider do I…"}],"web-development":[{"title":"Website Development Cost in India: 2026 Breakdown by Website Type","href":"/blog/website-development-cost-in-india-2026-breakdown-by-website-type-BetW/","category":"Web development","summary":"\\"How much does a website cost?\\" has the same honest answer as \\"how much does a house cost?\\": it depends what you\'re building. A one-page site for…"}],"app-development":[{"title":"Flutter App Development Company India — Complete Guide 2026","href":"/blog/flutter-app-development-company-india-complete-guide-2026-4jWn/","category":"App development","summary":"If you’re scrolling through endless listings of “best flutter developers” and wondering which Indian firm actually de..."},{"title":"Best India App Developers","href":"/blog/best-india-app-developers-aiBH/","category":"App development","summary":"If you\'re looking for the best India app developers, you\'ll find plenty of options - but it\'s not just about finding any developer, it\'s about…"}],"ai-automation":[{"title":"Generative Engine Optimization Agency — Complete Guide 2026","href":"/blog/generative-engine-optimization-agency-complete-guide-2026-BOhx/","category":"AI & automation","summary":"If your organic traffic took a heavy hit over the last eighteen months, you aren\'t alone. Traditional search engine optimiza..."}],"crm":[{"title":"CRM Development for Small Business in India: When Custom Beats Another Spreadsheet","href":"/blog/crm-development-for-small-business-india-guide/","category":"CRM","summary":"A practical guide for Indian small businesses deciding between spreadsheets, off-the-shelf CRM tools, custom development, and workflow automation."}],"ecommerce-seo":[{"title":"Shopify SEO Agency India: A Practical Growth Playbook for 2026","href":"/blog/shopify-seo-agency-india-growth-playbook/","category":"Ecommerce SEO","summary":"A practical Shopify SEO guide for Indian brands covering collections, technical fixes, content, and how to evaluate the right agency partner."}]}')}]);