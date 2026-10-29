(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,16902,e=>{"use strict";var r=e.i(47167),a=e.i(43476),i=e.i(71645),s=e.i(65012),t=e.i(22016),o=e.i(58249),n=e.i(89171);let l=[{icon:"🔍",title:"SEO Health Score",desc:"Technical SEO, meta tags, schema markup, crawlability"},{icon:"⚡",title:"Page Speed Analysis",desc:"Core Web Vitals, LCP, CLS, FID across desktop & mobile"},{icon:"📱",title:"Mobile Responsiveness",desc:"Mobile UX, touch targets, viewport optimization"},{icon:"🔗",title:"Backlink Profile",desc:"Domain authority, toxic links, competitor gap analysis"},{icon:"📊",title:"Conversion Audit",desc:"CTA placement, form UX, trust signals, friction points"},{icon:"🤖",title:"AI Opportunity Map",desc:"Where automation and AI can cut costs or grow revenue"}],c=[{name:"Priya Sharma",role:"Founder, D2C Skincare Brand",text:"The audit revealed 3 critical issues I'd missed for months. Fixed them in a week and saw a 40% jump in organic traffic.",avatar:"PS"},{name:"Rahul Mehra",role:"CEO, SaaS Startup",text:"Brutally honest audit. No fluff. They told us exactly what was bleeding our ad budget and it paid off 5× in 2 months.",avatar:"RM"}];e.s(["default",0,function(){let[e,d]=(0,i.useState)({name:"",email:"",website:"",phone:"",business:""}),[m,p]=(0,i.useState)("idle"),[f,u]=(0,i.useState)(""),[h,x]=(0,i.useState)(""),g=async a=>{if(a.preventDefault(),!e.name||!e.email||!e.website)return void u("Please fill in all required fields.");p("loading"),u("");try{if(!(await fetch(`${r.default.env.NEXT_PUBLIC_BACKEND_URL||""}/api/leads`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...(0,s.C)(),name:e.name,email:e.email,phone:e.phone,company:e.business,message:`Website Audit Request for: ${e.website}`,source_type:"audit_form",service_interest:"Free Website Audit",turnstile_token:h})})).ok)throw Error("Submission failed");p("success"),(0,o.b)("free_audit_page")}catch{p("error"),u("Something went wrong. Please try again or WhatsApp us directly.")}};return(0,a.jsxs)("main",{children:[(0,a.jsx)("section",{className:"fa-hero",children:(0,a.jsx)("div",{className:"container",children:(0,a.jsxs)("div",{className:"fa-hero__inner",children:[(0,a.jsxs)("div",{className:"fa-hero__content",children:[(0,a.jsx)("span",{className:"section-label",children:"Free — No Credit Card Required"}),(0,a.jsxs)("h1",{children:["Get Your ",(0,a.jsx)("span",{className:"gradient-text-mint",children:"Free SEO & Website Audit"})," in 24 Hours"]}),(0,a.jsx)("p",{className:"fa-hero__sub",children:"Our AI-powered analysis scans your entire website for SEO gaps, speed issues, conversion leaks, and untapped growth opportunities. You get a detailed PDF report — completely free."}),(0,a.jsx)("div",{className:"fa-checks",children:l.map(e=>(0,a.jsxs)("div",{className:"fa-check-item",children:[(0,a.jsx)("span",{className:"fa-check-icon",children:e.icon}),(0,a.jsxs)("div",{children:[(0,a.jsx)("strong",{children:e.title}),(0,a.jsx)("p",{children:e.desc})]})]},e.title))})]}),(0,a.jsx)("div",{className:"fa-form-card",children:"success"===m?(0,a.jsxs)("div",{className:"fa-success",children:[(0,a.jsx)("div",{className:"fa-success__icon",children:"✅"}),(0,a.jsx)("h3",{children:"Audit Request Received!"}),(0,a.jsxs)("p",{children:["We'll have your detailed audit report ready within ",(0,a.jsx)("strong",{children:"24 hours"}),". Check your inbox — and don't forget to check spam."]}),(0,a.jsx)(t.default,{href:"/",className:"btn btn-primary",style:{marginTop:"1.5rem"},children:"Back to Home"})]}):(0,a.jsxs)(a.Fragment,{children:[(0,a.jsxs)("div",{className:"fa-form-header",children:[(0,a.jsx)("span",{className:"fa-badge",children:"🎯 Free Audit"}),(0,a.jsx)("h2",{children:"Tell Us About Your Website"}),(0,a.jsx)("p",{children:"Takes 60 seconds. Report delivered in 24 hours."})]}),(0,a.jsxs)("form",{onSubmit:g,className:"fa-form",children:[(0,a.jsxs)("div",{className:"fa-form__row",children:[(0,a.jsxs)("div",{className:"fa-form__group",children:[(0,a.jsxs)("label",{children:["Your Name ",(0,a.jsx)("span",{children:"*"})]}),(0,a.jsx)("input",{type:"text",placeholder:"Rahul Mehra",value:e.name,onChange:e=>d(r=>({...r,name:e.target.value})),required:!0})]}),(0,a.jsxs)("div",{className:"fa-form__group",children:[(0,a.jsxs)("label",{children:["Email Address ",(0,a.jsx)("span",{children:"*"})]}),(0,a.jsx)("input",{type:"email",placeholder:"rahul@company.com",value:e.email,onChange:e=>d(r=>({...r,email:e.target.value})),required:!0})]})]}),(0,a.jsxs)("div",{className:"fa-form__group",children:[(0,a.jsxs)("label",{children:["Website URL ",(0,a.jsx)("span",{children:"*"})]}),(0,a.jsx)("input",{type:"url",placeholder:"https://yourwebsite.com",value:e.website,onChange:e=>d(r=>({...r,website:e.target.value})),required:!0})]}),(0,a.jsxs)("div",{className:"fa-form__row",children:[(0,a.jsxs)("div",{className:"fa-form__group",children:[(0,a.jsx)("label",{children:"Phone (optional)"}),(0,a.jsx)("input",{type:"tel",placeholder:"+91 98765 43210",value:e.phone,onChange:e=>d(r=>({...r,phone:e.target.value}))})]}),(0,a.jsxs)("div",{className:"fa-form__group",children:[(0,a.jsx)("label",{children:"Business Type"}),(0,a.jsxs)("select",{value:e.business,onChange:e=>d(r=>({...r,business:e.target.value})),children:[(0,a.jsx)("option",{value:"",children:"Select type"}),(0,a.jsx)("option",{children:"E-Commerce / D2C"}),(0,a.jsx)("option",{children:"SaaS / Tech"}),(0,a.jsx)("option",{children:"Real Estate"}),(0,a.jsx)("option",{children:"Healthcare"}),(0,a.jsx)("option",{children:"Education"}),(0,a.jsx)("option",{children:"Professional Services"}),(0,a.jsx)("option",{children:"Other"})]})]})]}),(0,a.jsx)(n.f,{onToken:x}),f&&(0,a.jsx)("p",{className:"fa-error",children:f}),(0,a.jsx)("button",{type:"submit",className:"btn btn-primary fa-submit",disabled:"loading"===m,children:"loading"===m?"Sending...":"🚀 Get My Free Audit →"}),(0,a.jsx)("p",{className:"fa-privacy",children:"🔒 Your data is never sold or shared. Unsubscribe anytime."})]})]})})]})})}),(0,a.jsx)("section",{className:"fa-social",children:(0,a.jsx)("div",{className:"container",children:(0,a.jsx)("div",{className:"fa-social__grid",children:c.map(e=>(0,a.jsxs)("div",{className:"fa-testimonial",children:[(0,a.jsxs)("p",{className:"fa-testimonial__text",children:['"',e.text,'"']}),(0,a.jsxs)("div",{className:"fa-testimonial__author",children:[(0,a.jsx)("div",{className:"fa-avatar",children:e.avatar}),(0,a.jsxs)("div",{children:[(0,a.jsx)("strong",{children:e.name}),(0,a.jsx)("span",{children:e.role})]})]})]},e.name))})})}),(0,a.jsx)("style",{children:`
        .fa-hero {
          padding: clamp(80px, 10vw, 100px) 0 clamp(48px, 7vw, 80px);
          background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%);
        }
        .fa-hero__inner {
          display: grid;
          grid-template-columns: 1fr 420px;
          gap: 4rem;
          align-items: start;
        }
        @media (max-width: 960px) { .fa-hero__inner { grid-template-columns: 1fr; } }
        .fa-hero__content h1 { font-size: clamp(2rem, 4vw, 3rem); margin: 0.75rem 0 1.25rem; line-height: 1.15; }
        .fa-hero__sub { font-size: 1.05rem; color: var(--color-text-secondary); line-height: 1.75; margin-bottom: 2.5rem; max-width: 520px; }
        .fa-checks { display: flex; flex-direction: column; gap: 1rem; }
        .fa-check-item { display: flex; align-items: flex-start; gap: 1rem; }
        .fa-check-icon { font-size: 1.4rem; flex-shrink: 0; margin-top: 2px; }
        .fa-check-item strong { display: block; font-size: 0.95rem; color: var(--color-text-primary); margin-bottom: 2px; }
        .fa-check-item p { font-size: 0.82rem; color: var(--color-text-secondary); margin: 0; }
        .fa-form-card {
          background: rgba(15, 23, 42, 0.03);
          border: 1px solid rgba(67,56,202,0.2);
          border-radius: 24px;
          padding: 2.5rem 2rem;
          position: sticky;
          top: 100px;
        }
        .fa-form-header { margin-bottom: 1.75rem; }
        .fa-badge { display: inline-block; background: rgba(37,99,235,0.12); color: #2563EB; border: 1px solid rgba(37,99,235,0.3); border-radius: 20px; padding: 4px 14px; font-size: 0.75rem; font-weight: 700; margin-bottom: 0.75rem; }
        .fa-form-header h2 { font-size: 1.5rem; margin: 0 0 0.4rem; }
        .fa-form-header p { font-size: 0.85rem; color: var(--color-text-secondary); margin: 0; }
        .fa-form { display: flex; flex-direction: column; gap: 1rem; }
        .fa-form__row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        @media (max-width: 480px) { .fa-form__row { grid-template-columns: 1fr; } }
        .fa-form__group { display: flex; flex-direction: column; gap: 6px; }
        .fa-form__group label { font-size: 0.8rem; font-weight: 600; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
        .fa-form__group label span { color: #7C3AED; }
        .fa-form__group input, .fa-form__group select {
          background: rgba(15,23,42,0.03);
          border: 1px solid rgba(15, 23, 42, 0.1);
          border-radius: 10px;
          padding: 10px 14px;
          color: var(--color-text-primary);
          font-size: 0.9rem;
          transition: border-color 0.2s;
          outline: none;
        }
        .fa-form__group input:focus, .fa-form__group select:focus { border-color: #4338CA; }
        .fa-form__group select option { background: #FFFFFF; }
        .fa-error { color: #7C3AED; font-size: 0.82rem; margin: 0; }
        .fa-submit { width: 100%; padding: 14px; font-size: 1rem; margin-top: 0.5rem; }
        .fa-privacy { font-size: 0.75rem; color: var(--color-text-secondary); text-align: center; margin: 0.5rem 0 0; }
        .fa-success { text-align: center; padding: 2rem 0; }
        .fa-success__icon { font-size: 3rem; margin-bottom: 1rem; }
        .fa-success h3 { font-size: 1.5rem; margin-bottom: 0.75rem; color: #2563EB; }
        .fa-success p { color: var(--color-text-secondary); line-height: 1.6; }
        .fa-social { padding: clamp(44px, 7vw, 60px) 0; }
        .fa-social__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        @media (max-width: 640px) { .fa-social__grid { grid-template-columns: 1fr; } }
        .fa-testimonial {
          background: rgba(15, 23, 42, 0.03);
          border: 1px solid rgba(15, 23, 42, 0.07);
          border-radius: 16px;
          padding: 1.75rem;
        }
        .fa-testimonial__text { font-size: 0.95rem; color: var(--color-text-secondary); line-height: 1.7; margin: 0 0 1.25rem; font-style: italic; }
        .fa-testimonial__author { display: flex; align-items: center; gap: 12px; }
        .fa-avatar { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #4338CA, #2563EB); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.8rem; color: #000; flex-shrink: 0; }
        .fa-testimonial__author strong { display: block; font-size: 0.9rem; color: var(--color-text-primary); }
        .fa-testimonial__author span { font-size: 0.78rem; color: var(--color-text-secondary); }
      `})]})}])},89171,e=>{"use strict";var r=e.i(47167),a=e.i(43476),i=e.i(71645),s=e.i(3303);let t=r.default.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY||"";e.s(["f",0,function({onToken:e}){let r=(0,i.useRef)(null),o=(0,i.useRef)(!1),n=(0,i.useRef)(e);return((0,i.useEffect)(()=>{n.current=e},[e]),(0,i.useEffect)(()=>{if(!t)return;let e=setInterval(()=>{let a=window.turnstile;a&&r.current&&!o.current&&(o.current=!0,clearInterval(e),a.render(r.current,{sitekey:t,theme:"dark",callback:e=>n.current(e),"expired-callback":()=>n.current(""),"error-callback":()=>n.current("")}))},200);return()=>clearInterval(e)},[]),t)?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(s.default,{src:"https://challenges.cloudflare.com/turnstile/v0/api.js",strategy:"afterInteractive"}),(0,a.jsx)("div",{ref:r,style:{margin:"0.5rem 0"},"aria-label":"Security check"})]}):null}])},3303,(e,r,a)=>{r.exports=e.r(79520)}]);