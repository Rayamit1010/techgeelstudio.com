(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,[41224,e=>{var t=e.i(47167),a=e.i(43476),r=e.i(45025),i=e.i(71645),l=e.i(22016),s=e.i(25164),n=e.i(93977);let o={seo:{name:"SEO",color:"#2563EB"},ppc:{name:"PPC",color:"#4338CA"},"social-media":{name:"Social Media",color:"#7C3AED"},"web-design":{name:"Web Design",color:"#2563EB"},"content-marketing":{name:"Content Marketing",color:"#4338CA"},shopify:{name:"Shopify",color:"#2563EB"},"app-development":{name:"App Development",color:"#7C3AED"},"ai-automation":{name:"AI & Automation",color:"#4338CA"},"ai-agents":{name:"AI & Automation",color:"#4338CA"},"local-seo":{name:"Local SEO",color:"#2563EB"}};function c({text:e}){return(0,a.jsx)(a.Fragment,{children:e.split(/\n+/).map((e,t)=>e.trim()&&(0,a.jsx)("p",{children:(0,r.S)(e)},t))})}e.s(["default",0,function({slug:e,initialItem:r=null}){let[d,m]=(0,i.useState)(r),[p,u]=(0,i.useState)(!r);if((0,i.useEffect)(()=>{let a=t.default.env.NEXT_PUBLIC_BACKEND_URL||"";fetch(`${a}/api/portfolio/${e}`).then(e=>e.json()).then(e=>{let t=e?.item||e?.data;t?.title&&m(t)}).catch(()=>{}).finally(()=>u(!1))},[e]),p&&!d)return(0,a.jsxs)("div",{className:"container",style:{padding:"8rem 0",textAlign:"center"},children:[(0,a.jsx)("div",{className:"skeleton-line",style:{width:"60%",height:40,margin:"0 auto 1rem",borderRadius:8}}),(0,a.jsx)("div",{className:"skeleton-line",style:{width:"40%",height:20,margin:"0 auto",borderRadius:8}})]});if(!d)return(0,a.jsxs)("div",{className:"container",style:{padding:"8rem 0",textAlign:"center"},children:[(0,a.jsx)("h2",{children:"Case Study Not Found"}),(0,a.jsx)("p",{style:{color:"var(--color-text-secondary)",margin:"1rem 0 2rem"},children:"This case study may have been moved or removed."}),(0,a.jsx)(l.default,{href:"/portfolio",className:"btn btn-primary",children:"Browse All Case Studies"})]});let h=o[d.service_type||""]||{name:d.service_type||"Digital Marketing",color:"#2563EB"},f=h.color,g=function(e){if(!e)return[];if(Array.isArray(e))return e;try{let t=JSON.parse(e);return Array.isArray(t)?t:[]}catch{return[]}}(d.results_metrics),x=function(e){let t;if(!e)return null;if("string"==typeof e)try{t=JSON.parse(e)}catch{return{text:e,author:""}}else t=e;return t?.text?{text:t.text,author:t.author||t.name||""}:null}(d.testimonial),v=d.hero_image||d.thumbnail,b=[{heading:"The Challenge",body:d.challenge},{heading:"Our Strategy",body:d.strategy},{heading:"Execution",body:d.execution},{heading:"The Results",body:d.results_detail}];return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("section",{className:"section-padding",style:{background:"var(--color-bg-dark)"},children:(0,a.jsxs)("div",{className:"container",style:{maxWidth:900},children:[(0,a.jsx)("div",{style:{marginBottom:"1rem"},children:(0,a.jsx)(l.default,{href:"/portfolio",style:{color:"var(--color-text-muted)",fontSize:"0.875rem",textDecoration:"none"},children:"← Back to Portfolio"})}),(0,a.jsxs)("div",{style:{display:"flex",gap:"0.75rem",alignItems:"center",marginBottom:"1.5rem",flexWrap:"wrap"},children:[(0,a.jsx)("span",{className:"pf-detail-cat",style:{color:f,background:`${f}18`},children:h.name}),(d.tags||[]).map(e=>(0,a.jsx)("span",{className:"pf-detail-tag",children:e},e))]}),(0,a.jsx)("h1",{style:{fontSize:"clamp(1.75rem,3.5vw,2.75rem)",fontWeight:800,lineHeight:1.2},children:d.title}),(0,a.jsxs)("div",{className:"pf-detail-meta",children:[d.client_name&&(0,a.jsxs)("div",{children:[(0,a.jsx)("span",{className:"pf-detail-meta__label",children:"Client"}),(0,a.jsx)("span",{children:d.client_name})]}),d.industry&&(0,a.jsxs)("div",{children:[(0,a.jsx)("span",{className:"pf-detail-meta__label",children:"Industry"}),(0,a.jsx)("span",{children:d.industry})]}),d.duration&&(0,a.jsxs)("div",{children:[(0,a.jsx)("span",{className:"pf-detail-meta__label",children:"Timeline"}),(0,a.jsx)("span",{children:d.duration})]})]}),g.length>0&&(0,a.jsx)("div",{className:"pf-detail-metrics",children:g.map(e=>(0,a.jsxs)("div",{className:"pf-detail-metric",style:{borderColor:`${f}30`,background:`${f}08`},children:[(0,a.jsx)("div",{className:"pf-detail-metric__value",style:{color:f},children:e.value}),(0,a.jsx)("div",{className:"pf-detail-metric__label",children:e.label})]},e.label))})]})}),(0,a.jsx)("section",{className:"section-padding",style:{background:"var(--color-bg)"},children:(0,a.jsxs)("div",{className:"container",style:{maxWidth:900},children:[v&&(0,a.jsx)("div",{className:"pf-detail-img",children:(0,a.jsx)(s.default,{src:v,alt:d.title,width:900,height:500,priority:!0,sizes:"(max-width: 900px) 100vw, 900px",style:{objectFit:"cover",width:"100%",height:"auto",borderRadius:"var(--radius-xl)"},unoptimized:!0})}),(0,a.jsx)("div",{className:"pf-detail-content",children:b.map(({heading:e,body:t})=>t&&(0,a.jsxs)("div",{children:[(0,a.jsx)("h2",{children:e}),(0,a.jsx)(c,{text:t})]},e))}),d.is_illustrative&&(0,a.jsxs)("aside",{className:"pf-illustrative",role:"note",children:[(0,a.jsx)("strong",{children:"Illustrative example."})," This case study shows the approach we take and the kind of outcome it is designed to produce. It is not a record of a specific client engagement, and the company name, quote and figures are not real."," ",(0,a.jsx)(l.default,{href:"/portfolio",children:"See the real client sites we have built"}),"."]}),x&&(0,a.jsxs)("blockquote",{className:"pf-detail-quote",style:{borderColor:`${f}40`},children:[(0,a.jsxs)("p",{children:["“",x.text,"”"]}),x.author&&(0,a.jsxs)("footer",{children:["— ",x.author,d.is_illustrative&&(0,a.jsx)("span",{className:"pf-quote-tag",children:"illustrative, not a real quote"})]})]})]})}),(0,a.jsx)(n.default,{}),(0,a.jsx)("style",{children:`
        /* Illustrative-case notice. Deliberately prominent: a disclaimer a
           reader can skim past is not a disclaimer. */
        .pf-illustrative { margin: 0 0 1.75rem; padding: 1rem 1.15rem; border-radius: 12px;
          background: #FEF3C7; border: 1px solid #FCD34D; color: #713F12;
          font-size: 0.94rem; line-height: 1.6; }
        .pf-illustrative strong { color: #713F12; }
        .pf-illustrative a { color: #92400E; text-decoration: underline; font-weight: 600; }
        .pf-quote-tag { display: inline-block; margin-left: 0.55rem; padding: 0.12rem 0.5rem;
          border-radius: 999px; background: #FEF3C7; border: 1px solid #FCD34D;
          color: #713F12; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.01em;
          text-transform: none; }

        .pf-detail-cat { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; padding: 0.3rem 0.75rem; border-radius: 100px; }
        .pf-detail-tag { font-size: 0.75rem; color: var(--color-text-muted); background: var(--color-bg-card); border: 1px solid var(--color-border); padding: 0.2rem 0.6rem; border-radius: 100px; }
        .pf-detail-meta { display: flex; gap: 2.5rem; flex-wrap: wrap; margin-top: 1.5rem; }
        .pf-detail-meta > div { display: flex; flex-direction: column; gap: 0.2rem; }
        .pf-detail-meta__label { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--color-text-muted); }
        .pf-detail-meta > div > span:last-child { font-weight: 600; color: var(--color-text-primary); }
        .pf-detail-metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem; margin-top: 2rem; }
        .pf-detail-metric { padding: 1.25rem 1.5rem; border: 1px solid; border-radius: var(--radius-lg); }
        .pf-detail-metric__value { font-size: 1.5rem; font-weight: 800; }
        .pf-detail-metric__label { font-size: 0.8rem; color: var(--color-text-secondary); margin-top: 0.25rem; }
        .pf-detail-img { border-radius: var(--radius-xl); overflow: hidden; margin-bottom: 3rem; }
        .pf-detail-img img { width: 100%; height: auto; }
        .pf-detail-content { line-height: 1.9; color: var(--color-text-secondary); }
        .pf-detail-content h2 { font-size: 1.5rem; font-weight: 700; color: var(--color-text-primary); margin: 2.5rem 0 1rem; }
        .pf-detail-content h2:first-child { margin-top: 0; }
        .pf-detail-content p { margin-bottom: 1.25rem; }
        .pf-detail-quote { margin: 3rem 0 0; padding: 1.75rem 2rem; border-left: 3px solid; background: var(--color-bg-card); border-radius: var(--radius-lg); }
        .pf-detail-quote p { font-size: 1.05rem; line-height: 1.8; color: var(--color-text-primary); font-style: italic; margin-bottom: 0.75rem; }
        .pf-detail-quote footer { font-size: 0.85rem; color: var(--color-text-muted); }
      `})]})}])},27977,e=>{e.i(43476);var t=e.i(71645);let a="tgs_vid";var r=e.i(58249);e.s(["f",0,function(e,i){let[l,s]=(0,t.useState)(i[0]);return(0,t.useEffect)(()=>{let t=function(e,t){if(0===t.length)return"control";try{let a=new URLSearchParams(window.location.search).get(`exp_${e}`);if(a&&t.includes(a))return a}catch{}return t[function(e){let t=0;for(let a=0;a<e.length;a++)t=Math.imul(t,31)+e.charCodeAt(a)|0;return Math.abs(t)}(`${function(){try{let e=localStorage.getItem(a);return e||(e=Math.random().toString(36).slice(2)+Date.now().toString(36),localStorage.setItem(a,e)),e}catch{return"anon"}}()}:${e}`)%t.length]}(e,i);s(t);try{let a=`tgs_exp_${e}`;sessionStorage.getItem(a)||(sessionStorage.setItem(a,t),(0,r.p)(e,t))}catch{(0,r.p)(e,t)}},[e]),l}],27977)},2236,e=>{var t=e.i(47167),a=e.i(43476),r=e.i(71645),i=e.i(12623);e.s(["f",0,function({leadId:e,token:l,onDone:s,idPrefix:n,variant:o="light"}){let[c,d]=(0,r.useState)({company:"",website:"",goal:"",budget_range:"",message:""}),[m,p]=(0,r.useState)("idle"),[u,h]=(0,r.useState)(""),f=e=>t=>d(a=>({...a,[e]:t.target.value})),g=async a=>{if(a.preventDefault(),!Object.values(c).some(e=>""!==e.trim()))return void s(!1);p("sending"),h("");try{let a=t.default.env.NEXT_PUBLIC_BACKEND_URL||"",r=await fetch(`${a}/api/leads/${e}/details`,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({...c,details_token:l})});if(!r.ok){let e=await r.json().catch(()=>null);throw Error(e?.message||"Those details could not be saved.")}s(!0)}catch(e){p("error"),h(e instanceof Error?e.message:"Those details could not be saved.")}},x=e=>`${n}-${e}`;return(0,a.jsxs)("form",{className:`lds lds--${o}`,onSubmit:g,noValidate:!0,children:[(0,a.jsxs)("p",{className:"lds-lead",children:[(0,a.jsx)("strong",{children:"Your request is in."})," Two quick answers help us prepare something specific for your call. Optional."]}),(0,a.jsxs)("div",{className:"lds-grid",children:[(0,a.jsxs)("div",{className:"lds-field",children:[(0,a.jsx)("label",{htmlFor:x("company"),children:"Business name"}),(0,a.jsx)("input",{id:x("company"),value:c.company,onChange:f("company"),autoComplete:"organization",placeholder:"Your company"})]}),(0,a.jsxs)("div",{className:"lds-field",children:[(0,a.jsx)("label",{htmlFor:x("website"),children:"Website"}),(0,a.jsx)("input",{id:x("website"),value:c.website,onChange:f("website"),autoComplete:"url",inputMode:"url",placeholder:"yourbusiness.com"})]}),(0,a.jsxs)("div",{className:"lds-field",children:[(0,a.jsx)("label",{htmlFor:x("goal"),children:"What are you looking to achieve?"}),(0,a.jsxs)("select",{id:x("goal"),value:c.goal,onChange:f("goal"),children:[(0,a.jsx)("option",{value:"",children:"Choose one"}),i.z.map(e=>(0,a.jsx)("option",{value:e,children:e},e))]})]}),(0,a.jsxs)("div",{className:"lds-field",children:[(0,a.jsx)("label",{htmlFor:x("budget"),children:"Monthly marketing budget"}),(0,a.jsxs)("select",{id:x("budget"),value:c.budget_range,onChange:f("budget_range"),children:[(0,a.jsx)("option",{value:"",children:"Prefer not to say"}),i.T.map(e=>(0,a.jsx)("option",{value:e.value,children:e.label},e.value))]})]}),(0,a.jsxs)("div",{className:"lds-field lds-field--wide",children:[(0,a.jsx)("label",{htmlFor:x("message"),children:"Anything we should know? "}),(0,a.jsx)("textarea",{id:x("message"),rows:3,value:c.message,onChange:f("message"),placeholder:"Current challenge, timeline, competitors…"})]})]}),u&&(0,a.jsx)("p",{className:"lds-error",role:"alert",children:u}),(0,a.jsxs)("div",{className:"lds-actions",children:[(0,a.jsx)("button",{type:"submit",className:"btn btn-primary",disabled:"sending"===m,children:"sending"===m?"Saving…":"Send details"}),(0,a.jsx)("button",{type:"button",className:"lds-skip",onClick:()=>s(!1),children:"Skip"})]}),(0,a.jsx)("style",{children:`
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
      `})]})}])},89171,e=>{var t=e.i(47167),a=e.i(43476),r=e.i(71645),i=e.i(3303);let l=t.default.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY||"";e.s(["f",0,function({onToken:e}){let t=(0,r.useRef)(null),s=(0,r.useRef)(!1),n=(0,r.useRef)(e);return((0,r.useEffect)(()=>{n.current=e},[e]),(0,r.useEffect)(()=>{if(!l)return;let e=setInterval(()=>{let a=window.turnstile;a&&t.current&&!s.current&&(s.current=!0,clearInterval(e),a.render(t.current,{sitekey:l,theme:"dark",callback:e=>n.current(e),"expired-callback":()=>n.current(""),"error-callback":()=>n.current("")}))},200);return()=>clearInterval(e)},[]),l)?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(i.default,{src:"https://challenges.cloudflare.com/turnstile/v0/api.js",strategy:"afterInteractive"}),(0,a.jsx)("div",{ref:t,style:{margin:"0.5rem 0"},"aria-label":"Security check"})]}):null}])},93977,e=>{var t=e.i(47167),a=e.i(43476),r=e.i(71645),i=e.i(7361),l=e.i(27977),s=e.i(58249),n=e.i(89171),o=e.i(2236),c=e.i(18566),d=e.i(65012),m=e.i(12623),p=e.i(5227);let u=m.w;e.s(["default",0,function({serviceSlug:e}={}){let h=(0,r.useRef)(null),f=(0,r.useRef)(null);(0,i.F)(()=>{i.e.from(".cta-copy",{opacity:0,x:-40,duration:.7,ease:"power3.out",scrollTrigger:{trigger:h.current,start:"top 80%",toggleActions:"play none none none"}}),i.e.from(".cta-form-wrap",{opacity:0,x:40,duration:.7,delay:.15,ease:"power3.out",scrollTrigger:{trigger:h.current,start:"top 80%",toggleActions:"play none none none"}})},h,[]);let g=(0,c.usePathname)(),x=m.X[e??(0,m.Z)(g)??""],[v,b]=(0,r.useState)({name:"",email:"",phone:"",service:x?.service??""}),[y,j]=(0,r.useState)("idle"),[w,_]=(0,r.useState)(null),[N,k]=(0,r.useState)(!1),C=(0,l.f)("cta_banner_cta",["control","v1"]),S=x?`${x.label} →`:"v1"===C?"Book My Free Strategy Call →":"Get My Growth Audit →",[F,z]=(0,r.useState)(""),[E,A]=(0,r.useState)("");(0,r.useEffect)(()=>{let e,t=f.current;if(!t)return;let a=t.getContext("2d");if(!a)return;let r=0,i=()=>{t.width=t.offsetWidth,t.height=t.offsetHeight};i(),window.addEventListener("resize",i);let l=()=>{let{width:i,height:s}=t;a.clearRect(0,0,i,s),[{x:.15+.1*Math.sin(.5*r),y:.4+.2*Math.cos(.3*r),r:.4,color:"rgba(37,99,235,0.10)"},{x:.75+.1*Math.cos(.4*r),y:.5+.15*Math.sin(.6*r),r:.35,color:"rgba(67,56,202,0.13)"},{x:.5+.15*Math.sin(.7*r),y:.15+.1*Math.cos(.5*r),r:.22,color:"rgba(124,58,237,0.08)"}].forEach(e=>{let t=a.createRadialGradient(e.x*i,e.y*s,0,e.x*i,e.y*s,e.r*Math.max(i,s));t.addColorStop(0,e.color),t.addColorStop(1,"transparent"),a.fillStyle=t,a.fillRect(0,0,i,s)}),r+=.008,e=requestAnimationFrame(l)};return l(),()=>{window.removeEventListener("resize",i),cancelAnimationFrame(e)}},[]);let T=async e=>{if(e.preventDefault(),!v.name||!v.email||!v.phone||!v.service)return void z("Please fill in all fields.");z(""),j("submitting");try{let e=t.default.env.NEXT_PUBLIC_BACKEND_URL||"https://techgeekstudio.com",a=await fetch(`${e}/api/leads`,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({name:v.name,email:v.email,phone:v.phone,service_interest:v.service,message:x?`${x.formHeading} request (site-wide CTA form)`:"Free strategy session request (site-wide CTA form)",source_type:"landing_page",turnstile_token:E,...(0,d.C)()})});if(a.ok){let e=await a.json().catch(()=>null);e?.lead_id&&e?.details_token&&_({id:e.lead_id,token:e.details_token}),j("success"),b({name:"",email:"",phone:"",service:x?.service??""}),(0,s.N)("cta_banner_cta",C,"lead_submit"),(0,s.G)("cta_banner",v.service,void 0,x?.intent==="book_call"?void 0:x?.intent)}else{let e=await a.json().catch(()=>null),t=e?.errors?Object.values(e.errors)[0]?.[0]:null;z(t||e?.message||""),j("error")}}catch{j("error")}};return(0,a.jsxs)("section",{className:"cta-banner",ref:h,children:[(0,a.jsx)("canvas",{ref:f,className:"cta-canvas","aria-hidden":"true"}),(0,a.jsx)("div",{className:"cta-noise","aria-hidden":"true"}),(0,a.jsxs)("div",{className:"container cta-inner",children:[(0,a.jsxs)("div",{className:"cta-copy",children:[(0,a.jsxs)("div",{className:"cta-badge",children:[(0,a.jsx)("span",{children:"🚀"}),(0,a.jsx)("span",{children:"Free Strategy Session — No Obligation"})]}),(0,a.jsxs)("h2",{className:"cta-headline",children:["Ready to ",(0,a.jsx)("span",{className:"gradient-text-mint",children:"Find"}),(0,a.jsx)("br",{}),"Your Growth Leaks?"]}),(0,a.jsx)("p",{className:"cta-subtext",children:"Share your website and goals. We'll map the highest-impact SEO, ads, conversion, and follow-up opportunities into a practical growth roadmap."}),(0,a.jsx)("ul",{className:"cta-trust-list",children:["No long-term contracts","Onboarding schedule agreed with you","Clear roadmap before any proposal","Dedicated account manager"].map(e=>(0,a.jsxs)("li",{className:"cta-trust-item",children:[(0,a.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"#2563EB",strokeWidth:"2.5",children:(0,a.jsx)("polyline",{points:"20 6 9 17 4 12"})}),(0,a.jsx)("span",{children:e})]},e))}),(0,a.jsx)("div",{className:"cta-stats-row",children:[{value:"SEO",label:"Demand Discovery"},{value:"Ads",label:"Waste Reduction"},{value:"CRO",label:"Lead Flow Fixes"}].map(e=>(0,a.jsxs)("div",{className:"cta-stat",children:[(0,a.jsx)("span",{className:"cta-stat__value",children:e.value}),(0,a.jsx)("span",{className:"cta-stat__label",children:e.label})]},e.label))})]}),(0,a.jsx)("div",{className:"cta-form-wrap",children:"success"===y&&w&&!N?(0,a.jsx)(o.f,{leadId:w.id,token:w.token,idPrefix:"cta-details",variant:"compact",onDone:()=>k(!0)}):"success"===y?(0,a.jsxs)("div",{className:"cta-success",children:[(0,a.jsx)("div",{className:"cta-success__icon",children:"🎉"}),(0,a.jsx)("h3",{children:"You're on the list!"}),(0,a.jsx)("p",{children:"Our team will reach out within one business day to discuss your goals and next steps."})]}):(0,a.jsxs)("form",{className:"cta-form",onSubmit:T,noValidate:!0,children:[(0,a.jsxs)("div",{className:"cta-form__header",children:[(0,a.jsx)("h3",{children:x?.formHeading??"Get Your Free Audit"}),(0,a.jsx)("p",{children:"Takes 30 seconds. No spam, ever."})]}),(0,a.jsxs)("div",{className:"cta-form__fields",children:[(0,a.jsxs)("div",{className:"cf-field",children:[(0,a.jsx)("span",{className:"cf-field__icon",children:(0,a.jsxs)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,a.jsx)("path",{d:"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"}),(0,a.jsx)("circle",{cx:"12",cy:"7",r:"4"})]})}),(0,a.jsx)("input",{className:"cf-input",type:"text",placeholder:"Your Name",value:v.name,onChange:e=>b({...v,name:e.target.value}),autoComplete:"name"})]}),(0,a.jsxs)("div",{className:"cf-field",children:[(0,a.jsx)("span",{className:"cf-field__icon",children:(0,a.jsxs)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,a.jsx)("rect",{x:"2",y:"4",width:"20",height:"16",rx:"2"}),(0,a.jsx)("polyline",{points:"22 4 12 13 2 4"})]})}),(0,a.jsx)("input",{className:"cf-input",type:"email",placeholder:"Work Email",value:v.email,onChange:e=>b({...v,email:e.target.value}),autoComplete:"email"})]}),(0,a.jsxs)("div",{className:"cf-field",children:[(0,a.jsx)("span",{className:"cf-field__icon",children:(0,a.jsx)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:(0,a.jsx)("path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.8a16 16 0 0 0 6.29 6.29l.88-.88a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"})})}),(0,a.jsx)("input",{className:"cf-input",type:"tel",placeholder:"Phone Number",value:v.phone,onChange:e=>b({...v,phone:e.target.value}),autoComplete:"tel"})]}),(0,a.jsxs)("div",{className:"cf-field",children:[(0,a.jsx)("span",{className:"cf-field__icon",children:(0,a.jsx)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:(0,a.jsx)("path",{d:"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"})})}),(0,a.jsxs)("select",{className:"cf-input cf-select","aria-label":"Select a service",value:v.service,onChange:e=>b({...v,service:e.target.value}),children:[(0,a.jsx)("option",{value:"",children:"Select a Service"}),u.map(e=>(0,a.jsx)("option",{value:e,children:e},e))]})]})]}),(0,a.jsx)(n.f,{onToken:A}),F&&(0,a.jsx)("p",{className:"cf-error",children:F}),"error"===y&&!F&&(0,a.jsx)("p",{className:"cf-error",children:"Something went wrong. Please try again, or email hello@techgeekstudio.com."}),(0,a.jsx)("button",{type:"submit",className:"cf-submit btn btn-primary",disabled:"submitting"===y,children:"submitting"===y?(0,a.jsxs)("span",{style:{display:"flex",alignItems:"center",gap:8},children:[(0,a.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",style:{animation:"cf-spin 0.8s linear infinite"},children:[(0,a.jsx)("path",{d:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",opacity:"0.25"}),(0,a.jsx)("path",{d:"M3 12a9 9 0 0 1 9-9"})]}),"Submitting..."]}):(0,a.jsx)(a.Fragment,{children:S})}),(0,a.jsx)("p",{className:"cf-disclaimer",children:"🔒 100% confidential. No spam. Unsubscribe any time."}),(0,a.jsx)(p.J,{className:"cf-book",children:"Prefer to talk? Book a 20-minute call →"})]})})]}),(0,a.jsx)("style",{children:`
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
      `})]})}])},45025,e=>{function t(e){return(e||"").replace(/\\u([0-9a-f]{4})/gi,(e,t)=>String.fromCharCode(parseInt(t,16))).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,"").replace(/!\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/<[^>]*>/g," ").replace(/^\s{0,3}#{1,6}\s+/gm,"").replace(/^\s*[-*>]\s+/gm,"").replace(/(\*\*|__|~~|`)/g,"").replace(/\*([^*\n]+)\*/g,"$1").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&#(?:39|x27);/gi,"'").replace(/\s+/g," ").trim()}e.s(["S",0,t,"C",0,function(e){return/<h[2-6]\b[^>]*>\s*(?:<[^>]+>\s*)*(?:\d+[.)]\s*)?(?:frequently asked questions|faqs?)(?:\s*[:—–-][\s\S]*?)?\s*(?:<\/[^>]+>\s*)*<\/h[2-6]>/i.test(e)},"T",0,function(e,a,r){let i=t(r).toLocaleLowerCase();return[...new Set((a?.length?a:t(e).split(/(?<=[.!?])\s+/)).map(t))].filter(e=>e.length>25&&e.toLocaleLowerCase()!==i).slice(0,6)},"Y",0,function(e){return t(e).replace(/^\d+(?:\.\d+)*[.)]\s+/,"")}])}],3303,(e,t,a)=>{t.exports=e.r(79520)}]);