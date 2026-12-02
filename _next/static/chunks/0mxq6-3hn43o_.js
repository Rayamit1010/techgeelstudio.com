(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,[27977,e=>{e.i(43476);var a=e.i(71645);let t="tgs_vid";var r=e.i(58249);e.s(["f",0,function(e,i){let[o,s]=(0,a.useState)(i[0]);return(0,a.useEffect)(()=>{let a=function(e,a){if(0===a.length)return"control";try{let t=new URLSearchParams(window.location.search).get(`exp_${e}`);if(t&&a.includes(t))return t}catch{}return a[function(e){let a=0;for(let t=0;t<e.length;t++)a=Math.imul(a,31)+e.charCodeAt(t)|0;return Math.abs(a)}(`${function(){try{let e=localStorage.getItem(t);return e||(e=Math.random().toString(36).slice(2)+Date.now().toString(36),localStorage.setItem(t,e)),e}catch{return"anon"}}()}:${e}`)%a.length]}(e,i);s(a);try{let t=`tgs_exp_${e}`;sessionStorage.getItem(t)||(sessionStorage.setItem(t,a),(0,r.p)(e,a))}catch{(0,r.p)(e,a)}},[e]),o}],27977)},2236,e=>{var a=e.i(47167),t=e.i(43476),r=e.i(71645),i=e.i(12623);e.s(["f",0,function({leadId:e,token:o,onDone:s,idPrefix:l,variant:n="light"}){let[c,d]=(0,r.useState)({company:"",website:"",goal:"",budget_range:"",message:""}),[m,p]=(0,r.useState)("idle"),[u,g]=(0,r.useState)(""),h=e=>a=>d(t=>({...t,[e]:a.target.value})),f=async t=>{if(t.preventDefault(),!Object.values(c).some(e=>""!==e.trim()))return void s(!1);p("sending"),g("");try{let t=a.default.env.NEXT_PUBLIC_BACKEND_URL||"",r=await fetch(`${t}/api/leads/${e}/details`,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({...c,details_token:o})});if(!r.ok){let e=await r.json().catch(()=>null);throw Error(e?.message||"Those details could not be saved.")}s(!0)}catch(e){p("error"),g(e instanceof Error?e.message:"Those details could not be saved.")}},x=e=>`${l}-${e}`;return(0,t.jsxs)("form",{className:`lds lds--${n}`,onSubmit:f,noValidate:!0,children:[(0,t.jsxs)("p",{className:"lds-lead",children:[(0,t.jsx)("strong",{children:"Your request is in."})," Two quick answers help us prepare something specific for your call. Optional."]}),(0,t.jsxs)("div",{className:"lds-grid",children:[(0,t.jsxs)("div",{className:"lds-field",children:[(0,t.jsx)("label",{htmlFor:x("company"),children:"Business name"}),(0,t.jsx)("input",{id:x("company"),value:c.company,onChange:h("company"),autoComplete:"organization",placeholder:"Your company"})]}),(0,t.jsxs)("div",{className:"lds-field",children:[(0,t.jsx)("label",{htmlFor:x("website"),children:"Website"}),(0,t.jsx)("input",{id:x("website"),value:c.website,onChange:h("website"),autoComplete:"url",inputMode:"url",placeholder:"yourbusiness.com"})]}),(0,t.jsxs)("div",{className:"lds-field",children:[(0,t.jsx)("label",{htmlFor:x("goal"),children:"What are you looking to achieve?"}),(0,t.jsxs)("select",{id:x("goal"),value:c.goal,onChange:h("goal"),children:[(0,t.jsx)("option",{value:"",children:"Choose one"}),i.z.map(e=>(0,t.jsx)("option",{value:e,children:e},e))]})]}),(0,t.jsxs)("div",{className:"lds-field",children:[(0,t.jsx)("label",{htmlFor:x("budget"),children:"Monthly marketing budget"}),(0,t.jsxs)("select",{id:x("budget"),value:c.budget_range,onChange:h("budget_range"),children:[(0,t.jsx)("option",{value:"",children:"Prefer not to say"}),i.T.map(e=>(0,t.jsx)("option",{value:e.value,children:e.label},e.value))]})]}),(0,t.jsxs)("div",{className:"lds-field lds-field--wide",children:[(0,t.jsx)("label",{htmlFor:x("message"),children:"Anything we should know? "}),(0,t.jsx)("textarea",{id:x("message"),rows:3,value:c.message,onChange:h("message"),placeholder:"Current challenge, timeline, competitors…"})]})]}),u&&(0,t.jsx)("p",{className:"lds-error",role:"alert",children:u}),(0,t.jsxs)("div",{className:"lds-actions",children:[(0,t.jsx)("button",{type:"submit",className:"btn btn-primary",disabled:"sending"===m,children:"sending"===m?"Saving…":"Send details"}),(0,t.jsx)("button",{type:"button",className:"lds-skip",onClick:()=>s(!1),children:"Skip"})]}),(0,t.jsx)("style",{children:`
        .lds { display: flex; flex-direction: column; gap: 14px; text-align: left; }
        .lds-lead { margin: 0; font-size: 0.92rem; color: var(--color-text-secondary); line-height: 1.55; }
        .lds-lead strong { color: var(--color-text-primary); }
        .lds-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        .lds--compact .lds-grid { grid-template-columns: 1fr; }
        @media (max-width: 560px) { .lds-grid { grid-template-columns: 1fr; } }
        .lds-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
        .lds-field--wide { grid-column: 1 / -1; }
        .lds-field label { font-size: 0.78rem; font-weight: 600; color: var(--color-text-primary); }
        .lds-field input, .lds-field select, .lds-field textarea {
          font: inherit; font-size: 0.9rem; padding: 10px 12px; border-radius: 8px;
          border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-primary); width: 100%;
        }
        .lds-field input:focus-visible, .lds-field select:focus-visible, .lds-field textarea:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 1px; }
        .lds-error { margin: 0; color: #B91C1C; font-size: 0.85rem; }
        .lds-actions { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
        .lds-skip { background: none; border: 0; padding: 6px 2px; font: inherit; font-size: 0.88rem; color: var(--color-text-secondary); cursor: pointer; text-decoration: underline; }
        .lds-skip:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
      `})]})}])},89171,e=>{var a=e.i(47167),t=e.i(43476),r=e.i(71645),i=e.i(3303);let o=a.default.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY||"";e.s(["f",0,function({onToken:e}){let a=(0,r.useRef)(null),s=(0,r.useRef)(!1),l=(0,r.useRef)(e);return((0,r.useEffect)(()=>{l.current=e},[e]),(0,r.useEffect)(()=>{if(!o)return;let e=setInterval(()=>{let t=window.turnstile;t&&a.current&&!s.current&&(s.current=!0,clearInterval(e),t.render(a.current,{sitekey:o,theme:"dark",callback:e=>l.current(e),"expired-callback":()=>l.current(""),"error-callback":()=>l.current("")}))},200);return()=>clearInterval(e)},[]),o)?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(i.default,{src:"https://challenges.cloudflare.com/turnstile/v0/api.js",strategy:"afterInteractive"}),(0,t.jsx)("div",{ref:a,style:{margin:"0.5rem 0"},"aria-label":"Security check"})]}):null}])},93977,e=>{var a=e.i(47167),t=e.i(43476),r=e.i(71645),i=e.i(7361),o=e.i(27977),s=e.i(58249),l=e.i(89171),n=e.i(2236),c=e.i(18566),d=e.i(65012),m=e.i(12623),p=e.i(5227);let u=m.w;e.s(["default",0,function({serviceSlug:e}={}){let g=(0,r.useRef)(null),h=(0,r.useRef)(null);(0,i.F)(()=>{i.e.from(".cta-copy",{opacity:0,x:-40,duration:.7,ease:"power3.out",scrollTrigger:{trigger:g.current,start:"top 80%",toggleActions:"play none none none"}}),i.e.from(".cta-form-wrap",{opacity:0,x:40,duration:.7,delay:.15,ease:"power3.out",scrollTrigger:{trigger:g.current,start:"top 80%",toggleActions:"play none none none"}})},g,[]);let f=(0,c.usePathname)(),x=m.X[e??(0,m.Z)(f)??""],[b,v]=(0,r.useState)({name:"",email:"",phone:"",service:x?.service??""}),[y,w]=(0,r.useState)("idle"),[j,_]=(0,r.useState)(null),[k,N]=(0,r.useState)(!1),C=(0,o.f)("cta_banner_cta",["control","v1"]),S=x?`${x.label} →`:"v1"===C?"Book My Free Strategy Call →":"Get My Growth Audit →",[E,z]=(0,r.useState)(""),[F,A]=(0,r.useState)("");(0,r.useEffect)(()=>{let e,a=h.current;if(!a)return;let t=a.getContext("2d");if(!t)return;let r=0,i=()=>{a.width=a.offsetWidth,a.height=a.offsetHeight};i(),window.addEventListener("resize",i);let o=()=>{let{width:i,height:s}=a;t.clearRect(0,0,i,s),[{x:.15+.1*Math.sin(.5*r),y:.4+.2*Math.cos(.3*r),r:.4,color:"rgba(37,99,235,0.10)"},{x:.75+.1*Math.cos(.4*r),y:.5+.15*Math.sin(.6*r),r:.35,color:"rgba(67,56,202,0.13)"},{x:.5+.15*Math.sin(.7*r),y:.15+.1*Math.cos(.5*r),r:.22,color:"rgba(124,58,237,0.08)"}].forEach(e=>{let a=t.createRadialGradient(e.x*i,e.y*s,0,e.x*i,e.y*s,e.r*Math.max(i,s));a.addColorStop(0,e.color),a.addColorStop(1,"transparent"),t.fillStyle=a,t.fillRect(0,0,i,s)}),r+=.008,e=requestAnimationFrame(o)};return o(),()=>{window.removeEventListener("resize",i),cancelAnimationFrame(e)}},[]);let T=async e=>{if(e.preventDefault(),!b.name||!b.email||!b.phone||!b.service)return void z("Please fill in all fields.");z(""),w("submitting");try{let e=a.default.env.NEXT_PUBLIC_BACKEND_URL||"https://techgeekstudio.com",t=await fetch(`${e}/api/leads`,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({name:b.name,email:b.email,phone:b.phone,service_interest:b.service,message:x?`${x.formHeading} request (site-wide CTA form)`:"Free strategy session request (site-wide CTA form)",source_type:"landing_page",turnstile_token:F,...(0,d.C)()})});if(t.ok){let e=await t.json().catch(()=>null);e?.lead_id&&e?.details_token&&_({id:e.lead_id,token:e.details_token}),w("success"),v({name:"",email:"",phone:"",service:x?.service??""}),(0,s.N)("cta_banner_cta",C,"lead_submit"),(0,s.G)("cta_banner",b.service,void 0,x?.intent==="book_call"?void 0:x?.intent)}else{let e=await t.json().catch(()=>null),a=e?.errors?Object.values(e.errors)[0]?.[0]:null;z(a||e?.message||""),w("error")}}catch{w("error")}};return(0,t.jsxs)("section",{className:"cta-banner",ref:g,children:[(0,t.jsx)("canvas",{ref:h,className:"cta-canvas","aria-hidden":"true"}),(0,t.jsx)("div",{className:"cta-noise","aria-hidden":"true"}),(0,t.jsxs)("div",{className:"container cta-inner",children:[(0,t.jsxs)("div",{className:"cta-copy",children:[(0,t.jsxs)("div",{className:"cta-badge",children:[(0,t.jsx)("span",{children:"🚀"}),(0,t.jsx)("span",{children:"Free Strategy Session — No Obligation"})]}),(0,t.jsxs)("h2",{className:"cta-headline",children:["Ready to ",(0,t.jsx)("span",{className:"gradient-text-mint",children:"Find"}),(0,t.jsx)("br",{}),"Your Growth Leaks?"]}),(0,t.jsx)("p",{className:"cta-subtext",children:"Share your website and goals. We'll map the highest-impact SEO, ads, conversion, and follow-up opportunities into a practical growth roadmap."}),(0,t.jsx)("ul",{className:"cta-trust-list",children:["No long-term contracts","Onboarding schedule agreed with you","Clear roadmap before any proposal","Dedicated account manager"].map(e=>(0,t.jsxs)("li",{className:"cta-trust-item",children:[(0,t.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"#2563EB",strokeWidth:"2.5",children:(0,t.jsx)("polyline",{points:"20 6 9 17 4 12"})}),(0,t.jsx)("span",{children:e})]},e))}),(0,t.jsx)("div",{className:"cta-stats-row",children:[{value:"SEO",label:"Demand Discovery"},{value:"Ads",label:"Waste Reduction"},{value:"CRO",label:"Lead Flow Fixes"}].map(e=>(0,t.jsxs)("div",{className:"cta-stat",children:[(0,t.jsx)("span",{className:"cta-stat__value",children:e.value}),(0,t.jsx)("span",{className:"cta-stat__label",children:e.label})]},e.label))})]}),(0,t.jsx)("div",{className:"cta-form-wrap",children:"success"===y&&j&&!k?(0,t.jsx)(n.f,{leadId:j.id,token:j.token,idPrefix:"cta-details",variant:"compact",onDone:()=>N(!0)}):"success"===y?(0,t.jsxs)("div",{className:"cta-success",children:[(0,t.jsx)("div",{className:"cta-success__icon",children:"🎉"}),(0,t.jsx)("h3",{children:"You're on the list!"}),(0,t.jsx)("p",{children:"Our team will reach out within one business day to discuss your goals and next steps."})]}):(0,t.jsxs)("form",{className:"cta-form",onSubmit:T,noValidate:!0,children:[(0,t.jsxs)("div",{className:"cta-form__header",children:[(0,t.jsx)("h3",{children:x?.formHeading??"Get Your Free Audit"}),(0,t.jsx)("p",{children:"Takes 30 seconds. No spam, ever."})]}),(0,t.jsxs)("div",{className:"cta-form__fields",children:[(0,t.jsxs)("div",{className:"cf-field",children:[(0,t.jsx)("span",{className:"cf-field__icon",children:(0,t.jsxs)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,t.jsx)("path",{d:"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"}),(0,t.jsx)("circle",{cx:"12",cy:"7",r:"4"})]})}),(0,t.jsx)("input",{className:"cf-input",type:"text",placeholder:"Your Name",value:b.name,onChange:e=>v({...b,name:e.target.value}),autoComplete:"name"})]}),(0,t.jsxs)("div",{className:"cf-field",children:[(0,t.jsx)("span",{className:"cf-field__icon",children:(0,t.jsxs)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,t.jsx)("rect",{x:"2",y:"4",width:"20",height:"16",rx:"2"}),(0,t.jsx)("polyline",{points:"22 4 12 13 2 4"})]})}),(0,t.jsx)("input",{className:"cf-input",type:"email",placeholder:"Work Email",value:b.email,onChange:e=>v({...b,email:e.target.value}),autoComplete:"email"})]}),(0,t.jsxs)("div",{className:"cf-field",children:[(0,t.jsx)("span",{className:"cf-field__icon",children:(0,t.jsx)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:(0,t.jsx)("path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.8a16 16 0 0 0 6.29 6.29l.88-.88a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"})})}),(0,t.jsx)("input",{className:"cf-input",type:"tel",placeholder:"Phone Number",value:b.phone,onChange:e=>v({...b,phone:e.target.value}),autoComplete:"tel"})]}),(0,t.jsxs)("div",{className:"cf-field",children:[(0,t.jsx)("span",{className:"cf-field__icon",children:(0,t.jsx)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:(0,t.jsx)("path",{d:"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"})})}),(0,t.jsxs)("select",{className:"cf-input cf-select","aria-label":"Select a service",value:b.service,onChange:e=>v({...b,service:e.target.value}),children:[(0,t.jsx)("option",{value:"",children:"Select a Service"}),u.map(e=>(0,t.jsx)("option",{value:e,children:e},e))]})]})]}),(0,t.jsx)(l.f,{onToken:A}),E&&(0,t.jsx)("p",{className:"cf-error",children:E}),"error"===y&&!E&&(0,t.jsx)("p",{className:"cf-error",children:"Something went wrong. Please try again, or email hello@techgeekstudio.com."}),(0,t.jsx)("button",{type:"submit",className:"cf-submit btn btn-primary",disabled:"submitting"===y,children:"submitting"===y?(0,t.jsxs)("span",{style:{display:"flex",alignItems:"center",gap:8},children:[(0,t.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",style:{animation:"cf-spin 0.8s linear infinite"},children:[(0,t.jsx)("path",{d:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",opacity:"0.25"}),(0,t.jsx)("path",{d:"M3 12a9 9 0 0 1 9-9"})]}),"Submitting..."]}):(0,t.jsx)(t.Fragment,{children:S})}),(0,t.jsx)("p",{className:"cf-disclaimer",children:"🔒 100% confidential. No spam. Unsubscribe any time."}),(0,t.jsx)(p.J,{className:"cf-book",children:"Prefer to talk? Book a 20-minute call →"})]})})]}),(0,t.jsx)("style",{children:`
        .cf-book { display: block; margin-top: 0.75rem; text-align: center; font-size: 0.85rem; font-weight: 600; color: var(--color-primary); }
        .cta-banner {
          position: relative;
          padding: clamp(64px, 9vw, 112px) 0;
          background: linear-gradient(135deg, #F8F9FA 0%, #EEF2FF 50%, #F8F9FA 100%);
          overflow: hidden;
        }
        .cta-canvas {
          position: absolute; inset: 0; width: 100%; height: 100%;
          pointer-events: none;
        }
        .cta-noise {
          position: absolute; inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E");
          pointer-events: none; opacity: 0.4;
        }
        .cta-inner {
          position: relative; z-index: 1;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 5rem;
          align-items: center;
        }

        /* LEFT — Copy */
        .cta-copy { display: flex; flex-direction: column; gap: 1.75rem; }
        .cta-badge {
          display: inline-flex; align-items: center; gap: 0.5rem;
          padding: 0.4rem 1.25rem;
          background: rgba(37,99,235,0.08); border: 1px solid rgba(37,99,235,0.25);
          border-radius: 100px; font-size: 0.8rem; color: #2563EB; font-weight: 500;
          width: fit-content;
        }
        .cta-headline {
          font-size: clamp(2rem, 3.5vw, 3.2rem);
          font-weight: 800; line-height: 1.15;
          color: var(--color-text-primary);
          font-family: var(--font-display);
        }
        .cta-subtext {
          font-size: 1rem; color: var(--color-text-secondary);
          line-height: 1.75; max-width: 480px;
        }
        .cta-trust-list { list-style: none; display: flex; flex-direction: column; gap: 0.65rem; }
        .cta-trust-item {
          display: flex; align-items: center; gap: 0.5rem;
          font-size: 0.875rem; color: var(--color-text-secondary);
        }
        .cta-stats-row {
          display: flex; gap: 2rem; flex-wrap: wrap;
          padding-top: 1.5rem; border-top: 1px solid var(--color-border);
        }
        .cta-stat { display: flex; flex-direction: column; gap: 2px; }
        .cta-stat__value {
          font-size: 1.5rem; font-weight: 800;
          color: var(--color-primary); line-height: 1;
          font-family: var(--font-display); letter-spacing: -0.03em;
        }
        .cta-stat__label { font-size: 0.72rem; color: var(--color-text-secondary); font-weight: 500; }

        /* RIGHT — Form */
        .cta-form-wrap {
          background: rgba(15,23,42,0.03);
          border: 1px solid rgba(15, 23, 42, 0.1);
          border-radius: 24px;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          overflow: hidden;
          box-shadow: 0 10px 24px rgba(15,23,42,0.07), 0 32px 72px rgba(15,23,42,0.14), inset 0 1px 0 rgba(255,255,255,0.6);
        }
        .cta-form {
          display: flex; flex-direction: column; gap: 1.25rem;
          padding: 2.25rem;
        }
        .cta-form__header { display: flex; flex-direction: column; gap: 0.35rem; }
        .cta-form__header h3 {
          font-size: 1.35rem; font-weight: 800;
          color: var(--color-text-primary);
          font-family: var(--font-display);
        }
        .cta-form__header p { font-size: 0.82rem; color: var(--color-text-muted); }
        .cta-form__fields { display: flex; flex-direction: column; gap: 0.875rem; }

        .cf-field {
          position: relative;
          display: flex; align-items: center;
          background: rgba(15, 23, 42, 0.05);
          border: 1px solid rgba(15, 23, 42, 0.1);
          border-radius: 12px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .cf-field:focus-within {
          border-color: rgba(37,99,235,0.4);
          box-shadow: 0 0 0 3px rgba(37,99,235,0.08);
        }
        .cf-field__icon {
          display: flex; align-items: center; justify-content: center;
          width: 44px; flex-shrink: 0;
          color: rgba(15, 23, 42, 0.3);
        }
        .cf-input {
          flex: 1; background: transparent; border: none; outline: none;
          padding: 0.875rem 1rem 0.875rem 0;
          color: var(--color-text-primary);
          font-size: 0.9rem; font-family: var(--font-body);
        }
        .cf-input::placeholder { color: rgba(15, 23, 42, 0.3); }
        .cf-select {
          appearance: none; -webkit-appearance: none;
          cursor: pointer;
        }
        .cf-select option { background: #FFFFFF; color: #0F172A; }
        .cf-error { font-size: 0.8rem; color: #7C3AED; padding: 0; margin: -0.5rem 0 0; }
        .cf-submit {
          width: 100%; justify-content: center;
          padding: 0.95rem 1.5rem;
          font-size: 1rem; font-weight: 700;
          margin-top: 0.25rem;
        }
        .cf-disclaimer {
          text-align: center; font-size: 0.72rem;
          color: var(--color-text-muted); margin: -0.5rem 0 0;
        }
        @keyframes cf-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* Success state */
        .cta-success {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; gap: 1rem; text-align: center;
          padding: 3.5rem 2.25rem;
        }
        .cta-success__icon { font-size: 3rem; }
        .cta-success h3 {
          font-size: 1.5rem; font-weight: 800;
          color: var(--color-primary);
          font-family: var(--font-display);
        }
        .cta-success p { font-size: 0.9rem; color: var(--color-text-secondary); max-width: 280px; line-height: 1.65; }

        @media(max-width: 900px) {
          .cta-inner { grid-template-columns: 1fr; gap: 2.5rem; }
          .cta-headline { font-size: clamp(1.8rem, 5vw, 2.6rem); }
        }
        @media(max-width: 600px) {
          .cta-banner { padding: 4rem 0; }
          .cta-form { padding: 1.5rem; }
          .cta-stats-row { gap: 1.25rem; }
          .cta-copy { gap: 1.25rem; }
        }
        @media(max-width: 480px) {
          .cta-banner { padding: 3rem 0; }
          .cta-headline { font-size: clamp(1.6rem, 7vw, 2.2rem); }
          .cta-badge { font-size: 0.72rem; padding: 0.35rem 0.875rem; }
          .cta-subtext { font-size: 0.9rem; }
          .cta-stats-row { gap: 1rem; padding-top: 1.25rem; }
          .cta-stat__value { font-size: 1.25rem; }
        }
      `})]})}])},52050,e=>{var a=e.i(43476),t=e.i(22016),r=e.i(61984);e.s(["f",0,function({service:e,heading:i}){let o=(0,r.B)(e);return 0===o.length?null:(0,a.jsxs)("section",{className:"cpromo",children:[(0,a.jsxs)("div",{className:"container",children:[(0,a.jsx)("span",{className:"section-label",children:"Free Calculators"}),(0,a.jsx)("h2",{className:"cpromo__title",children:i??"Run the numbers before you decide"}),(0,a.jsx)("div",{className:"cpromo__grid",children:o.map(e=>(0,a.jsxs)(t.default,{href:e.href,className:"cpromo__card",children:[(0,a.jsx)("span",{className:"cpromo__icon","aria-hidden":"true",children:e.icon}),(0,a.jsx)("span",{className:"cpromo__name",children:e.title}),(0,a.jsx)("span",{className:"cpromo__desc",children:e.desc}),(0,a.jsx)("span",{className:"cpromo__go",children:"Open the calculator →"})]},e.href))})]}),(0,a.jsx)("style",{children:`
        .cpromo { padding: clamp(40px, 6vw, 64px) 0; border-top: 1px solid var(--color-border); background: var(--color-bg); }
        .cpromo__title { font-size: clamp(1.4rem, 3vw, 2rem); font-weight: 800; margin: 0.75rem 0 1.5rem; text-wrap: balance; }
        .cpromo__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; }
        .cpromo__card { display: flex; flex-direction: column; gap: 0.4rem; padding: 1.25rem 1.35rem; border-radius: 16px; border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-primary); text-decoration: none; transition: border-color 0.2s, transform 0.2s; }
        .cpromo__card:hover, .cpromo__card:focus-visible { border-color: #2563EB; transform: translateY(-2px); }
        .cpromo__icon { font-size: 1.5rem; }
        .cpromo__name { font-weight: 700; font-size: 1.02rem; }
        .cpromo__desc { color: var(--color-text-secondary); font-size: 0.9rem; line-height: 1.6; }
        .cpromo__go { color: #2563EB; font-weight: 600; font-size: 0.85rem; margin-top: 0.2rem; }
        @media (prefers-reduced-motion: reduce) { .cpromo__card { transition: none; } .cpromo__card:hover { transform: none; } }
      `})]})}])},61984,e=>{let a=[{href:"/tools/marketing-roi-calculator/",icon:"💹",title:"Marketing ROI Calculator",desc:"See the return, cost per customer and payback on a marketing budget, agency fees included.",services:["seo","ppc","google-ads","social-media","lead-generation","content-marketing","email-marketing","local-seo","ai-marketing","conversion-rate-optimization"]},{href:"/tools/website-cost-calculator/",icon:"🧱",title:"Website Cost Calculator",desc:"Scope your website, see what drives its cost and get a quote for exactly that scope.",services:["web-design","web-development","wordpress-development","cms-development","shopify","ui-ux","app-development"]},{href:"/tools/seo-roi-calculator/",icon:"📈",title:"SEO ROI Calculator",desc:"Estimate the leads, customers and revenue organic search could bring in.",services:["seo","technical-seo","local-seo","ecommerce-seo","content-marketing"]},{href:"/tools/cost-per-lead-calculator/",icon:"🎯",title:"Cost Per Lead Calculator",desc:"Work out your cost per lead, cost per customer and return on ad spend.",services:["ppc","google-ads","lead-generation","conversion-rate-optimization","social-media"]},{href:"/tools/ad-budget-calculator/",icon:"💸",title:"Ad Budget Split Calculator",desc:"Split a monthly budget between Google and Meta and compare the leads each returns.",services:["ppc","google-ads","social-media"]},{href:"/tools/ai-agent-savings-calculator/",icon:"🤖",title:"AI Automation Savings Calculator",desc:"See the savings, payback and ROI of automating repetitive work.",services:["ai-agents","ai-automation","marketing-automation","whatsapp-marketing","crm"]}];e.s(["C",0,[{id:"starter",label:"Starter",monthly:25e3,annual:2e4},{id:"growth",label:"Growth",monthly:55e3,annual:45e3},{id:"scale",label:"Scale",monthly:12e4,annual:99e3}],"B",0,function(e,t=2){return e?a.filter(a=>a.services.includes(e)).slice(0,t):[]}])},45025,e=>{function a(e){return(e||"").replace(/\\u([0-9a-f]{4})/gi,(e,a)=>String.fromCharCode(parseInt(a,16))).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,"").replace(/!\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/<[^>]*>/g," ").replace(/^\s{0,3}#{1,6}\s+/gm,"").replace(/^\s*[-*>]\s+/gm,"").replace(/(\*\*|__|~~|`)/g,"").replace(/\*([^*\n]+)\*/g,"$1").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&#(?:39|x27);/gi,"'").replace(/\s+/g," ").trim()}e.s(["S",0,a,"C",0,function(e){return/<h[2-6]\b[^>]*>\s*(?:<[^>]+>\s*)*(?:\d+[.)]\s*)?(?:frequently asked questions|faqs?)(?:\s*[:—–-][\s\S]*?)?\s*(?:<\/[^>]+>\s*)*<\/h[2-6]>/i.test(e)},"T",0,function(e,t,r){let i=a(r).toLocaleLowerCase();return[...new Set((t?.length?t:a(e).split(/(?<=[.!?])\s+/)).map(a))].filter(e=>e.length>25&&e.toLocaleLowerCase()!==i).slice(0,6)},"Y",0,function(e){return a(e).replace(/^\d+(?:\.\d+)*[.)]\s+/,"")}])},90286,e=>{var a=e.i(81589);e.s(["W",0,{ppc:"google-ads","ai-agents":"ai-automation","ai-marketing":"ai-automation","cms-development":"web-development","ui-ux":"web-design"},"c",0,function(e,t){let r=` ${`${e} ${t??""}`.toLowerCase()} `,i=a.default.rules.find(e=>e.terms.some(e=>r.includes(e)));return i?i.service:null}])}],81589,(e,a,t)=>{a.exports={_comment:"Which service a blog post belongs to, by words in its title or target keyword. First matching rule wins, so specific services come before broad ones. Used at build time (scripts/generate-topic-reads.mjs) and by blog posts (lib/topics.ts).",rules:[{service:"marketing-automation",label:"Marketing automation",terms:["marketing automation","email automation","drip","lead nurturing","nurture sequence","lead scoring","automate lead","follow-up automation","crm automation"]},{service:"whatsapp-marketing",label:"WhatsApp",terms:["whatsapp"]},{service:"email-marketing",label:"Email marketing",terms:["email marketing","email campaign","newsletter","open rate"]},{service:"crm",label:"CRM",terms:["crm"]},{service:"ecommerce-seo",label:"Ecommerce SEO",terms:["ecommerce seo","e-commerce seo","shopify seo","woocommerce seo","product page seo","category page seo","store seo"]},{service:"shopify",label:"Ecommerce",terms:["shopify","ecommerce","e-commerce","woocommerce","online store"]},{service:"app-development",label:"App development",terms:["app development","mobile app","android app","ios app","flutter","react native","app developer","app developers","app agency"]},{service:"conversion-rate-optimization",label:"Conversion optimisation",terms:["conversion rate"," cro ","a/b test","ab test","landing page optimi","no enquiries","no leads from website","bounce rate","form abandonment"]},{service:"lead-generation",label:"Lead generation",terms:["lead generation","lead gen","generate leads","more leads","qualified leads","lead magnet","lead follow","speed to lead"]},{service:"local-seo",label:"Local SEO",terms:["local seo","google business profile","google my business","gmb","near me","map pack","local search"]},{service:"google-ads",label:"Google Ads",terms:["google ads","ppc","pay per click","search ads","performance max","adwords","cost per click","ad budget","paid search","performance marketing"]},{service:"social-media",label:"Social media",terms:["social media","instagram","facebook","linkedin","reels","youtube","influencer","meta ads"]},{service:"ai-automation",label:"AI & automation",terms:["ai agent","ai automation","automation","chatbot","chatgpt","gemini","llm","generative engine","ai seo","artificial intelligence"," ai "]},{service:"wordpress-development",label:"WordPress",terms:["wordpress","woocommerce development","elementor","gutenberg","wp plugin"]},{service:"web-development",label:"Web development",terms:["website development","web development","web developer","web app","next.js","nextjs","laravel","website migration","website cost"]},{service:"technical-seo",label:"Technical SEO",terms:["technical seo","core web vitals","page speed","site speed","crawl","indexing","site audit","schema markup","structured data","sitemap","robots.txt","site migration"]},{service:"web-design",label:"Websites",terms:["website","web design","landing page","cms","ui/ux","ux design"]},{service:"graphic-design",label:"Design",terms:["graphic design","logo design","branding"]},{service:"content-marketing",label:"Content marketing",terms:["content marketing","content strategy","copywriting","blog writing"]},{service:"seo",label:"SEO",terms:["seo","search engine","ranking","rank","search console","backlink","keyword","google update","spam update","serp"]}]}},3303,(e,a,t)=>{a.exports=e.r(79520)}]);