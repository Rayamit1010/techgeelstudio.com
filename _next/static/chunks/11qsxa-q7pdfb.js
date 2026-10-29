(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,37019,e=>{"use strict";var a=e.i(47167),t=e.i(43476),r=e.i(71645),l=e.i(83642);let n={every_5min:"Every 5 min",every_15min:"Every 15 min",every_30min:"Every 30 min",hourly:"Hourly",every_6h:"Every 6h",daily:"Daily",weekly:"Weekly"},s={success:"#2563EB",failed:"#7C3AED",running:"#4338CA",skipped:"#8888AA"},o={info:"#8888AA",success:"#2563EB",warning:"#FF9D00",error:"#7C3AED"},i={sales:"🎯",content:"📝",finance:"💰",operations:"📊",seo:"🔍",marketing:"📱",support:"💬",account_management:"👥"},c={lead_nurture:[{key:"delay_hours_min",label:"Min delay before first nurture email (hours)",type:"number",min:0,max:72,placeholder:"2"},{key:"delay_hours_max",label:"Max delay before first nurture email (hours)",type:"number",min:1,max:168,placeholder:"12"},{key:"max_per_run",label:"Max leads to nurture per run",type:"number",min:1,max:100,placeholder:"20"}],stale_lead_reactivation:[{key:"stale_days",label:"Days of inactivity before reactivation attempt",type:"number",min:7,max:90,placeholder:"21"},{key:"max_per_run",label:"Max leads to reactivate per run",type:"number",min:1,max:50,placeholder:"15"}],weekly_analytics:[{key:"report_email",label:"Weekly analytics report recipient",type:"email",placeholder:"you@techgeekstudio.com"}],seo_content_gap:[{key:"report_email",label:"SEO content gap report recipient",type:"email",placeholder:"you@techgeekstudio.com"}],lead_scoring_refresh:[{key:"alert_phone",label:"WhatsApp alert phone (hot lead notifications)",type:"tel",hint:"Include country code — e.g. 919354223369",placeholder:"919354223369"}],social_auto_publish:[{key:"max_per_run",label:"Max posts to auto-publish per run",type:"number",min:1,max:20,placeholder:"10"}],content_scheduler:[{key:"max_per_run",label:"Max posts to schedule per run",type:"number",min:1,max:50,placeholder:"10"}],invoice_collection:[],lead_qualifier:[{key:"delay_min",label:"Min minutes after lead creation before qualifying",type:"number",min:0,max:60,placeholder:"1"},{key:"max_per_run",label:"Max leads to qualify per run",type:"number",min:1,max:50,placeholder:"15"}],proposal_generator:[{key:"auto_send",label:"Auto-send proposals (otherwise saved as drafts)",type:"boolean",boolDefault:!1},{key:"max_per_run",label:"Max proposals to generate per run",type:"number",min:1,max:20,placeholder:"5"}],follow_up_sequencer:[{key:"use_whatsapp",label:"Send WhatsApp messages (D+3 and later)",type:"boolean",boolDefault:!0},{key:"max_per_run",label:"Max follow-ups to send per run",type:"number",min:1,max:100,placeholder:"30"},{key:"pause_statuses",label:"Pause sequence for leads in these statuses",type:"text",placeholder:"won,lost,spam",hint:"Comma-separated lead statuses"}],whatsapp_ai:[{key:"max_per_run",label:"Max catch-up replies to send per run",type:"number",min:1,max:50,placeholder:"20"},{key:"response_delay_min",label:"Min delay before auto-reply (minutes)",type:"number",min:0,max:60,placeholder:"0"}],client_report:[{key:"report_email",label:"CC email for all client reports",type:"email",placeholder:"you@techgeekstudio.com"},{key:"send_to_client",label:"Auto-send reports directly to clients",type:"boolean",boolDefault:!1,hint:"When off, reports are sent only to the CC email"},{key:"max_clients",label:"Max clients to report on per run",type:"number",min:1,max:100,placeholder:"25"}],renewal_intelligence:[{key:"alert_days_before",label:"Days before expiry to start outreach",type:"number",min:7,max:90,placeholder:"45"},{key:"auto_draft_invoice",label:"Auto-draft renewal invoices",type:"boolean",boolDefault:!0},{key:"use_whatsapp",label:"Send WhatsApp renewal reminders",type:"boolean",boolDefault:!0}],newsletter_composer:[{key:"newsletter_name",label:"Newsletter name (appears in subject line)",type:"text",placeholder:"Growth Dispatch"},{key:"blogs_to_feature",label:"Number of blog posts to feature",type:"number",min:1,max:10,placeholder:"3"},{key:"auto_send",label:"Auto-send newsletter (otherwise draft)",type:"boolean",boolDefault:!1}],competitor_intel:[{key:"competitors",label:"Competitor domains to monitor",type:"text",placeholder:"competitor1.com,competitor2.com",hint:"Comma-separated — leave blank for defaults"},{key:"max_competitors",label:"Max competitors to analyse per run",type:"number",min:1,max:10,placeholder:"5"},{key:"report_email",label:"Competitor brief recipient email",type:"email",placeholder:"you@techgeekstudio.com"}],social_scheduler:[{key:"platforms",label:"Active platforms",type:"text",placeholder:"instagram,linkedin,twitter",hint:"Comma-separated"},{key:"posts_per_run",label:"Max posts to schedule per run",type:"number",min:1,max:30,placeholder:"10"},{key:"auto_generate",label:"Auto-generate drafts for new blogs",type:"boolean",boolDefault:!0}],ad_copy_generator:[{key:"landing_page_url",label:"Landing page URL for ad copy context",type:"text",placeholder:"https://techgeekstudio.com"},{key:"campaign_objective",label:"Campaign objective",type:"text",placeholder:"leads",hint:"e.g. leads, sales, awareness"},{key:"target_industry",label:"Target industry",type:"text",placeholder:"digital marketing"},{key:"google_variants",label:"Number of Google Ads variants to write",type:"number",min:1,max:10,placeholder:"5"},{key:"meta_variants",label:"Number of Meta Ads variants to write",type:"number",min:1,max:10,placeholder:"3"},{key:"report_email",label:"Ad copy report recipient email",type:"email",placeholder:"you@techgeekstudio.com"}],client_health:[{key:"healthy_threshold",label:"Score threshold for 'healthy' status",type:"number",min:50,max:100,placeholder:"70",hint:"0–100 score"},{key:"atrisk_threshold",label:"Score threshold for 'at risk' status",type:"number",min:10,max:70,placeholder:"40",hint:"Below this = at risk"},{key:"alert_email",label:"Alert email for at-risk clients",type:"email",placeholder:"you@techgeekstudio.com"},{key:"auto_reengage",label:"Auto-send re-engagement emails",type:"boolean",boolDefault:!0}],support_classifier:[{key:"alert_critical",label:"Send immediate alert for critical queries",type:"boolean",boolDefault:!0},{key:"max_per_run",label:"Max conversations to classify per run",type:"number",min:1,max:100,placeholder:"30"}],blog_quality:[{key:"pass_threshold",label:"Minimum quality score to allow publishing",type:"number",min:30,max:100,placeholder:"60",hint:"0–100 composite score across 8 dimensions"},{key:"auto_fix",label:"Auto-fix minor issues (excerpt, meta)",type:"boolean",boolDefault:!0},{key:"max_per_run",label:"Max blogs to audit per run",type:"number",min:1,max:30,placeholder:"10"}],image_seo:[{key:"max_per_run",label:"Max images to optimise per run",type:"number",min:1,max:50,placeholder:"20"}],invoice_intel:[{key:"forecast_days",label:"Cash flow forecast window (days)",type:"number",min:7,max:90,placeholder:"30"},{key:"auto_draft_recurring",label:"Auto-draft recurring invoices",type:"boolean",boolDefault:!0},{key:"recurring_interval",label:"Recurring invoice interval (days)",type:"number",min:7,max:365,placeholder:"30"},{key:"report_email",label:"Financial brief recipient email",type:"email",placeholder:"you@techgeekstudio.com"}],onboarding:[{key:"use_whatsapp",label:"Send WhatsApp onboarding messages",type:"boolean",boolDefault:!0},{key:"max_per_run",label:"Max onboarding messages to send per run",type:"number",min:1,max:50,placeholder:"20"},{key:"nps_email",label:"NPS reply-to email (Day 14 survey)",type:"email",placeholder:"hello@techgeekstudio.com"}],knowledge_base:[],anomaly_detector:[{key:"deviation_threshold",label:"% deviation to trigger an anomaly alert",type:"number",min:10,max:100,placeholder:"30"},{key:"alert_email",label:"Anomaly alert recipient email",type:"email",placeholder:"you@techgeekstudio.com"},{key:"use_whatsapp",label:"Also send critical alerts via WhatsApp",type:"boolean",boolDefault:!1},{key:"whatsapp_number",label:"WhatsApp number for critical alerts",type:"tel",placeholder:"919354223369",hint:"Include country code"}]};e.s(["default",0,function(){let{token:e}=(0,l.useAuth)(),d=a.default.env.NEXT_PUBLIC_BACKEND_URL||"",[g,p]=(0,r.useState)([]),[m,h]=(0,r.useState)([]),[b,u]=(0,r.useState)(!0),[x,y]=(0,r.useState)(!1),[f,v]=(0,r.useState)(null),[_,k]=(0,r.useState)(new Set),[j,w]=(0,r.useState)(new Set),[N,A]=(0,r.useState)(null),[C,S]=(0,r.useState)("all"),[E,M]=(0,r.useState)(""),[D,z]=(0,r.useState)("all"),[B,$]=(0,r.useState)("all"),[F,R]=(0,r.useState)(null),[T,W]=(0,r.useState)(null),[L,I]=(0,r.useState)({}),[U,H]=(0,r.useState)(!1),P=(0,r.useRef)(null),q=(0,r.useRef)(null),O={Authorization:`Bearer ${e}`,"Content-Type":"application/json"},V=(e,a="success")=>{W({msg:e,type:a}),setTimeout(()=>W(null),3500)},K=(0,r.useCallback)(async()=>{try{let e=await fetch(`${d}/api/dashboard/agents`,{headers:O});if(!e.ok)throw Error("Failed to fetch agents");let a=await e.json();p(a.data||[]),R(new Date),v(null)}catch(e){v(e.message)}finally{u(!1)}},[d,e]),G=(0,r.useCallback)(async e=>{y(!0);try{let a=e?`${d}/api/dashboard/agents/${e}/logs?limit=80`:`${d}/api/dashboard/agents/logs/all?limit=80${"all"!==C?`&level=${C}`:""}`,t=await fetch(a,{headers:O});if(!t.ok)throw Error("Failed to fetch logs");let r=await t.json();h(r.data||[])}catch{}finally{y(!1)}},[d,e,C]);(0,r.useEffect)(()=>(K(),q.current=setInterval(()=>{K(),G(N??void 0)},2e4),()=>{q.current&&clearInterval(q.current)}),[]),(0,r.useEffect)(()=>{G(N??void 0)},[N,C]),(0,r.useEffect)(()=>{P.current?.scrollIntoView({behavior:"smooth"})},[m]);let X=async e=>{w(a=>new Set(a).add(e));try{let a=await fetch(`${d}/api/dashboard/agents/${e}/toggle`,{method:"PATCH",headers:O});if(!a.ok)return void V("Couldn't change that agent");let t=await a.json();p(a=>a.map(a=>a.agent_key===e?{...a,enabled:t.enabled}:a)),V(t.message)}catch{V("Toggle failed","error")}finally{w(a=>{let t=new Set(a);return t.delete(e),t})}},Y=async e=>{k(a=>new Set(a).add(e));try{let a=await fetch(`${d}/api/dashboard/agents/${e}/run`,{method:"POST",headers:O}),t=await a.json();V(t.summary||"Agent triggered",t.success?"success":"error"),setTimeout(()=>{K(),G(N??void 0)},1500)}catch{V("Run failed","error")}finally{k(a=>{let t=new Set(a);return t.delete(e),t})}},J=async e=>{if(confirm(`Clear all logs for ${e}?`))try{await fetch(`${d}/api/dashboard/agents/${e}/logs`,{method:"DELETE",headers:O}),V("Logs cleared"),G(N??void 0)}catch{V("Clear failed","error")}},Q=async()=>{if(N){H(!0);try{let e=await fetch(`${d}/api/dashboard/agents/${N}/config`,{method:"PUT",headers:O,body:JSON.stringify({config:L})}),a=await e.json();if(!e.ok)throw Error(a.message||"Save failed");p(e=>e.map(e=>e.agent_key===N?{...e,config:a.config??L}:e)),V("Config saved ✓")}catch(e){V(e.message||"Save failed","error")}finally{H(!1)}}};(0,r.useEffect)(()=>{if(!N)return;let e=g.find(e=>e.agent_key===N);if(!e)return;let a=c[N]??[],t={};for(let r of a){let a=(e.config??{})[r.key];void 0!==a?t[r.key]=a:"number"===r.type?t[r.key]=Number(r.placeholder??0):"boolean"===r.type?t[r.key]=r.boolDefault??!1:t[r.key]=r.placeholder??""}I(t)},[N,g]);let Z=g.filter(e=>{let a=E.trim().toLowerCase(),t=!a||[e.name,e.agent_key,e.description,e.category,...e.capabilities||[]].some(e=>e.toLowerCase().includes(a)),r="all"===D||e.health===D,l="all"===B||e.category===B;return t&&r&&l}),ee=Z.reduce((e,a)=>{let t=a.category||"other";return e[t]||(e[t]=[]),e[t].push(a),e},{}),ea={total:g.length,enabled:g.filter(e=>e.enabled).length,running:g.filter(e=>"running"===e.last_status).length,failed:g.filter(e=>"failed"===e.last_status).length,attention:g.filter(e=>"attention"===e.health).length,successRate:g.reduce((e,a)=>e+(a.run_count>0?a.success_count/a.run_count*100:0),0)/Math.max(1,g.filter(e=>e.run_count>0).length),eventDriven:g.filter(e=>e.capability_profile?.event_driven).length},et=({agent:e})=>{let a=_.has(e.agent_key),r=j.has(e.agent_key),l=N===e.agent_key,o=s[e.last_status??""]||"#8888AA",d=e.run_count>0?Math.round(e.success_count/e.run_count*100):0;return(0,t.jsxs)("div",{className:`agent-card${l?" selected":""}${!e.enabled?" disabled":""}`,onClick:()=>A(l?null:e.agent_key),onKeyDown:a=>{("Enter"===a.key||" "===a.key)&&(a.preventDefault(),A(l?null:e.agent_key))},role:"button",tabIndex:0,"aria-pressed":l,"aria-label":`${e.name}. ${l?"Close details":"View details"}`,children:[(0,t.jsxs)("div",{className:"agent-card__header",children:[(0,t.jsxs)("div",{className:"agent-card__title-row",children:[(0,t.jsx)("span",{className:"agent-category-icon","aria-hidden":"true",children:i[e.category]||"🤖"}),(0,t.jsxs)("div",{children:[(0,t.jsx)("div",{className:"agent-name",children:e.name}),(0,t.jsx)("div",{className:"agent-schedule",children:n[e.schedule]||e.schedule})]})]}),(0,t.jsxs)("div",{className:"agent-card__controls",onClick:e=>e.stopPropagation(),children:[(0,t.jsx)("button",{type:"button",className:`agent-run-btn${a?" spinning":""}`,onClick:()=>Y(e.agent_key),disabled:a,title:a?"Agent is running":"Run now","aria-label":a?`Agent ${e.name} is running`:`Run ${e.name} now`,children:a?(0,t.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",children:(0,t.jsx)("path",{d:"M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"})}):(0,t.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"currentColor",children:(0,t.jsx)("polygon",{points:"5,3 19,12 5,21"})})}),(0,t.jsxs)("label",{className:`toggle-switch${r?" toggling":""}`,title:e.enabled?"Disable agent":"Enable agent",children:[(0,t.jsx)("input",{type:"checkbox",checked:e.enabled,onChange:()=>X(e.agent_key),disabled:r,"aria-label":`${e.enabled?"Disable":"Enable"} ${e.name}`}),(0,t.jsx)("span",{className:"toggle-track",children:(0,t.jsx)("span",{className:"toggle-thumb"})})]})]})]}),(0,t.jsx)("div",{className:"agent-card__desc",children:e.description}),(0,t.jsxs)("div",{className:"agent-card__badges","aria-label":"Agent safety and capability summary",children:[(0,t.jsxs)("span",{className:`agent-badge autonomy-${(e.autonomy||"A").toLowerCase()}`,children:["Autonomy ",e.autonomy||"A"]}),(0,t.jsxs)("span",{className:"agent-badge",children:[e.capabilities?.length||0," capabilities"]}),(e.fail_streak||0)>0&&(0,t.jsxs)("span",{className:"agent-badge agent-badge-warning",children:[e.fail_streak," failure streak"]})]}),(0,t.jsxs)("div",{className:"agent-card__stats",children:[(0,t.jsxs)("div",{className:"agent-stat",children:[(0,t.jsx)("span",{className:"agent-stat__val",style:{color:o},children:e.last_status??"Never run"}),(0,t.jsx)("span",{className:"agent-stat__label",children:"Status"})]}),(0,t.jsxs)("div",{className:"agent-stat",children:[(0,t.jsx)("span",{className:"agent-stat__val",children:e.next_run_in}),(0,t.jsx)("span",{className:"agent-stat__label",children:"Next run"})]}),(0,t.jsxs)("div",{className:"agent-stat",children:[(0,t.jsx)("span",{className:"agent-stat__val",children:e.run_count}),(0,t.jsx)("span",{className:"agent-stat__label",children:"Total runs"})]}),(0,t.jsxs)("div",{className:"agent-stat",children:[(0,t.jsxs)("span",{className:"agent-stat__val",style:{color:d>=80?"#2563EB":d>=50?"#FF9D00":"#7C3AED"},children:[d,"%"]}),(0,t.jsx)("span",{className:"agent-stat__label",children:"Success rate"})]})]}),e.last_summary&&(0,t.jsx)("div",{className:"agent-card__summary",children:e.last_summary}),(c[e.agent_key]??[]).length>0&&(0,t.jsxs)("div",{className:"agent-card__cfg-hint",children:[(0,t.jsxs)("svg",{width:"10",height:"10",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,t.jsx)("circle",{cx:"12",cy:"12",r:"3"}),(0,t.jsx)("path",{d:"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"})]}),"Click to configure"]})]})},er=({log:e})=>(0,t.jsxs)("div",{className:"log-row",children:[(0,t.jsx)("span",{className:"log-level",style:{color:o[e.level]||"#8888AA"},children:e.level.toUpperCase()}),(0,t.jsxs)("span",{className:"log-body",children:[!N&&(0,t.jsxs)("span",{className:"log-key",children:[e.agent_key," · "]}),(0,t.jsx)("span",{className:"log-msg",children:e.message})]}),(0,t.jsx)("span",{className:"log-time",children:new Date(e.created_at).toLocaleTimeString()})]});return b?(0,t.jsx)("div",{style:{display:"flex",alignItems:"center",justifyContent:"center",minHeight:"40vh"},children:(0,t.jsx)("div",{className:"spinner"})}):f?(0,t.jsxs)("div",{className:"card",style:{padding:"2rem",textAlign:"center"},children:[(0,t.jsxs)("p",{style:{color:"#7C3AED"},children:["⚠️ ",f]}),(0,t.jsx)("button",{className:"btn-primary",onClick:K,style:{marginTop:"1rem"},children:"Retry"})]}):(0,t.jsxs)("div",{className:"agents-page",children:[T&&(0,t.jsx)("div",{className:"agents-toast",style:{background:"success"===T.type?"rgba(37,99,235,0.15)":"rgba(124,58,237,0.15)",borderColor:"success"===T.type?"rgba(37,99,235,0.4)":"rgba(124,58,237,0.4)"},children:(0,t.jsx)("span",{style:{color:"success"===T.type?"#2563EB":"#7C3AED"},children:T.msg})}),(0,t.jsxs)("div",{className:"agents-header",children:[(0,t.jsxs)("div",{children:[(0,t.jsxs)("h1",{className:"agents-title",children:[(0,t.jsx)("span",{style:{color:"#2563EB"},children:"AI"})," Agents"]}),(0,t.jsxs)("p",{className:"agents-subtitle",children:[ea.total," registered agents · ",ea.enabled," enabled · monitored across sales, marketing, finance, SEO, content, support & operations"]})]}),(0,t.jsxs)("button",{className:"btn-secondary",onClick:()=>{K(),G(N??void 0)},style:{gap:"0.5rem",display:"flex",alignItems:"center"},children:[(0,t.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,t.jsx)("path",{d:"M23 4v6h-6"}),(0,t.jsx)("path",{d:"M1 20v-6h6"}),(0,t.jsx)("path",{d:"M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"})]}),"Refresh"]})]}),(0,t.jsxs)("div",{className:"agents-toolbar","aria-label":"Filter agents",children:[(0,t.jsxs)("label",{className:"agents-search",children:[(0,t.jsx)("span",{className:"sr-only",children:"Search agents"}),(0,t.jsxs)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2","aria-hidden":"true",children:[(0,t.jsx)("circle",{cx:"11",cy:"11",r:"7"}),(0,t.jsx)("path",{d:"m20 20-4-4"})]}),(0,t.jsx)("input",{value:E,onChange:e=>M(e.target.value),placeholder:"Search agents, departments, or capabilities"})]}),(0,t.jsxs)("label",{className:"agents-filter",children:[(0,t.jsx)("span",{className:"sr-only",children:"Filter agent status"}),(0,t.jsxs)("select",{value:D,onChange:e=>z(e.target.value),children:[(0,t.jsx)("option",{value:"all",children:"All agents"}),(0,t.jsx)("option",{value:"healthy",children:"Healthy / enabled"}),(0,t.jsx)("option",{value:"attention",children:"Needs attention"}),(0,t.jsx)("option",{value:"disabled",children:"Disabled"})]})]}),(0,t.jsxs)("label",{className:"agents-filter",children:[(0,t.jsx)("span",{className:"sr-only",children:"Filter agent department"}),(0,t.jsxs)("select",{value:B,onChange:e=>$(e.target.value),children:[(0,t.jsx)("option",{value:"all",children:"All departments"}),[...new Set(g.map(e=>e.category).filter(Boolean))].sort().map(e=>(0,t.jsx)("option",{value:e,children:e.split("_").map(e=>e.charAt(0).toUpperCase()+e.slice(1)).join(" ")},e))]})]}),(E||"all"!==D||"all"!==B)&&(0,t.jsxs)("span",{className:"agents-filter-count",children:["Showing ",Z.length," of ",g.length]}),F&&(0,t.jsxs)("span",{className:"agents-last-updated","aria-live":"polite",children:["Updated ",F.toLocaleTimeString()]})]}),(0,t.jsx)("div",{className:"agents-stats",children:[{label:"Total Agents",val:ea.total,color:"#0F172A"},{label:"Enabled",val:ea.enabled,color:"#2563EB"},{label:"Currently Running",val:ea.running,color:"#4338CA"},{label:"Needs Attention",val:ea.attention,color:ea.attention>0?"#7C3AED":"#8888AA"},{label:"Fleet Success",val:`${Math.round(ea.successRate)}%`,color:ea.successRate>=80?"#2563EB":"#FF9D00"},{label:"Event Driven",val:ea.eventDriven,color:"#0F766E"}].map(({label:e,val:a,color:r})=>(0,t.jsxs)("div",{className:"agents-stat-card",children:[(0,t.jsx)("div",{className:"agents-stat-val",style:{color:r},children:a}),(0,t.jsx)("div",{className:"agents-stat-label",children:e})]},e))}),(0,t.jsxs)("div",{className:"agents-body",children:[(0,t.jsxs)("div",{className:"agents-cards-col",children:[Object.entries(ee).map(([e,a])=>(0,t.jsxs)("div",{className:"agents-group",children:[(0,t.jsxs)("div",{className:"agents-group__label",children:[i[e]||"🤖"," ",e.split("_").map(e=>e.charAt(0).toUpperCase()+e.slice(1)).join(" ")]}),(0,t.jsx)("div",{className:"agents-grid",children:a.map(e=>(0,t.jsx)(et,{agent:e},e.agent_key))})]},e)),0===Z.length&&(0,t.jsxs)("div",{className:"agents-empty",children:[(0,t.jsx)("strong",{children:"No agents match these filters."}),(0,t.jsx)("span",{children:"Try a broader search or reset the status filter."}),(0,t.jsx)("button",{type:"button",className:"btn-secondary",onClick:()=>{M(""),z("all"),$("all")},children:"Reset filters"})]})]}),(0,t.jsxs)("div",{className:"agents-logs-panel",children:[(()=>{if(!N)return null;let e=g.find(e=>e.agent_key===N),a=c[N]??[];return e?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsxs)("div",{className:"agent-detail-section",children:[(0,t.jsxs)("div",{className:"cfg-header",children:[(0,t.jsx)("span",{children:"Capability profile"}),(0,t.jsx)("span",{className:"cfg-agent-name",children:e.name})]}),(0,t.jsxs)("div",{className:"agent-detail-grid",children:[(0,t.jsxs)("span",{children:[(0,t.jsx)("b",{children:"Autonomy"}),e.autonomy||"A"]}),(0,t.jsxs)("span",{children:[(0,t.jsx)("b",{children:"Role"}),e.capability_profile?.role||"Specialist"]}),(0,t.jsxs)("span",{children:[(0,t.jsx)("b",{children:"Trigger"}),e.capability_profile?.event_driven?"Event + schedule":"Schedule"]}),(0,t.jsxs)("span",{children:[(0,t.jsx)("b",{children:"Retries"}),e.capability_profile?.retry_limit??e.retry_limit??0]})]}),(0,t.jsx)("div",{className:"agent-permission-list",children:(e.capability_profile?.permissions||e.capabilities||[]).map(e=>(0,t.jsx)("span",{children:e},e))})]}),a.length>0&&(0,t.jsxs)("div",{className:"cfg-section",children:[(0,t.jsxs)("div",{className:"cfg-header",children:[(0,t.jsxs)("span",{children:[(0,t.jsxs)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",style:{verticalAlign:"middle",marginRight:"0.35rem"},children:[(0,t.jsx)("circle",{cx:"12",cy:"12",r:"3"}),(0,t.jsx)("path",{d:"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"})]}),"Configure"]}),(0,t.jsx)("span",{className:"cfg-agent-name",children:e.name})]}),(0,t.jsxs)("div",{className:"cfg-fields",children:[a.map(e=>(0,t.jsxs)("div",{className:"cfg-field",children:[(0,t.jsx)("label",{className:"cfg-label",children:e.label}),"boolean"===e.type?(0,t.jsxs)("label",{className:"cfg-bool-row",children:[(0,t.jsxs)("span",{className:`cfg-bool-track${L[e.key]?" on":""}`,children:[(0,t.jsx)("input",{type:"checkbox",style:{position:"absolute",opacity:0,width:0,height:0},checked:!!L[e.key],onChange:a=>I(t=>({...t,[e.key]:a.target.checked}))}),(0,t.jsx)("span",{className:"cfg-bool-thumb"})]}),(0,t.jsx)("span",{className:"cfg-bool-label",children:L[e.key]?"Enabled":"Disabled"})]}):(0,t.jsx)("input",{type:e.type,className:"cfg-input",value:L[e.key]??"",placeholder:e.placeholder,min:e.min,max:e.max,onChange:a=>I(t=>({...t,[e.key]:"number"===e.type?Number(a.target.value):a.target.value}))}),e.hint&&(0,t.jsx)("span",{className:"cfg-hint",children:e.hint})]},e.key)),(0,t.jsx)("button",{className:`cfg-save-btn${U?" saving":""}`,onClick:Q,disabled:U,children:U?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("svg",{width:"12",height:"12",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",style:{animation:"spin 0.6s linear infinite"},children:(0,t.jsx)("path",{d:"M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"})})," Saving…"]}):(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("svg",{width:"12",height:"12",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",children:(0,t.jsx)("polyline",{points:"20 6 9 17 4 12"})})," Save Config"]})})]})]})]}):null})(),(0,t.jsxs)("div",{className:"logs-panel__header",children:[(0,t.jsx)("div",{className:"logs-panel__title",children:N?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("span",{style:{color:"#2563EB"},children:"●"})," ",N]}):(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("span",{style:{color:"#4338CA"},children:"●"})," Live Log Stream"]})}),(0,t.jsxs)("div",{style:{display:"flex",gap:"0.5rem",alignItems:"center"},children:[(0,t.jsxs)("select",{value:C,onChange:e=>S(e.target.value),className:"logs-filter-select",children:[(0,t.jsx)("option",{value:"all",children:"All levels"}),(0,t.jsx)("option",{value:"error",children:"Errors"}),(0,t.jsx)("option",{value:"warning",children:"Warnings"}),(0,t.jsx)("option",{value:"success",children:"Success"}),(0,t.jsx)("option",{value:"info",children:"Info"})]}),N&&(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("button",{className:"btn-ghost-sm",onClick:()=>J(N),title:"Clear logs",children:"🗑"}),(0,t.jsx)("button",{className:"btn-ghost-sm",onClick:()=>A(null),title:"Show all",children:"✕"})]})]})]}),(0,t.jsxs)("div",{className:"logs-panel__body",children:[x?(0,t.jsx)("div",{style:{padding:"2rem",textAlign:"center",color:"#8888AA",fontSize:"0.8rem"},children:"Loading…"}):0===m.length?(0,t.jsx)("div",{style:{padding:"2rem",textAlign:"center",color:"#8888AA",fontSize:"0.8rem"},children:"No logs yet. Run an agent to see output here."}):m.map((e,a)=>(0,t.jsx)(er,{log:e},a)),(0,t.jsx)("div",{ref:P})]})]})]}),(0,t.jsx)("style",{children:`
        .agents-page { display: flex; flex-direction: column; gap: 1.5rem; }

        /* Header */
        .agents-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
        .agents-title { font-size: 1.75rem; font-weight: 800; color: var(--color-text-primary); margin: 0 0 0.35rem; }
        .agents-subtitle { color: var(--color-text-muted); font-size: 0.85rem; margin: 0; }

        .agents-toolbar { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
        .agents-search { display: flex; align-items: center; gap: 0.55rem; flex: 1 1 280px; min-width: 220px; color: var(--color-text-muted); background: rgba(255,255,255,0.58); border: 1px solid rgba(255,255,255,0.86); border-radius: 11px; padding: 0.55rem 0.75rem; box-shadow: inset 0 1px 0 rgba(255,255,255,0.8), 0 8px 20px rgba(67,56,202,0.06); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); }
        .agents-search input { border: 0; outline: 0; background: transparent; color: var(--color-text-primary); width: 100%; font-size: 0.8rem; }
        .agents-search:focus-within { border-color: rgba(37,99,235,0.55); box-shadow: 0 0 0 3px rgba(37,99,235,0.08); }
        .agents-filter select { appearance: auto; border: 1px solid rgba(255,255,255,0.86); border-radius: 11px; background: rgba(255,255,255,0.58); color: var(--color-text-secondary); padding: 0.58rem 0.7rem; font-size: 0.78rem; box-shadow: inset 0 1px 0 rgba(255,255,255,0.8), 0 8px 20px rgba(67,56,202,0.06); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); }
        .agents-filter-count { color: var(--color-text-muted); font-size: 0.72rem; }
        .agents-last-updated { color: var(--color-text-muted); font-size: 0.68rem; margin-left: auto; }
        .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
        .agents-empty { display: flex; flex-direction: column; align-items: center; gap: 0.45rem; padding: 3rem 1rem; border: 1px dashed var(--color-border); border-radius: 14px; color: var(--color-text-muted); text-align: center; }
        .agents-empty strong { color: var(--color-text-primary); }
        .agents-empty .btn-secondary { margin-top: 0.5rem; }

        /* Stats */
        .agents-stats { display: grid; grid-template-columns: repeat(6, 1fr); gap: 1rem; }
        .agents-stat-card {
          background: linear-gradient(145deg, rgba(255,255,255,0.7), rgba(245,247,255,0.46)); border: 1px solid rgba(255,255,255,0.88);
          border-radius: 14px; padding: 1.1rem 1.25rem; box-shadow: 0 10px 26px rgba(67,56,202,0.07), inset 0 1px 0 rgba(255,255,255,0.8);
          backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
        }
        .agents-stat-val { font-size: 1.8rem; font-weight: 800; line-height: 1; }
        .agents-stat-label { font-size: 0.72rem; color: var(--color-text-muted); margin-top: 0.35rem; text-transform: uppercase; letter-spacing: 0.06em; }

        /* Body */
        .agents-body { display: grid; grid-template-columns: 1fr 380px; gap: 1.5rem; align-items: start; }

        /* Groups */
        .agents-group { margin-bottom: 1.5rem; }
        .agents-group__label {
          font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em;
          color: var(--color-text-muted); margin-bottom: 0.75rem; padding-left: 0.25rem;
        }
        .agents-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }

        /* Agent card */
        .agent-card {
          background: linear-gradient(145deg, rgba(255,255,255,0.72), rgba(245,247,255,0.48));
          border: 1px solid rgba(255,255,255,0.9); border-radius: 16px; padding: 1.1rem 1.2rem;
          box-shadow: 0 12px 30px rgba(67,56,202,0.08), inset 0 1px 0 rgba(255,255,255,0.78);
          backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
          cursor: pointer; transition: border-color 0.2s, transform 0.15s, box-shadow 0.2s;
          position: relative;
        }
        .agent-card:hover { border-color: rgba(37,99,235,0.45); transform: translateY(-2px); box-shadow: 0 16px 34px rgba(67,56,202,0.14), inset 0 1px 0 rgba(255,255,255,0.92); }
        .agent-card:focus-visible { outline: 3px solid rgba(37,99,235,0.35); outline-offset: 2px; }
        .agent-card.selected { border-color: rgba(37,99,235,0.55); background: linear-gradient(145deg, rgba(219,234,254,0.72), rgba(238,242,255,0.58)); box-shadow: 0 16px 34px rgba(37,99,235,0.14), inset 0 1px 0 rgba(255,255,255,0.9); }
        .agent-card.disabled { opacity: 0.55; }
        .agent-card__header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 0.65rem; gap: 0.5rem; }
        .agent-card__title-row { display: flex; align-items: flex-start; gap: 0.65rem; }
        .agent-category-icon { display: inline-flex; width: 1.65rem; height: 1.65rem; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px; font-size: 1.4rem; line-height: 1; }
        .agent-name { font-size: 0.88rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.2; }
        .agent-schedule { font-size: 0.7rem; color: var(--color-text-muted); margin-top: 0.2rem; }
        .agent-card__controls { display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0; }
        .agent-card__desc { font-size: 0.78rem; color: var(--color-text-muted); line-height: 1.5; margin-bottom: 0.9rem; }
        .agent-card__badges { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: -0.3rem 0 0.8rem; }
        .agent-badge { display: inline-flex; align-items: center; border: 1px solid var(--color-border); border-radius: 999px; padding: 0.18rem 0.45rem; color: var(--color-text-muted); font-size: 0.62rem; font-weight: 700; letter-spacing: 0.02em; }
        .agent-badge.autonomy-a { color: #2563EB; border-color: rgba(37,99,235,0.25); background: rgba(37,99,235,0.06); }
        .agent-badge.autonomy-b { color: #FF9D00; border-color: rgba(255,157,0,0.25); background: rgba(255,157,0,0.06); }
        .agent-badge.autonomy-c { color: #7C3AED; border-color: rgba(124,58,237,0.25); background: rgba(124,58,237,0.06); }

        /* Stats row inside card */
        .agent-card__stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.5rem; margin-bottom: 0.75rem; }
        .agent-stat { display: flex; flex-direction: column; align-items: center; }
        .agent-stat__val { font-size: 0.82rem; font-weight: 700; color: var(--color-text-primary); white-space: nowrap; }
        .agent-stat__label { font-size: 0.6rem; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-top: 0.15rem; text-align: center; }
        .agent-card__summary {
          font-size: 0.73rem; color: var(--color-text-muted); background: rgba(15, 23, 42, 0.03);
          border-radius: 6px; padding: 0.4rem 0.6rem; line-height: 1.4;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .agent-card__cfg-hint {
          display: flex; align-items: center; gap: 0.3rem; margin-top: 0.5rem;
          font-size: 0.63rem; color: var(--color-text-muted); opacity: 0;
          transition: opacity 0.15s;
        }
        .agent-card:hover .agent-card__cfg-hint,
        .agent-card.selected .agent-card__cfg-hint { opacity: 1; }
        .agent-card.selected .agent-card__cfg-hint { color: var(--color-mint); }

        /* Run button */
        .agent-run-btn {
          width: 28px; height: 28px; border-radius: 50%;
          background: rgba(67,56,202,0.15); border: 1px solid rgba(67,56,202,0.3);
          cursor: pointer; color: #4338CA; display: flex; align-items: center; justify-content: center;
          transition: all 0.15s; flex-shrink: 0;
        }
        .agent-run-btn:hover:not(:disabled) { background: rgba(37,99,235,0.15); border-color: rgba(37,99,235,0.5); color: #2563EB; }
        .agent-run-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .agent-run-btn.spinning svg { animation: spin 0.6s linear infinite; }

        /* Toggle switch */
        .toggle-switch { position: relative; display: inline-flex; align-items: center; cursor: pointer; }
        .toggle-switch input { opacity: 0; width: 0; height: 0; position: absolute; }
        .toggle-track {
          width: 34px; height: 18px; background: rgba(15, 23, 42, 0.1); border-radius: 9px;
          transition: background 0.2s; position: relative;
          border: 1px solid rgba(15, 23, 42, 0.1);
        }
        .toggle-switch input:checked + .toggle-track { background: rgba(37,99,235,0.3); border-color: rgba(37,99,235,0.5); }
        .toggle-thumb {
          position: absolute; top: 2px; left: 2px;
          width: 12px; height: 12px; border-radius: 50%;
          background: rgba(255,255,255,0.5); transition: transform 0.2s, background 0.2s;
        }
        .toggle-switch input:checked + .toggle-track .toggle-thumb {
          transform: translateX(16px); background: #2563EB;
        }
        .toggle-switch.toggling { opacity: 0.6; pointer-events: none; }

        /* Config editor panel */
        .cfg-section {
          border-bottom: 1px solid var(--color-border);
          background: rgba(37,99,235,0.02);
          flex-shrink: 0;
        }
        .cfg-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 0.75rem 1rem;
          font-size: 0.75rem; font-weight: 700; color: var(--color-mint);
          border-bottom: 1px solid rgba(37,99,235,0.1);
        }
        .cfg-agent-name {
          font-size: 0.68rem; font-weight: 600; color: var(--color-text-muted);
          background: var(--color-bg); padding: 0.15rem 0.6rem; border-radius: 100px;
          border: 1px solid var(--color-border);
        }
        .agent-detail-section { border-bottom: 1px solid var(--color-border); background: rgba(15,118,110,0.035); }
        .agent-detail-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.55rem; padding: 0.75rem 1rem; }
        .agent-detail-grid span { display: flex; flex-direction: column; gap: 0.15rem; color: var(--color-text-secondary); font-size: 0.72rem; }
        .agent-detail-grid b { color: var(--color-text-muted); font-size: 0.6rem; text-transform: uppercase; letter-spacing: 0.06em; }
        .agent-permission-list { display: flex; flex-wrap: wrap; gap: 0.35rem; padding: 0 1rem 0.85rem; }
        .agent-permission-list span { border: 1px solid rgba(15,118,110,0.2); background: rgba(15,118,110,0.06); color: #0F766E; border-radius: 999px; padding: 0.2rem 0.45rem; font-size: 0.62rem; }
        .cfg-fields {
          display: flex; flex-direction: column; gap: 0.625rem; padding: 0.875rem 1rem 1rem;
        }
        .cfg-field { display: flex; flex-direction: column; gap: 0.3rem; }
        .cfg-label {
          font-size: 0.68rem; font-weight: 600; color: var(--color-text-secondary);
          line-height: 1.3;
        }
        .cfg-input {
          background: var(--color-bg); border: 1px solid var(--color-border);
          border-radius: 7px; padding: 0.45rem 0.7rem;
          font-size: 0.8rem; color: var(--color-text-primary);
          transition: border-color 0.15s;
          width: 100%; box-sizing: border-box;
        }
        .cfg-input:focus { outline: none; border-color: rgba(37,99,235,0.5); box-shadow: 0 0 0 3px rgba(37,99,235,0.08); }
        .cfg-hint {
          font-size: 0.64rem; color: var(--color-text-muted); line-height: 1.4;
        }

        /* Boolean toggle row inside config panel */
        .cfg-bool-row {
          display: flex; align-items: center; gap: 0.65rem; cursor: pointer; user-select: none;
        }
        .cfg-bool-track {
          position: relative; display: inline-flex; align-items: center;
          width: 38px; height: 20px; border-radius: 10px; flex-shrink: 0;
          background: rgba(15, 23, 42, 0.08); border: 1px solid rgba(15, 23, 42, 0.12);
          transition: background 0.2s, border-color 0.2s;
        }
        .cfg-bool-track.on { background: rgba(37,99,235,0.25); border-color: rgba(37,99,235,0.5); }
        .cfg-bool-thumb {
          position: absolute; left: 2px; top: 2px;
          width: 14px; height: 14px; border-radius: 50%;
          background: rgba(255,255,255,0.45); transition: transform 0.2s, background 0.2s;
          pointer-events: none;
        }
        .cfg-bool-track.on .cfg-bool-thumb { transform: translateX(18px); background: #2563EB; }
        .cfg-bool-label { font-size: 0.78rem; color: var(--color-text-secondary); }
        .cfg-save-btn {
          display: flex; align-items: center; justify-content: center; gap: 0.4rem;
          margin-top: 0.25rem; padding: 0.55rem 1rem;
          background: rgba(37,99,235,0.12); border: 1px solid rgba(37,99,235,0.3);
          border-radius: 8px; color: #2563EB; font-size: 0.78rem; font-weight: 700;
          cursor: pointer; transition: all 0.15s; width: 100%;
        }
        .cfg-save-btn:hover:not(:disabled) { background: rgba(37,99,235,0.2); border-color: rgba(37,99,235,0.6); }
        .cfg-save-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .cfg-save-btn.saving { opacity: 0.7; }

        /* Logs panel */
        .agents-logs-panel {
          background: linear-gradient(145deg, rgba(255,255,255,0.68), rgba(245,247,255,0.44)); border: 1px solid rgba(255,255,255,0.88);
          border-radius: 16px; overflow: hidden; position: sticky; top: 80px;
          box-shadow: 0 14px 32px rgba(67,56,202,0.09), inset 0 1px 0 rgba(255,255,255,0.82);
          backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
          max-height: calc(100vh - 140px); display: flex; flex-direction: column;
        }
        .logs-panel__header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 0.875rem 1rem; border-bottom: 1px solid var(--color-border);
          flex-shrink: 0;
        }
        .logs-panel__title { font-size: 0.78rem; font-weight: 700; color: var(--color-text-primary); display: flex; align-items: center; gap: 0.4rem; }
        .logs-panel__body { flex: 1; overflow-y: auto; padding: 0.5rem; font-family: 'Consolas', 'Monaco', monospace; }
        .logs-panel__body::-webkit-scrollbar { width: 3px; }
        .logs-panel__body::-webkit-scrollbar-thumb { background: var(--color-border); }

        .log-row {
          display: flex; align-items: baseline; gap: 0.5rem;
          padding: 0.3rem 0.5rem; border-radius: 4px;
          font-size: 0.7rem; line-height: 1.4; transition: background 0.1s;
        }
        .log-row:hover { background: rgba(15, 23, 42, 0.03); }
        .log-level { font-weight: 700; font-size: 0.62rem; letter-spacing: 0.04em; flex-shrink: 0; width: 52px; }
        .log-body { flex: 1; min-width: 0; color: var(--color-text-secondary); word-break: break-word; }
        .log-key { color: #4338CA; font-size: 0.65rem; }
        .log-msg { }
        .log-time { color: var(--color-text-muted); white-space: nowrap; font-size: 0.62rem; flex-shrink: 0; }

        .logs-filter-select {
          font-size: 0.72rem; background: var(--color-bg); border: 1px solid var(--color-border);
          color: var(--color-text-secondary); padding: 0.25rem 0.5rem; border-radius: 6px;
          cursor: pointer;
        }

        .btn-ghost-sm {
          background: transparent; border: none; cursor: pointer; color: var(--color-text-muted);
          font-size: 0.85rem; padding: 0.25rem; border-radius: 4px; transition: color 0.15s;
        }
        .btn-ghost-sm:hover { color: var(--color-text-primary); }

        /* Toast */
        .agents-toast {
          position: fixed; bottom: 1.5rem; right: 1.5rem;
          background: rgba(37,99,235,0.15); border: 1px solid rgba(37,99,235,0.4);
          border-radius: 10px; padding: 0.75rem 1.25rem;
          font-size: 0.82rem; font-weight: 600;
          z-index: 1000; animation: fadeUp 0.2s ease;
          backdrop-filter: blur(8px);
        }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Responsive */
        @media (max-width: 1200px) {
          .agents-body { grid-template-columns: 1fr; }
          .agents-logs-panel { position: static; max-height: 420px; }
        }
        @media (max-width: 768px) {
          .agents-stats { grid-template-columns: repeat(3, 1fr); }
          .agents-last-updated { width: 100%; margin-left: 0; }
        }
        @media (max-width: 480px) {
          .agents-stats { grid-template-columns: 1fr 1fr; }
          .agents-grid { grid-template-columns: 1fr; }
          .agent-card__stats { grid-template-columns: repeat(2, 1fr); }
        }
      `})]})}])}]);