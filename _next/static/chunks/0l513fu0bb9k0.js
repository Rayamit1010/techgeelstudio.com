(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,84008,e=>{"use strict";var r=e.i(47167),o=e.i(43476),t=e.i(71645),a=e.i(22016),i=e.i(83642);let l=r.default.env.NEXT_PUBLIC_BACKEND_URL||"http://localhost:8000",s=[{name:"SEO Services",description:"Full SEO audit, on-page & off-page optimisation, monthly reporting",price:15e3,period:"monthly"},{name:"PPC / Google Ads",description:"Campaign setup, ad copy, bid management, weekly optimisation",price:2e4,period:"monthly"},{name:"Social Media Marketing",description:"Content calendar, 12 posts/month, community management",price:12e3,period:"monthly"},{name:"Web Design & Dev",description:"5-page responsive website, mobile-first, SEO-ready",price:45e3,period:"one-time"},{name:"Content Marketing",description:"4 long-form blog posts/month, keyword-targeted, AI-assisted",price:1e4,period:"monthly"},{name:"Graphic Design",description:"Brand identity, social templates, marketing collateral",price:8e3,period:"monthly"},{name:"Shopify Development",description:"Custom Shopify store, product import, payment integration",price:35e3,period:"one-time"},{name:"App Development",description:"Mobile app (React Native), iOS + Android, backend API",price:12e4,period:"one-time"},{name:"CRM Setup",description:"Custom CRM, lead pipeline, automation workflows",price:25e3,period:"one-time"},{name:"CMS Development",description:"Headless CMS with admin panel, blog + pages",price:4e4,period:"one-time"},{name:"UI/UX Design",description:"Wireframes, prototype, design system, Figma delivery",price:3e4,period:"one-time"},{name:"AI Agent Development",description:"Custom AI agent (sales/support/ops) with integrations",price:75e3,period:"one-time"}],p={draft:{label:"Draft",color:"#475569",bg:"rgba(139,139,174,.15)"},sent:{label:"Sent",color:"#4338CA",bg:"rgba(67,56,202,.15)"},viewed:{label:"Viewed",color:"#FFB800",bg:"rgba(255,184,0,.15)"},accepted:{label:"Accepted",color:"#2563EB",bg:"rgba(37,99,235,.15)"},declined:{label:"Declined",color:"#7C3AED",bg:"rgba(124,58,237,.15)"}},n=e=>`₹${e.toLocaleString("en-IN")}`,d=e=>{let r=Math.floor((Date.now()-new Date(e).getTime())/864e5);return 0===r?"Today":1===r?"Yesterday":r<30?`${r}d ago`:new Date(e).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"2-digit"})},c=()=>({clientName:"",clientEmail:"",leadId:"",notes:"",validUntil:"",lines:[]});function m({proposal:e,onClose:r,onStatusChange:i,onDelete:l}){let[s,c]=(0,t.useState)(!1),g=p[e.status],x=[..."sent"!==e.status?[{status:"sent",label:"Mark Sent"}]:[],..."viewed"!==e.status?[{status:"viewed",label:"Mark Viewed"}]:[],..."accepted"!==e.status?[{status:"accepted",label:"Mark Accepted"}]:[],..."declined"!==e.status?[{status:"declined",label:"Mark Declined"}]:[],..."draft"!==e.status?[{status:"draft",label:"Revert to Draft"}]:[]];return(0,o.jsxs)("div",{className:"prop-panel",role:"dialog","aria-modal":"true",children:[(0,o.jsxs)("div",{className:"prop-panel__head",children:[(0,o.jsxs)("div",{style:{minWidth:0},children:[(0,o.jsx)("div",{className:"prop-panel__client",children:e.client_name}),e.client_email&&(0,o.jsx)("div",{className:"prop-panel__email",children:e.client_email})]}),(0,o.jsxs)("div",{style:{display:"flex",gap:".5rem",alignItems:"center",flexShrink:0},children:[(0,o.jsx)("span",{className:"status-pill",style:{color:g.color,background:g.bg},children:g.label}),(0,o.jsx)("button",{className:"panel-close-btn",onClick:r,"aria-label":"Close panel",children:"✕"})]})]}),(0,o.jsxs)("div",{className:"prop-panel__body",children:[(0,o.jsxs)("div",{className:"prop-meta-row",children:[(0,o.jsxs)("div",{className:"prop-meta-item",children:[(0,o.jsx)("span",{className:"prop-meta-label",children:"Created"}),(0,o.jsx)("span",{children:d(e.created_at)})]}),e.valid_until&&(0,o.jsxs)("div",{className:"prop-meta-item",children:[(0,o.jsx)("span",{className:"prop-meta-label",children:"Valid Until"}),(0,o.jsx)("span",{children:new Date(e.valid_until).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})})]}),(0,o.jsxs)("div",{className:"prop-meta-item",children:[(0,o.jsx)("span",{className:"prop-meta-label",children:"Total Value"}),(0,o.jsx)("span",{style:{color:"#2563EB",fontWeight:700},children:n(e.total)})]})]}),(0,o.jsxs)("div",{className:"prop-lines",children:[(0,o.jsxs)("div",{className:"prop-lines-head",children:[(0,o.jsx)("span",{children:"Service"}),(0,o.jsx)("span",{children:"Price"}),(0,o.jsx)("span",{children:"Period"})]}),e.lines.map((e,r)=>(0,o.jsxs)("div",{className:"prop-line-row",children:[(0,o.jsxs)("div",{children:[(0,o.jsx)("div",{className:"prop-line-name",children:e.name}),e.description&&(0,o.jsx)("div",{className:"prop-line-desc",children:e.description})]}),(0,o.jsx)("div",{className:"prop-line-price",children:n(e.price)}),(0,o.jsx)("div",{className:"prop-line-period",children:e.period})]},r)),(0,o.jsxs)("div",{className:"prop-total-row",children:[(0,o.jsx)("span",{children:"Total"}),(0,o.jsx)("span",{style:{color:"#2563EB",fontWeight:800,fontSize:"1.05rem"},children:n(e.total)})]})]}),e.notes&&(0,o.jsxs)("div",{className:"prop-notes-box",children:[(0,o.jsx)("div",{className:"prop-notes-label",children:"Notes"}),(0,o.jsx)("p",{className:"prop-notes-text",children:e.notes})]}),(0,o.jsxs)("div",{children:[(0,o.jsx)("div",{className:"prop-section-label",children:"Update Status"}),(0,o.jsx)("div",{className:"prop-actions-btns",children:x.map(r=>(0,o.jsx)("button",{className:`prop-action-btn prop-action-btn--${r.status}`,onClick:()=>i(e.id,r.status),children:r.label},r.status))})]}),(0,o.jsxs)("div",{className:"prop-secondary",children:["accepted"===e.status&&(0,o.jsx)(a.default,{href:"/dashboard/invoices",className:"prop-convert-btn",children:"🧾 Convert to Invoice →"}),(0,o.jsx)("button",{className:"prop-print-btn",onClick:()=>window.print(),children:"🖨 Print / PDF"}),s?(0,o.jsxs)("div",{className:"prop-del-confirm",children:[(0,o.jsx)("span",{children:"Delete?"}),(0,o.jsx)("button",{className:"prop-del-yes",onClick:()=>{c(!1),l(e.id)},children:"Yes, delete"}),(0,o.jsx)("button",{className:"prop-del-no",onClick:()=>c(!1),children:"Cancel"})]}):(0,o.jsx)("button",{className:"prop-delete-btn",onClick:()=>c(!0),children:"🗑 Delete"})]})]})]})}e.s(["default",0,function(){let{token:e}=(0,i.useAuth)(),[r,a]=(0,t.useState)([]),[g,x]=(0,t.useState)([]),[b,h]=(0,t.useState)(!0),[u,f]=(0,t.useState)("all"),[v,y]=(0,t.useState)(null),[w,j]=(0,t.useState)(!1),[N,k]=(0,t.useState)(c()),[C,z]=(0,t.useState)(!1),[S,D]=(0,t.useState)(null),A=(e,r=!0)=>{D({msg:e,ok:r}),setTimeout(()=>D(null),3500)},_=(0,t.useCallback)(async()=>{if(!e)return;h(!0);let r={Authorization:`Bearer ${e}`},[o,t]=await Promise.allSettled([fetch(`${l}/api/dashboard/proposals`,{headers:r}).then(e=>e.json()),fetch(`${l}/api/dashboard/leads?limit=100`,{headers:r}).then(e=>e.json())]);if("fulfilled"===o.status){let e=o.value;a(Array.isArray(e?.data)?e.data:Array.isArray(e)?e:[])}if("fulfilled"===t.status){let e=t.value;x(Array.isArray(e?.data)?e.data:Array.isArray(e)?e:[])}h(!1)},[e]);(0,t.useEffect)(()=>{_()},[_]);let E=(0,t.useMemo)(()=>{let e=r.length,o=r.filter(e=>"sent"===e.status||"viewed"===e.status).length,t=r.filter(e=>"accepted"===e.status).length,a=r.filter(e=>"sent"===e.status||"viewed"===e.status).reduce((e,r)=>e+r.total,0),i=e>0?Math.round(t/e*100):0;return{total:e,pending:o,accepted:t,pipeline:a,rate:i}},[r]),B=(0,t.useMemo)(()=>"all"===u?r:r.filter(e=>e.status===u),[r,u]),P=async(r,o)=>{let t=e=>e.id===r?{...e,status:o,updated_at:new Date().toISOString()}:e;a(e=>e.map(t)),y(e=>e?.id===r?{...e,status:o,updated_at:new Date().toISOString()}:e),A(`Marked as ${p[o].label}`);try{if(!(await fetch(`${l}/api/dashboard/proposals/${r}`,{method:"PUT",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({status:o})})).ok){A("Couldn't update the proposal - reloading",!1),_();return}}catch{}},$=async r=>{a(e=>e.filter(e=>e.id!==r)),v?.id===r&&y(null),A("Proposal deleted",!1);try{if(!(await fetch(`${l}/api/dashboard/proposals/${r}`,{method:"DELETE",headers:{Authorization:`Bearer ${e}`}})).ok){A("Couldn't delete that proposal - reloading",!1),_();return}}catch{}},I=(0,t.useMemo)(()=>N.lines.reduce((e,r)=>e+r.price,0),[N.lines]),M=async(r="draft")=>{if(!N.clientName.trim()||0===N.lines.length)return void A("Client name and at least one service are required",!1);z(!0);let o={client_name:N.clientName,client_email:N.clientEmail||null,lead_id:N.leadId?Number(N.leadId):null,lines:N.lines,total:I,notes:N.notes||null,valid_until:N.validUntil||null,status:r};try{let r=await fetch(`${l}/api/dashboard/proposals`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify(o)});if(!r.ok)return void A("Couldn't create that proposal",!1);let t=await r.json(),i=t.data??t??{...o,id:Date.now(),created_at:new Date().toISOString(),updated_at:new Date().toISOString()};a(e=>[i,...e])}catch{let e={...o,id:Date.now(),created_at:new Date().toISOString(),updated_at:new Date().toISOString()};a(r=>[e,...r])}k(c()),j(!1),A(`Proposal created — ${p[r].label}`),z(!1)};return(0,o.jsxs)("div",{className:"prop-page",children:[S&&(0,o.jsxs)("div",{className:`prop-toast ${S.ok?"prop-toast--ok":"prop-toast--err"}`,children:[S.ok?"✓":"✗"," ",S.msg]}),(0,o.jsxs)("div",{className:"prop-header",children:[(0,o.jsxs)("div",{children:[(0,o.jsx)("h1",{className:"prop-title",children:"Proposals & Quotes"}),(0,o.jsx)("p",{className:"prop-sub",children:"Create, send, and track proposals for prospects — leads → proposals → invoices"})]}),(0,o.jsx)("button",{className:"btn btn-primary prop-new-btn",onClick:()=>{k(c()),j(!0)},children:"+ New Proposal"})]}),(0,o.jsx)("div",{className:"prop-stats",children:[{label:"Total Proposals",value:E.total,color:"#0F172A"},{label:"Pending",value:E.pending,color:"#4338CA"},{label:"Accepted",value:E.accepted,color:"#2563EB"},{label:"Acceptance Rate",value:`${E.rate}%`,color:"#2563EB"},{label:"Pipeline Value",value:n(E.pipeline),color:"#FFB800"}].map(e=>(0,o.jsxs)("div",{className:"prop-stat-card",children:[(0,o.jsx)("div",{className:"prop-stat-value",style:{color:e.color},children:e.value}),(0,o.jsx)("div",{className:"prop-stat-label",children:e.label})]},e.label))}),(0,o.jsx)("div",{className:"prop-filter-tabs",children:[{key:"all",label:"All"},{key:"draft",label:"Draft"},{key:"sent",label:"Sent"},{key:"viewed",label:"Viewed"},{key:"accepted",label:"Accepted"},{key:"declined",label:"Declined"}].map(e=>{let t="all"===e.key?r.length:r.filter(r=>r.status===e.key).length;return(0,o.jsxs)("button",{className:`prop-filter-tab ${u===e.key?"active":""}`,onClick:()=>f(e.key),children:[e.label,t>0&&(0,o.jsx)("span",{className:"prop-tab-count",children:t})]},e.key)})}),(0,o.jsxs)("div",{className:`prop-layout ${v?"has-panel":""}`,children:[(0,o.jsx)("div",{className:"prop-list",children:b?(0,o.jsx)("div",{className:"prop-empty",children:(0,o.jsx)("div",{className:"spinner",style:{margin:"3rem auto"}})}):0===B.length?(0,o.jsxs)("div",{className:"prop-empty",children:[(0,o.jsx)("div",{style:{fontSize:"2.5rem",marginBottom:"1rem"},children:"📋"}),(0,o.jsx)("div",{style:{fontWeight:700,marginBottom:".5rem",color:"var(--color-text-primary)"},children:"No proposals yet"}),(0,o.jsx)("div",{style:{color:"var(--color-text-muted)",fontSize:".875rem"},children:"all"!==u?`No ${u} proposals.`:"Create your first proposal to get started."})]}):(0,o.jsxs)(o.Fragment,{children:[(0,o.jsxs)("div",{className:"prop-list-head",children:[(0,o.jsx)("span",{children:"Client"}),(0,o.jsx)("span",{children:"Services"}),(0,o.jsx)("span",{children:"Value"}),(0,o.jsx)("span",{children:"Status"}),(0,o.jsx)("span",{children:"Date"})]}),B.map(e=>{let r=p[e.status];return(0,o.jsxs)("div",{className:`prop-list-row ${v?.id===e.id?"active":""}`,onClick:()=>y(r=>r?.id===e.id?null:e),children:[(0,o.jsxs)("div",{children:[(0,o.jsx)("div",{className:"prop-row-client",children:e.client_name}),e.client_email&&(0,o.jsx)("div",{className:"prop-row-email",children:e.client_email})]}),(0,o.jsxs)("div",{className:"prop-row-services",children:[e.lines.slice(0,2).map(e=>(0,o.jsx)("span",{className:"prop-service-chip",children:e.name},e.name)),e.lines.length>2&&(0,o.jsxs)("span",{className:"prop-service-chip prop-service-chip--more",children:["+",e.lines.length-2]})]}),(0,o.jsx)("div",{className:"prop-row-value",children:n(e.total)}),(0,o.jsx)("div",{children:(0,o.jsx)("span",{className:"status-pill",style:{color:r.color,background:r.bg},children:r.label})}),(0,o.jsx)("div",{className:"prop-row-date",children:d(e.created_at)})]},e.id)})]})}),v&&(0,o.jsx)(m,{proposal:v,onClose:()=>y(null),onStatusChange:P,onDelete:$})]}),w&&(0,o.jsx)("div",{className:"prop-modal-backdrop",onClick:e=>{e.target===e.currentTarget&&j(!1)},children:(0,o.jsxs)("div",{className:"prop-modal",children:[(0,o.jsxs)("div",{className:"prop-modal-head",children:[(0,o.jsx)("h2",{className:"prop-modal-title",children:"New Proposal"}),(0,o.jsx)("button",{className:"panel-close-btn",onClick:()=>j(!1),children:"✕"})]}),(0,o.jsxs)("div",{className:"prop-modal-body",children:[(0,o.jsxs)("div",{className:"prop-form-section",children:[(0,o.jsx)("div",{className:"prop-form-section-title",children:"Client"}),(0,o.jsxs)("div",{className:"prop-form-field",children:[(0,o.jsx)("label",{children:"Pick existing lead (optional)"}),(0,o.jsxs)("select",{className:"prop-select",value:N.leadId,onChange:e=>{var r;let o;return r=e.target.value,void((o=g.find(e=>e.id===Number(r)))?k(e=>({...e,leadId:r,clientName:o.name,clientEmail:o.email||""})):k(e=>({...e,leadId:r})))},children:[(0,o.jsx)("option",{value:"",children:"— Select lead —"}),g.map(e=>(0,o.jsxs)("option",{value:e.id,children:[e.name,e.email?` \xb7 ${e.email}`:""]},e.id))]})]}),(0,o.jsxs)("div",{className:"prop-form-row--2",children:[(0,o.jsxs)("div",{className:"prop-form-field",children:[(0,o.jsx)("label",{children:"Client Name *"}),(0,o.jsx)("input",{className:"prop-input",placeholder:"e.g. Rahul Sharma / Acme Corp",value:N.clientName,onChange:e=>k(r=>({...r,clientName:e.target.value}))})]}),(0,o.jsxs)("div",{className:"prop-form-field",children:[(0,o.jsx)("label",{children:"Client Email"}),(0,o.jsx)("input",{className:"prop-input",type:"email",placeholder:"client@company.com",value:N.clientEmail,onChange:e=>k(r=>({...r,clientEmail:e.target.value}))})]})]})]}),(0,o.jsxs)("div",{className:"prop-form-section",children:[(0,o.jsxs)("div",{className:"prop-form-section-title",children:["Services * ",(0,o.jsx)("span",{className:"prop-svc-hint",children:"(click to select)"})]}),(0,o.jsx)("div",{className:"prop-svc-grid",children:s.map(e=>{let r=N.lines.find(r=>r.name===e.name);return(0,o.jsxs)("div",{className:`prop-svc-card ${r?"picked":""}`,onClick:()=>{k(r=>{let o=r.lines.find(r=>r.name===e.name);return{...r,lines:o?r.lines.filter(r=>r.name!==e.name):[...r.lines,{...e}]}})},children:[(0,o.jsx)("div",{className:"prop-svc-check",children:"✓"}),(0,o.jsx)("div",{className:"prop-svc-name",children:e.name}),(0,o.jsxs)("div",{className:"prop-svc-price",children:[n(e.price),(0,o.jsxs)("span",{className:"prop-svc-period",children:["/","monthly"===e.period?"mo":"once"]})]})]},e.name)})}),N.lines.length>0&&(0,o.jsxs)("div",{className:"prop-price-overrides",children:[(0,o.jsx)("div",{className:"prop-po-title",children:"Adjust Prices (optional)"}),N.lines.map(e=>(0,o.jsxs)("div",{className:"prop-po-row",children:[(0,o.jsx)("span",{className:"prop-po-name",children:e.name}),(0,o.jsxs)("div",{className:"prop-po-price-wrap",children:[(0,o.jsx)("span",{className:"prop-po-rupee",children:"₹"}),(0,o.jsx)("input",{className:"prop-po-input",type:"number",value:e.price,min:0,onChange:r=>{let o,t;return o=e.name,t=Number(r.target.value),k(e=>({...e,lines:e.lines.map(e=>e.name===o?{...e,price:t}:e)}))},onClick:e=>e.stopPropagation()}),(0,o.jsxs)("span",{className:"prop-po-period",children:["/","monthly"===e.period?"mo":"once"]})]})]},e.name)),(0,o.jsxs)("div",{className:"prop-po-total",children:["Total: ",(0,o.jsx)("strong",{style:{color:"#2563EB"},children:n(I)})]})]})]}),(0,o.jsxs)("div",{className:"prop-form-section",children:[(0,o.jsx)("div",{className:"prop-form-section-title",children:"Details"}),(0,o.jsxs)("div",{className:"prop-form-row--2",children:[(0,o.jsxs)("div",{className:"prop-form-field",children:[(0,o.jsx)("label",{children:"Valid Until"}),(0,o.jsx)("input",{className:"prop-input",type:"date",value:N.validUntil,onChange:e=>k(r=>({...r,validUntil:e.target.value}))})]}),(0,o.jsxs)("div",{className:"prop-form-field",style:{gridColumn:"1 / -1"},children:[(0,o.jsx)("label",{children:"Notes / Message to Client"}),(0,o.jsx)("textarea",{className:"prop-textarea",rows:4,placeholder:"Add a personal note, scope of work details, or terms…",value:N.notes,onChange:e=>k(r=>({...r,notes:e.target.value}))})]})]})]})]}),(0,o.jsxs)("div",{className:"prop-modal-footer",children:[(0,o.jsx)("button",{className:"prop-footer-cancel",onClick:()=>j(!1),children:"Cancel"}),(0,o.jsx)("button",{className:"prop-footer-draft",onClick:()=>M("draft"),disabled:C,children:C?"Saving…":"Save as Draft"}),(0,o.jsx)("button",{className:"btn btn-primary",onClick:()=>M("sent"),disabled:C,children:C?"Creating…":"Create & Mark Sent →"})]})]})}),(0,o.jsx)("style",{children:`
        /* Page */
        .prop-page { max-width: 1200px; margin: 0 auto; position: relative; }

        /* Toast */
        .prop-toast {
          position: fixed; top: 80px; right: 24px; z-index: 9999;
          padding: .75rem 1.25rem; border-radius: 10px; font-size: .875rem; font-weight: 600;
          display: flex; align-items: center; gap: .5rem;
          animation: toastIn .2s ease; box-shadow: 0 8px 24px rgba(0,0,0,.4);
        }
        .prop-toast--ok  { background: rgba(37,99,235,.12); border: 1px solid rgba(37,99,235,.3); color: #2563EB; }
        .prop-toast--err { background: rgba(124,58,237,.12); border: 1px solid rgba(124,58,237,.3); color: #7C3AED; }
        @keyframes toastIn { from { opacity:0; transform: translateY(-8px); } to { opacity:1; transform: translateY(0); } }

        /* Header */
        .prop-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; margin-bottom: 1.75rem; flex-wrap: wrap; }
        .prop-title { font-size: 1.65rem; font-weight: 800; color: var(--color-text-primary); margin: 0 0 .25rem; }
        .prop-sub { color: var(--color-text-muted); font-size: .875rem; margin: 0; }
        .prop-new-btn { white-space: nowrap; }

        /* Stats */
        .prop-stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
        .prop-stat-card { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; padding: 1.25rem 1rem; text-align: center; }
        .prop-stat-value { font-size: 1.5rem; font-weight: 800; margin-bottom: .25rem; line-height: 1; }
        .prop-stat-label { font-size: .68rem; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: .06em; }

        /* Filter tabs */
        .prop-filter-tabs { display: flex; gap: .5rem; margin-bottom: 1.25rem; flex-wrap: wrap; }
        .prop-filter-tab {
          background: transparent; border: 1px solid var(--color-border); border-radius: 100px;
          padding: .35rem .875rem; font-size: .8rem; font-weight: 500; color: var(--color-text-muted);
          cursor: pointer; transition: all .15s; display: flex; align-items: center; gap: .4rem;
        }
        .prop-filter-tab:hover { border-color: rgba(37,99,235,.3); color: var(--color-text-primary); }
        .prop-filter-tab.active { background: rgba(37,99,235,.1); border-color: rgba(37,99,235,.4); color: #2563EB; }
        .prop-tab-count { background: rgba(15, 23, 42, .08); border-radius: 100px; padding: 0 .45rem; font-size: .7rem; }

        /* Layout */
        .prop-layout { display: grid; grid-template-columns: 1fr; gap: 1.5rem; }
        .prop-layout.has-panel { grid-template-columns: 1fr 380px; }

        /* List */
        .prop-list { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 14px; overflow: hidden; min-height: 280px; }
        .prop-list-head {
          display: grid; grid-template-columns: 2fr 2.5fr 1fr 1fr 1fr; gap: .5rem;
          padding: .75rem 1.25rem; font-size: .68rem; font-weight: 700; text-transform: uppercase;
          letter-spacing: .08em; color: var(--color-text-muted); border-bottom: 1px solid var(--color-border);
        }
        .prop-list-row {
          display: grid; grid-template-columns: 2fr 2.5fr 1fr 1fr 1fr; gap: .5rem;
          padding: .875rem 1.25rem; align-items: center; border-bottom: 1px solid var(--color-border);
          cursor: pointer; transition: background .15s;
        }
        .prop-list-row:last-child { border-bottom: none; }
        .prop-list-row:hover { background: rgba(15, 23, 42, .03); }
        .prop-list-row.active { background: rgba(37,99,235,.05); border-left: 3px solid #2563EB; padding-left: calc(1.25rem - 3px); }
        .prop-row-client { font-size: .875rem; font-weight: 600; color: var(--color-text-primary); }
        .prop-row-email  { font-size: .75rem; color: var(--color-text-muted); margin-top: 2px; }
        .prop-row-services { display: flex; gap: .35rem; flex-wrap: wrap; }
        .prop-service-chip { font-size: .68rem; padding: 2px 8px; background: rgba(67,56,202,.12); color: #9B6FFF; border-radius: 100px; white-space: nowrap; }
        .prop-service-chip--more { background: rgba(15, 23, 42, .06); color: var(--color-text-muted); }
        .prop-row-value { font-size: .875rem; font-weight: 700; color: #2563EB; white-space: nowrap; }
        .prop-row-date  { font-size: .78rem; color: var(--color-text-muted); white-space: nowrap; }

        .status-pill { display: inline-flex; align-items: center; padding: 3px 10px; border-radius: 100px; font-size: .72rem; font-weight: 700; white-space: nowrap; }

        .prop-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 1rem; text-align: center; }

        /* Detail panel */
        .prop-panel {
          background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 14px;
          overflow: hidden; position: sticky; top: 80px; height: fit-content;
          max-height: calc(100vh - 120px); display: flex; flex-direction: column;
        }
        .prop-panel__head {
          display: flex; align-items: flex-start; justify-content: space-between; gap: .5rem;
          padding: 1.25rem; border-bottom: 1px solid var(--color-border); flex-shrink: 0;
        }
        .prop-panel__client { font-size: 1rem; font-weight: 700; color: var(--color-text-primary); }
        .prop-panel__email  { font-size: .78rem; color: var(--color-text-muted); margin-top: 2px; }
        .panel-close-btn { background: transparent; border: none; color: var(--color-text-muted); cursor: pointer; font-size: 1rem; padding: .25rem; border-radius: 6px; display: flex; }
        .panel-close-btn:hover { color: var(--color-text-primary); }
        .prop-panel__body { overflow-y: auto; padding: 1.25rem; display: flex; flex-direction: column; gap: 1.25rem; flex: 1; }

        .prop-meta-row { display: flex; gap: 1.25rem; flex-wrap: wrap; }
        .prop-meta-item { display: flex; flex-direction: column; gap: 2px; font-size: .82rem; color: var(--color-text-primary); }
        .prop-meta-label { font-size: .65rem; text-transform: uppercase; letter-spacing: .08em; color: var(--color-text-muted); }

        .prop-lines { display: flex; flex-direction: column; gap: 0; }
        .prop-lines-head {
          display: grid; grid-template-columns: 1fr auto auto; gap: 1rem;
          font-size: .65rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em;
          color: var(--color-text-muted); padding: 0 0 .5rem; border-bottom: 1px solid var(--color-border);
        }
        .prop-line-row { display: grid; grid-template-columns: 1fr auto auto; gap: 1rem; align-items: center; padding: .625rem 0; border-bottom: 1px solid rgba(15, 23, 42, .04); }
        .prop-line-row:last-of-type { border-bottom: none; }
        .prop-line-name   { font-size: .82rem; font-weight: 600; color: var(--color-text-primary); }
        .prop-line-desc   { font-size: .72rem; color: var(--color-text-muted); margin-top: 1px; line-height: 1.4; }
        .prop-line-price  { font-size: .85rem; font-weight: 700; color: var(--color-text-primary); white-space: nowrap; text-align: right; }
        .prop-line-period { font-size: .7rem; color: var(--color-text-muted); white-space: nowrap; }
        .prop-total-row { display: flex; justify-content: space-between; align-items: center; padding: .75rem 0 0; border-top: 1px solid var(--color-border); font-size: .85rem; font-weight: 700; color: var(--color-text-muted); margin-top: .25rem; }

        .prop-notes-box { background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 8px; padding: .875rem; }
        .prop-notes-label { font-size: .65rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--color-text-muted); margin-bottom: .5rem; }
        .prop-notes-text  { font-size: .83rem; color: var(--color-text-secondary); line-height: 1.6; margin: 0; }

        .prop-section-label { font-size: .65rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--color-text-muted); margin-bottom: .6rem; }
        .prop-actions-btns { display: flex; gap: .5rem; flex-wrap: wrap; }
        .prop-action-btn { font-size: .75rem; font-weight: 600; padding: .4rem .75rem; border-radius: 8px; border: 1px solid; cursor: pointer; transition: all .15s; background: transparent; }
        .prop-action-btn--sent:hover     { background: rgba(67,56,202,.1);  } .prop-action-btn--sent     { color: #4338CA; border-color: rgba(67,56,202,.4);  }
        .prop-action-btn--viewed:hover   { background: rgba(255,184,0,.1);   } .prop-action-btn--viewed   { color: #FFB800; border-color: rgba(255,184,0,.4);   }
        .prop-action-btn--accepted:hover { background: rgba(37,99,235,.1);  } .prop-action-btn--accepted { color: #2563EB; border-color: rgba(37,99,235,.4);  }
        .prop-action-btn--declined:hover { background: rgba(124,58,237,.1);  } .prop-action-btn--declined { color: #7C3AED; border-color: rgba(124,58,237,.4);  }
        .prop-action-btn--draft:hover    { background: rgba(15, 23, 42, .05); color: var(--color-text-primary); } .prop-action-btn--draft { color: var(--color-text-muted); border-color: var(--color-border); }

        .prop-secondary { display: flex; gap: .5rem; flex-wrap: wrap; padding-top: .5rem; border-top: 1px solid var(--color-border); align-items: center; }
        .prop-convert-btn { font-size: .78rem; font-weight: 600; padding: .4rem .875rem; border-radius: 8px; background: rgba(37,99,235,.1); color: #2563EB; border: 1px solid rgba(37,99,235,.3); text-decoration: none; cursor: pointer; transition: all .15s; }
        .prop-convert-btn:hover { background: rgba(37,99,235,.18); }
        .prop-print-btn  { font-size: .78rem; font-weight: 600; padding: .4rem .875rem; border-radius: 8px; background: transparent; color: var(--color-text-muted); border: 1px solid var(--color-border); cursor: pointer; transition: all .15s; }
        .prop-print-btn:hover { color: var(--color-text-primary); border-color: rgba(15, 23, 42, .2); }
        .prop-delete-btn { font-size: .78rem; font-weight: 600; padding: .4rem .875rem; border-radius: 8px; background: transparent; color: var(--color-text-muted); border: 1px solid var(--color-border); cursor: pointer; transition: all .15s; }
        .prop-delete-btn:hover { color: #7C3AED; border-color: rgba(124,58,237,.3); }
        .prop-del-confirm { display: flex; align-items: center; gap: .5rem; flex-wrap: wrap; }
        .prop-del-confirm span { font-size: .78rem; color: #7C3AED; }
        .prop-del-yes { font-size: .75rem; font-weight: 700; padding: .35rem .75rem; border-radius: 8px; background: rgba(124,58,237,.12); color: #7C3AED; border: 1px solid rgba(124,58,237,.3); cursor: pointer; transition: all .15s; }
        .prop-del-yes:hover { background: rgba(124,58,237,.2); }
        .prop-del-no  { font-size: .75rem; padding: .35rem .75rem; border-radius: 8px; background: transparent; color: var(--color-text-muted); border: 1px solid var(--color-border); cursor: pointer; transition: all .15s; }
        .prop-del-no:hover { color: var(--color-text-primary); }

        /* Modal */
        .prop-modal-backdrop {
          position: fixed; inset: 0; background: rgba(0,0,0,.7); backdrop-filter: blur(4px);
          z-index: 500; display: flex; align-items: center; justify-content: center; padding: 1.5rem;
        }
        .prop-modal {
          background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 16px;
          width: 100%; max-width: 780px; max-height: 90vh; display: flex; flex-direction: column;
          overflow: hidden; box-shadow: 0 24px 80px rgba(0,0,0,.6);
        }
        .prop-modal-head { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--color-border); flex-shrink: 0; }
        .prop-modal-title { font-size: 1.1rem; font-weight: 700; color: var(--color-text-primary); margin: 0; }
        .prop-modal-body { overflow-y: auto; padding: 1.5rem; display: flex; flex-direction: column; gap: 1.5rem; }
        .prop-modal-footer { padding: 1rem 1.5rem; border-top: 1px solid var(--color-border); display: flex; align-items: center; justify-content: flex-end; gap: .75rem; flex-shrink: 0; }
        .prop-footer-cancel { background: transparent; border: none; cursor: pointer; color: var(--color-text-muted); font-size: .875rem; padding: .5rem .75rem; border-radius: 8px; transition: color .15s; }
        .prop-footer-cancel:hover { color: var(--color-text-primary); }
        .prop-footer-draft { background: transparent; border: 1px solid var(--color-border); cursor: pointer; color: var(--color-text-secondary); font-size: .875rem; font-weight: 600; padding: .5rem 1rem; border-radius: 8px; transition: all .15s; }
        .prop-footer-draft:hover:not(:disabled) { border-color: rgba(15, 23, 42, .2); color: var(--color-text-primary); }
        .prop-footer-draft:disabled { opacity: .5; cursor: not-allowed; }

        /* Form internals */
        .prop-form-section { display: flex; flex-direction: column; gap: .875rem; }
        .prop-form-section-title { font-size: .72rem; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; color: var(--color-text-muted); padding-bottom: .5rem; border-bottom: 1px solid var(--color-border); }
        .prop-svc-hint { font-weight: 400; text-transform: none; letter-spacing: 0; opacity: .7; }
        .prop-form-row--2 { display: grid; grid-template-columns: 1fr 1fr; gap: .875rem; }
        .prop-form-field { display: flex; flex-direction: column; gap: .4rem; }
        .prop-form-field label { font-size: .78rem; font-weight: 600; color: var(--color-text-primary); }
        .prop-input, .prop-select, .prop-textarea {
          background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 8px;
          padding: .65rem .875rem; color: var(--color-text-primary); font-size: .875rem;
          outline: none; transition: border .2s; width: 100%; box-sizing: border-box; font-family: inherit;
        }
        .prop-input:focus, .prop-select:focus, .prop-textarea:focus { border-color: rgba(37,99,235,.5); }
        .prop-textarea { resize: vertical; }
        .prop-select { cursor: pointer; }

        /* Service picker */
        .prop-svc-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: .5rem; }
        .prop-svc-card {
          position: relative; background: var(--color-bg); border: 1px solid var(--color-border);
          border-radius: 10px; padding: .75rem; cursor: pointer; transition: all .15s; user-select: none;
        }
        .prop-svc-card:hover { border-color: rgba(67,56,202,.4); }
        .prop-svc-card.picked { border-color: #2563EB; background: rgba(37,99,235,.06); }
        .prop-svc-check {
          position: absolute; top: 8px; right: 8px; width: 18px; height: 18px; border-radius: 50%;
          background: #2563EB; color: #000; font-size: .65rem; font-weight: 800;
          display: flex; align-items: center; justify-content: center;
          opacity: 0; transition: opacity .15s;
        }
        .prop-svc-card.picked .prop-svc-check { opacity: 1; }
        .prop-svc-name   { font-size: .78rem; font-weight: 600; color: var(--color-text-primary); margin-bottom: .3rem; line-height: 1.3; padding-right: 20px; }
        .prop-svc-price  { font-size: .82rem; font-weight: 700; color: #2563EB; }
        .prop-svc-period { font-size: .68rem; color: var(--color-text-muted); font-weight: 400; }

        /* Price overrides */
        .prop-price-overrides { background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 10px; padding: 1rem; display: flex; flex-direction: column; gap: .625rem; }
        .prop-po-title { font-size: .65rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--color-text-muted); margin-bottom: .2rem; }
        .prop-po-row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
        .prop-po-name { font-size: .8rem; color: var(--color-text-primary); flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .prop-po-price-wrap { display: flex; align-items: center; gap: .3rem; flex-shrink: 0; }
        .prop-po-rupee  { font-size: .8rem; color: var(--color-text-muted); }
        .prop-po-input  { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 6px; padding: .3rem .5rem; color: var(--color-text-primary); font-size: .8rem; width: 100px; outline: none; text-align: right; }
        .prop-po-input:focus { border-color: rgba(37,99,235,.5); }
        .prop-po-period { font-size: .72rem; color: var(--color-text-muted); white-space: nowrap; }
        .prop-po-total { font-size: .82rem; font-weight: 700; color: var(--color-text-primary); text-align: right; margin-top: .25rem; padding-top: .625rem; border-top: 1px solid var(--color-border); }

        /* Print */
        @media print {
          .prop-header, .prop-stats, .prop-filter-tabs, .prop-list, .prop-toast,
          .dash-sidebar, .dash-topbar, .dash-bottom-nav, .prop-actions-btns,
          .prop-secondary, .panel-close-btn, .prop-section-label { display: none !important; }
          .prop-layout { grid-template-columns: 1fr !important; }
          .prop-panel { position: static !important; max-height: none !important; box-shadow: none; border: none; }
        }

        /* Responsive */
        @media(max-width:1100px) { .prop-layout.has-panel { grid-template-columns: 1fr 340px; } }
        @media(max-width:900px) {
          .prop-layout.has-panel { grid-template-columns: 1fr; }
          .prop-panel { position: fixed; inset: 0; top: 60px; border-radius: 0; z-index: 200; max-height: calc(100% - 60px); }
          .prop-stats { grid-template-columns: repeat(2,1fr); }
          .prop-list-head, .prop-list-row { grid-template-columns: 2fr 1fr 1fr 1fr; }
          .prop-list-head span:nth-child(2), .prop-list-row > div:nth-child(2) { display: none; }
        }
        @media(max-width:640px) {
          .prop-stats { grid-template-columns: 1fr 1fr; }
          .prop-svc-grid { grid-template-columns: 1fr 1fr; }
          .prop-form-row--2 { grid-template-columns: 1fr; }
          .prop-list-head, .prop-list-row { grid-template-columns: 2fr 1fr 1fr; }
          .prop-list-head span:nth-child(5), .prop-list-row > div:nth-child(5) { display: none; }
        }
        @media(max-width:480px) {
          .prop-svc-grid { grid-template-columns: 1fr; }
          .prop-stats { grid-template-columns: 1fr 1fr; }
          .prop-stat-value { font-size: 1.2rem; }
        }
      `})]})}])}]);