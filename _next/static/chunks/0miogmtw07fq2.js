(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,[78982,e=>{var r=e.i(43476),t=e.i(28367);function a(){return(0,r.jsxs)("aside",{className:"card","aria-label":"Terms at a glance",style:{padding:"1.5rem",margin:"2rem auto",maxWidth:960},children:[(0,r.jsx)("h2",{style:{fontSize:"1.25rem",marginBottom:"1rem"},children:"Terms at a glance"}),(0,r.jsx)("ul",{style:{paddingLeft:"1.25rem",lineHeight:1.8,color:"var(--color-text-secondary)"},children:Object.values(t.f).map(e=>(0,r.jsx)("li",{children:e},e))})]})}var n=e.i(71645),i=e.i(22016),l=e.i(7361),s=e.i(93977);let o=e=>`₹${Math.round(e).toLocaleString("en-IN")}`;function c(){let[e,t]=(0,n.useState)(55e3),[a,i]=(0,n.useState)(75e3),[l,s]=(0,n.useState)(50),[c,d]=(0,n.useState)(20),m=(0,n.useMemo)(()=>{let r=l/100*a,t=r>0?Math.ceil(e/r):0,n=c>0?Math.ceil(t/(c/100)):0;return{deals:t,leads:n,maxCac:c/100*r}},[e,a,l,c]),p=(e,t,a,n,i,l,s)=>(0,r.jsxs)("label",{style:{display:"flex",flexDirection:"column",gap:"0.45rem",fontSize:"0.8rem",color:"var(--color-text-secondary)"},children:[(0,r.jsx)("span",{style:{fontWeight:700},children:e}),(0,r.jsx)("input",{type:"number",min:n,max:i,step:l,value:t,onChange:e=>a(Number(e.target.value)||0),style:{width:"100%",padding:"0.7rem",borderRadius:8,border:"1px solid var(--color-border)",background:"var(--color-bg-card)",color:"var(--color-text-primary)"}}),(0,r.jsx)("span",{style:{fontSize:"0.72rem"},children:s})]});return(0,r.jsx)("section",{className:"section-padding",style:{background:"var(--color-bg-dark)"},"aria-labelledby":"break-even-title",children:(0,r.jsxs)("div",{className:"container",children:[(0,r.jsxs)("div",{style:{textAlign:"center",marginBottom:"2rem"},children:[(0,r.jsx)("span",{className:"section-label",children:"Planning calculator"}),(0,r.jsxs)("h2",{id:"break-even-title",children:["Find Your ",(0,r.jsx)("span",{className:"gradient-text-mint",children:"Break-even Point"})]}),(0,r.jsx)("p",{style:{color:"var(--color-text-secondary)",maxWidth:560,margin:"0.75rem auto 0"},children:"Use your own numbers to estimate how many customers or leads a monthly marketing budget needs to recover. This is a planning tool, not a forecast or guarantee."})]}),(0,r.jsxs)("div",{style:{background:"var(--color-bg-card)",border:"1px solid var(--color-border)",borderRadius:"var(--radius-xl)",padding:"clamp(1.25rem, 4vw, 2.5rem)"},children:[(0,r.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(190px, 1fr))",gap:"1rem"},children:[p("Monthly marketing budget",e,t,0,1e8,1e3,o(e)),p("Average deal value",a,i,0,1e8,1e3,o(a)),p("Gross margin",l,s,0,100,1,`${l}%`),p("Lead-to-customer rate",c,d,0,100,1,`${c}%`)]}),(0,r.jsx)("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(190px, 1fr))",gap:"1rem",marginTop:"1.5rem"},children:[{label:"Break-even customers",value:m.deals.toLocaleString("en-IN")},{label:"Estimated leads needed",value:m.leads.toLocaleString("en-IN")},{label:"Maximum sustainable CAC",value:o(m.maxCac)}].map(e=>(0,r.jsxs)("div",{style:{textAlign:"center",padding:"1.25rem",borderRadius:14,background:"rgba(37,99,235,.05)",border:"1px solid rgba(37,99,235,.14)"},children:[(0,r.jsx)("div",{style:{fontSize:".75rem",color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:".04em"},children:e.label}),(0,r.jsx)("strong",{style:{display:"block",fontSize:"clamp(1.5rem, 4vw, 2.1rem)",color:"#2563EB",marginTop:".35rem"},children:e.value})]},e.label))})]})]})})}var d=e.i(27977),m=e.i(58249);let p=[{name:"Starter",color:"#2563EB",monthly:25e3,annual:2e4,badge:null,desc:"Perfect for startups and small businesses starting their digital marketing journey.",features:["SEO (10 keywords)","Google Ads (up to ₹30K ad spend)","Social media (2 platforms, 8 posts/mo)","Monthly report","Dedicated account manager","Email support"],notIncluded:["Content marketing","Web design","Advanced analytics","Priority support"]},{name:"Growth",color:"#4338CA",monthly:55e3,annual:45e3,badge:"Most Popular",desc:"For growing businesses ready to improve search, paid media, content, and conversion together.",features:["SEO (30 keywords + content)","Google & Meta Ads (up to ₹1L ad spend)","Social media (3 platforms, 20 posts/mo)","Content marketing (4 blogs/mo)","Conversion rate optimization","Bi-weekly strategy calls","Real-time performance dashboard","Priority email + WhatsApp support"],notIncluded:["Web design","Enterprise reporting"]},{name:"Scale",color:"#7C3AED",monthly:12e4,annual:99e3,badge:"Best ROI",desc:"For businesses ready to coordinate growth across every important channel.",features:["Full SEO suite (expanded keyword set)","All relevant paid platforms","Social media content systems","Content marketing (12 blogs/mo)","Web design updates included","AI SEO Autopilot","Weekly strategy calls","Custom dashboards + reports","Dedicated senior strategist","Priority WhatsApp support","Custom roadmap and SLA options"],notIncluded:[]}];function u(e){return"₹"+e.toLocaleString("en-IN")}e.s(["default",0,function(){let[e,t]=(0,n.useState)("monthly"),o=(0,n.useRef)(null),g=(0,n.useRef)(null),h=(0,d.f)("pricing_cta",["control","v1"]),x="v1"===h?"Start Free Consultation →":"Get Started →";return(0,l.F)(()=>{l.e.from(".pricing-hero",{opacity:0,y:40,duration:.6,ease:"power3.out"})},o,[]),(0,l.F)(()=>{l.e.from(".plan-card",{opacity:0,y:50,duration:.5,ease:"power3.out",stagger:{amount:.1},scrollTrigger:{trigger:g.current,start:"top 75%",toggleActions:"play none none none"}})},g,[]),(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)("section",{className:"section-padding",style:{background:"var(--color-bg-dark)"},ref:o,children:(0,r.jsx)("div",{className:"container",children:(0,r.jsxs)("div",{className:"pricing-hero",style:{textAlign:"center"},children:[(0,r.jsx)("span",{className:"section-label",children:"Pricing"}),(0,r.jsxs)("h1",{style:{fontSize:"clamp(2rem, 4vw, 3rem)",fontWeight:800,margin:"1rem 0"},children:["Transparent Pricing. ",(0,r.jsx)("span",{className:"gradient-text-mint",children:"Real Results."})]}),(0,r.jsx)("p",{className:"pricing-lead",style:{fontSize:"1.1rem",color:"var(--color-text-secondary)",maxWidth:560,margin:"0 auto 2rem"},children:"No hidden fees. No long-term contracts. Practical plans that scale with your business and reporting needs."}),(0,r.jsxs)("div",{style:{display:"inline-flex",alignItems:"center",gap:0,background:"var(--color-bg-card)",border:"1px solid var(--color-border)",borderRadius:"100px",padding:"4px"},children:[(0,r.jsx)("button",{onClick:()=>t("monthly"),style:{padding:"0.5rem 1.5rem",borderRadius:"100px",border:"none",background:"monthly"===e?"var(--color-mint)":"transparent",color:"monthly"===e?"#000":"var(--color-text-secondary)",cursor:"pointer",fontSize:"0.875rem",fontWeight:"monthly"===e?700:500,transition:"all 0.2s"},children:"Monthly"}),(0,r.jsxs)("button",{onClick:()=>t("annual"),style:{padding:"0.5rem 1.5rem",borderRadius:"100px",border:"none",background:"annual"===e?"var(--color-mint)":"transparent",color:"annual"===e?"#000":"var(--color-text-secondary)",cursor:"pointer",fontSize:"0.875rem",fontWeight:"annual"===e?700:500,transition:"all 0.2s",display:"flex",alignItems:"center",gap:"0.5rem"},children:["Annual"," ",(0,r.jsx)("span",{style:{background:"annual"===e?"rgba(0,0,0,0.2)":"rgba(37,99,235,0.2)",color:"annual"===e?"#000":"#2563EB",fontSize:"0.7rem",padding:"0.15rem 0.5rem",borderRadius:"100px"},children:"Save 20%"})]})]})]})})}),(0,r.jsx)("div",{className:"container",children:(0,r.jsx)(a,{})}),(0,r.jsx)("section",{className:"section-padding",style:{background:"var(--color-bg)"},ref:g,children:(0,r.jsx)("div",{className:"container",children:(0,r.jsx)("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(260px, 1fr))",gap:"1.5rem"},children:p.map(t=>(0,r.jsxs)("div",{className:"plan-card",style:{display:"flex",flexDirection:"column",gap:"1.5rem",padding:"2rem",position:"relative",overflow:"visible",background:"var(--color-bg-card)",border:"Most Popular"===t.badge?`1px solid ${t.color}`:"1px solid var(--color-border)",borderRadius:"var(--radius-xl)",boxShadow:"Most Popular"===t.badge?`0 0 40px ${t.color}20`:"none"},children:[t.badge&&(0,r.jsx)("div",{style:{position:"absolute",top:"-12px",left:"50%",transform:"translateX(-50%)",padding:"0.2rem 1rem",borderRadius:"100px",background:t.color,color:"#000",fontSize:"0.7rem",fontWeight:700,whiteSpace:"nowrap"},children:t.badge}),(0,r.jsxs)("div",{children:[(0,r.jsx)("div",{style:{color:t.color,fontFamily:"var(--font-display)",fontSize:"1.1rem",fontWeight:700},children:t.name}),(0,r.jsxs)("div",{style:{display:"flex",alignItems:"baseline",gap:"0.25rem",margin:"0.5rem 0"},children:[(0,r.jsx)("span",{style:{fontFamily:"var(--font-display)",fontSize:"2.2rem",fontWeight:800,color:"var(--color-text-primary)"},children:u("annual"===e?t.annual:t.monthly)}),(0,r.jsx)("span",{style:{fontSize:"0.875rem",color:"var(--color-text-secondary)"},children:"/mo"})]}),"annual"===e&&(0,r.jsxs)("div",{style:{fontSize:"0.75rem",color:"#2563EB",marginTop:"-0.5rem"},children:["Save ",u((t.monthly-t.annual)*12),"/year"]}),(0,r.jsx)("p",{style:{fontSize:"0.8rem",color:"var(--color-text-secondary)",lineHeight:1.6},children:t.desc})]}),(0,r.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:"0.6rem",flex:1},children:[t.features.map(e=>(0,r.jsxs)("div",{style:{display:"flex",gap:"0.5rem",alignItems:"flex-start",fontSize:"0.8rem",color:"var(--color-text-secondary)"},children:[(0,r.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:t.color,strokeWidth:"2.5",style:{flexShrink:0},children:(0,r.jsx)("polyline",{points:"20 6 9 17 4 12"})}),(0,r.jsx)("span",{children:e})]},e)),t.notIncluded.map(e=>(0,r.jsxs)("div",{style:{display:"flex",gap:"0.5rem",alignItems:"flex-start",fontSize:"0.8rem",color:"var(--color-text-muted)"},children:[(0,r.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"var(--color-text-muted)",strokeWidth:"2",style:{flexShrink:0},children:[(0,r.jsx)("line",{x1:"18",y1:"6",x2:"6",y2:"18"}),(0,r.jsx)("line",{x1:"6",y1:"6",x2:"18",y2:"18"})]}),(0,r.jsx)("span",{children:e})]},e))]}),(0,r.jsx)(i.default,{href:`/contact/?plan=${encodeURIComponent(t.name)}`,onClick:()=>{(0,m.O)(t.name),(0,m.N)("pricing_cta",h)},style:{width:"100%",textAlign:"center",padding:"0.8rem 1.25rem",borderRadius:"var(--radius-md)",fontWeight:700,fontSize:"0.875rem",textDecoration:"none",background:"Most Popular"===t.badge?"linear-gradient(135deg, #2563EB, #4338CA)":"transparent",color:"Most Popular"===t.badge?"#000":"inherit",border:"Most Popular"===t.badge?"none":"1px solid var(--color-border)",cursor:"pointer",transition:"all 0.2s"},children:x})]},t.name))})})}),(0,r.jsx)(c,{}),(0,r.jsx)("p",{className:"container",style:{color:"var(--color-text-secondary)",marginBottom:"1rem"},children:"Prices exclude applicable GST and advertising spend. Annual rates are monthly equivalents, billed annually; confirm the annual commitment and refund terms before payment."}),(0,r.jsx)(s.default,{})]})}],78982)},27977,e=>{e.i(43476);var r=e.i(71645);let t="tgs_vid";var a=e.i(58249);e.s(["f",0,function(e,n){let[i,l]=(0,r.useState)(n[0]);return(0,r.useEffect)(()=>{let r=function(e,r){if(0===r.length)return"control";try{let t=new URLSearchParams(window.location.search).get(`exp_${e}`);if(t&&r.includes(t))return t}catch{}return r[function(e){let r=0;for(let t=0;t<e.length;t++)r=Math.imul(r,31)+e.charCodeAt(t)|0;return Math.abs(r)}(`${function(){try{let e=localStorage.getItem(t);return e||(e=Math.random().toString(36).slice(2)+Date.now().toString(36),localStorage.setItem(t,e)),e}catch{return"anon"}}()}:${e}`)%r.length]}(e,n);l(r);try{let t=`tgs_exp_${e}`;sessionStorage.getItem(t)||(sessionStorage.setItem(t,r),(0,a.p)(e,r))}catch{(0,a.p)(e,r)}},[e]),i}],27977)},2236,e=>{var r=e.i(47167),t=e.i(43476),a=e.i(71645),n=e.i(12623);e.s(["f",0,function({leadId:e,token:i,onDone:l,idPrefix:s,variant:o="light"}){let[c,d]=(0,a.useState)({company:"",website:"",goal:"",budget_range:"",message:""}),[m,p]=(0,a.useState)("idle"),[u,g]=(0,a.useState)(""),h=e=>r=>d(t=>({...t,[e]:r.target.value})),x=async t=>{if(t.preventDefault(),!Object.values(c).some(e=>""!==e.trim()))return void l(!1);p("sending"),g("");try{let t=r.default.env.NEXT_PUBLIC_BACKEND_URL||"",a=await fetch(`${t}/api/leads/${e}/details`,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({...c,details_token:i})});if(!a.ok){let e=await a.json().catch(()=>null);throw Error(e?.message||"Those details could not be saved.")}l(!0)}catch(e){p("error"),g(e instanceof Error?e.message:"Those details could not be saved.")}},f=e=>`${s}-${e}`;return(0,t.jsxs)("form",{className:`lds lds--${o}`,onSubmit:x,noValidate:!0,children:[(0,t.jsxs)("p",{className:"lds-lead",children:[(0,t.jsx)("strong",{children:"Your request is in."})," Two quick answers help us prepare something specific for your call. Optional."]}),(0,t.jsxs)("div",{className:"lds-grid",children:[(0,t.jsxs)("div",{className:"lds-field",children:[(0,t.jsx)("label",{htmlFor:f("company"),children:"Business name"}),(0,t.jsx)("input",{id:f("company"),value:c.company,onChange:h("company"),autoComplete:"organization",placeholder:"Your company"})]}),(0,t.jsxs)("div",{className:"lds-field",children:[(0,t.jsx)("label",{htmlFor:f("website"),children:"Website"}),(0,t.jsx)("input",{id:f("website"),value:c.website,onChange:h("website"),autoComplete:"url",inputMode:"url",placeholder:"yourbusiness.com"})]}),(0,t.jsxs)("div",{className:"lds-field",children:[(0,t.jsx)("label",{htmlFor:f("goal"),children:"What are you looking to achieve?"}),(0,t.jsxs)("select",{id:f("goal"),value:c.goal,onChange:h("goal"),children:[(0,t.jsx)("option",{value:"",children:"Choose one"}),n.z.map(e=>(0,t.jsx)("option",{value:e,children:e},e))]})]}),(0,t.jsxs)("div",{className:"lds-field",children:[(0,t.jsx)("label",{htmlFor:f("budget"),children:"Monthly marketing budget"}),(0,t.jsxs)("select",{id:f("budget"),value:c.budget_range,onChange:h("budget_range"),children:[(0,t.jsx)("option",{value:"",children:"Prefer not to say"}),n.T.map(e=>(0,t.jsx)("option",{value:e.value,children:e.label},e.value))]})]}),(0,t.jsxs)("div",{className:"lds-field lds-field--wide",children:[(0,t.jsx)("label",{htmlFor:f("message"),children:"Anything we should know? "}),(0,t.jsx)("textarea",{id:f("message"),rows:3,value:c.message,onChange:h("message"),placeholder:"Current challenge, timeline, competitors…"})]})]}),u&&(0,t.jsx)("p",{className:"lds-error",role:"alert",children:u}),(0,t.jsxs)("div",{className:"lds-actions",children:[(0,t.jsx)("button",{type:"submit",className:"btn btn-primary",disabled:"sending"===m,children:"sending"===m?"Saving…":"Send details"}),(0,t.jsx)("button",{type:"button",className:"lds-skip",onClick:()=>l(!1),children:"Skip"})]}),(0,t.jsx)("style",{children:`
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
      `})]})}])},89171,e=>{var r=e.i(47167),t=e.i(43476),a=e.i(71645),n=e.i(3303);let i=r.default.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY||"";e.s(["f",0,function({onToken:e}){let r=(0,a.useRef)(null),l=(0,a.useRef)(!1),s=(0,a.useRef)(e);return((0,a.useEffect)(()=>{s.current=e},[e]),(0,a.useEffect)(()=>{if(!i)return;let e=setInterval(()=>{let t=window.turnstile;t&&r.current&&!l.current&&(l.current=!0,clearInterval(e),t.render(r.current,{sitekey:i,theme:"dark",callback:e=>s.current(e),"expired-callback":()=>s.current(""),"error-callback":()=>s.current("")}))},200);return()=>clearInterval(e)},[]),i)?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(n.default,{src:"https://challenges.cloudflare.com/turnstile/v0/api.js",strategy:"afterInteractive"}),(0,t.jsx)("div",{ref:r,style:{margin:"0.5rem 0"},"aria-label":"Security check"})]}):null}])},93977,e=>{var r=e.i(47167),t=e.i(43476),a=e.i(71645),n=e.i(7361),i=e.i(27977),l=e.i(58249),s=e.i(89171),o=e.i(2236),c=e.i(18566),d=e.i(65012),m=e.i(12623),p=e.i(5227);let u=m.w;e.s(["default",0,function({serviceSlug:e}={}){let g=(0,a.useRef)(null),h=(0,a.useRef)(null);(0,n.F)(()=>{n.e.from(".cta-copy",{opacity:0,x:-40,duration:.7,ease:"power3.out",scrollTrigger:{trigger:g.current,start:"top 80%",toggleActions:"play none none none"}}),n.e.from(".cta-form-wrap",{opacity:0,x:40,duration:.7,delay:.15,ease:"power3.out",scrollTrigger:{trigger:g.current,start:"top 80%",toggleActions:"play none none none"}})},g,[]);let x=(0,c.usePathname)(),f=m.X[e??(0,m.Z)(x)??""],[v,y]=(0,a.useState)({name:"",email:"",phone:"",service:f?.service??""}),[b,j]=(0,a.useState)("idle"),[w,k]=(0,a.useState)(null),[S,N]=(0,a.useState)(!1),C=(0,i.f)("cta_banner_cta",["control","v1"]),_=f?`${f.label} →`:"v1"===C?"Book My Free Strategy Call →":"Get My Growth Audit →",[z,F]=(0,a.useState)(""),[A,E]=(0,a.useState)("");(0,a.useEffect)(()=>{let e,r=h.current;if(!r)return;let t=r.getContext("2d");if(!t)return;let a=0,n=()=>{r.width=r.offsetWidth,r.height=r.offsetHeight};n(),window.addEventListener("resize",n);let i=()=>{let{width:n,height:l}=r;t.clearRect(0,0,n,l),[{x:.15+.1*Math.sin(.5*a),y:.4+.2*Math.cos(.3*a),r:.4,color:"rgba(37,99,235,0.10)"},{x:.75+.1*Math.cos(.4*a),y:.5+.15*Math.sin(.6*a),r:.35,color:"rgba(67,56,202,0.13)"},{x:.5+.15*Math.sin(.7*a),y:.15+.1*Math.cos(.5*a),r:.22,color:"rgba(124,58,237,0.08)"}].forEach(e=>{let r=t.createRadialGradient(e.x*n,e.y*l,0,e.x*n,e.y*l,e.r*Math.max(n,l));r.addColorStop(0,e.color),r.addColorStop(1,"transparent"),t.fillStyle=r,t.fillRect(0,0,n,l)}),a+=.008,e=requestAnimationFrame(i)};return i(),()=>{window.removeEventListener("resize",n),cancelAnimationFrame(e)}},[]);let T=async e=>{if(e.preventDefault(),!v.name||!v.email||!v.phone||!v.service)return void F("Please fill in all fields.");F(""),j("submitting");try{let e=r.default.env.NEXT_PUBLIC_BACKEND_URL||"https://techgeekstudio.com",t=await fetch(`${e}/api/leads`,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({name:v.name,email:v.email,phone:v.phone,service_interest:v.service,message:f?`${f.formHeading} request (site-wide CTA form)`:"Free strategy session request (site-wide CTA form)",source_type:"landing_page",turnstile_token:A,...(0,d.C)()})});if(t.ok){let e=await t.json().catch(()=>null);e?.lead_id&&e?.details_token&&k({id:e.lead_id,token:e.details_token}),j("success"),y({name:"",email:"",phone:"",service:f?.service??""}),(0,l.N)("cta_banner_cta",C,"lead_submit"),(0,l.G)("cta_banner",v.service,void 0,f?.intent==="book_call"?void 0:f?.intent)}else{let e=await t.json().catch(()=>null),r=e?.errors?Object.values(e.errors)[0]?.[0]:null;F(r||e?.message||""),j("error")}}catch{j("error")}};return(0,t.jsxs)("section",{className:"cta-banner",ref:g,children:[(0,t.jsx)("canvas",{ref:h,className:"cta-canvas","aria-hidden":"true"}),(0,t.jsx)("div",{className:"cta-noise","aria-hidden":"true"}),(0,t.jsxs)("div",{className:"container cta-inner",children:[(0,t.jsxs)("div",{className:"cta-copy",children:[(0,t.jsxs)("div",{className:"cta-badge",children:[(0,t.jsx)("span",{children:"🚀"}),(0,t.jsx)("span",{children:"Free Strategy Session — No Obligation"})]}),(0,t.jsxs)("h2",{className:"cta-headline",children:["Ready to ",(0,t.jsx)("span",{className:"gradient-text-mint",children:"Find"}),(0,t.jsx)("br",{}),"Your Growth Leaks?"]}),(0,t.jsx)("p",{className:"cta-subtext",children:"Share your website and goals. We'll map the highest-impact SEO, ads, conversion, and follow-up opportunities into a practical growth roadmap."}),(0,t.jsx)("ul",{className:"cta-trust-list",children:["No long-term contracts","Onboarding schedule agreed with you","Clear roadmap before any proposal","Dedicated account manager"].map(e=>(0,t.jsxs)("li",{className:"cta-trust-item",children:[(0,t.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"#2563EB",strokeWidth:"2.5",children:(0,t.jsx)("polyline",{points:"20 6 9 17 4 12"})}),(0,t.jsx)("span",{children:e})]},e))}),(0,t.jsx)("div",{className:"cta-stats-row",children:[{value:"SEO",label:"Demand Discovery"},{value:"Ads",label:"Waste Reduction"},{value:"CRO",label:"Lead Flow Fixes"}].map(e=>(0,t.jsxs)("div",{className:"cta-stat",children:[(0,t.jsx)("span",{className:"cta-stat__value",children:e.value}),(0,t.jsx)("span",{className:"cta-stat__label",children:e.label})]},e.label))})]}),(0,t.jsx)("div",{className:"cta-form-wrap",children:"success"===b&&w&&!S?(0,t.jsx)(o.f,{leadId:w.id,token:w.token,idPrefix:"cta-details",variant:"compact",onDone:()=>N(!0)}):"success"===b?(0,t.jsxs)("div",{className:"cta-success",children:[(0,t.jsx)("div",{className:"cta-success__icon",children:"🎉"}),(0,t.jsx)("h3",{children:"You're on the list!"}),(0,t.jsx)("p",{children:"Our team will reach out within one business day to discuss your goals and next steps."})]}):(0,t.jsxs)("form",{className:"cta-form",onSubmit:T,noValidate:!0,children:[(0,t.jsxs)("div",{className:"cta-form__header",children:[(0,t.jsx)("h3",{children:f?.formHeading??"Get Your Free Audit"}),(0,t.jsx)("p",{children:"Takes 30 seconds. No spam, ever."})]}),(0,t.jsxs)("div",{className:"cta-form__fields",children:[(0,t.jsxs)("div",{className:"cf-field",children:[(0,t.jsx)("span",{className:"cf-field__icon",children:(0,t.jsxs)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,t.jsx)("path",{d:"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"}),(0,t.jsx)("circle",{cx:"12",cy:"7",r:"4"})]})}),(0,t.jsx)("input",{className:"cf-input",type:"text",placeholder:"Your Name",value:v.name,onChange:e=>y({...v,name:e.target.value}),autoComplete:"name"})]}),(0,t.jsxs)("div",{className:"cf-field",children:[(0,t.jsx)("span",{className:"cf-field__icon",children:(0,t.jsxs)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,t.jsx)("rect",{x:"2",y:"4",width:"20",height:"16",rx:"2"}),(0,t.jsx)("polyline",{points:"22 4 12 13 2 4"})]})}),(0,t.jsx)("input",{className:"cf-input",type:"email",placeholder:"Work Email",value:v.email,onChange:e=>y({...v,email:e.target.value}),autoComplete:"email"})]}),(0,t.jsxs)("div",{className:"cf-field",children:[(0,t.jsx)("span",{className:"cf-field__icon",children:(0,t.jsx)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:(0,t.jsx)("path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.8a16 16 0 0 0 6.29 6.29l.88-.88a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"})})}),(0,t.jsx)("input",{className:"cf-input",type:"tel",placeholder:"Phone Number",value:v.phone,onChange:e=>y({...v,phone:e.target.value}),autoComplete:"tel"})]}),(0,t.jsxs)("div",{className:"cf-field",children:[(0,t.jsx)("span",{className:"cf-field__icon",children:(0,t.jsx)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:(0,t.jsx)("path",{d:"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"})})}),(0,t.jsxs)("select",{className:"cf-input cf-select","aria-label":"Select a service",value:v.service,onChange:e=>y({...v,service:e.target.value}),children:[(0,t.jsx)("option",{value:"",children:"Select a Service"}),u.map(e=>(0,t.jsx)("option",{value:e,children:e},e))]})]})]}),(0,t.jsx)(s.f,{onToken:E}),z&&(0,t.jsx)("p",{className:"cf-error",children:z}),"error"===b&&!z&&(0,t.jsx)("p",{className:"cf-error",children:"Something went wrong. Please try again, or email hello@techgeekstudio.com."}),(0,t.jsx)("button",{type:"submit",className:"cf-submit btn btn-primary",disabled:"submitting"===b,children:"submitting"===b?(0,t.jsxs)("span",{style:{display:"flex",alignItems:"center",gap:8},children:[(0,t.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",style:{animation:"cf-spin 0.8s linear infinite"},children:[(0,t.jsx)("path",{d:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",opacity:"0.25"}),(0,t.jsx)("path",{d:"M3 12a9 9 0 0 1 9-9"})]}),"Submitting..."]}):(0,t.jsx)(t.Fragment,{children:_})}),(0,t.jsx)("p",{className:"cf-disclaimer",children:"🔒 100% confidential. No spam. Unsubscribe any time."}),(0,t.jsx)(p.J,{className:"cf-book",children:"Prefer to talk? Book a 20-minute call →"})]})})]}),(0,t.jsx)("style",{children:`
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
      `})]})}])}],3303,(e,r,t)=>{r.exports=e.r(79520)}]);