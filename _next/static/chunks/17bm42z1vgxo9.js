(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,82391,e=>{"use strict";var r=e.i(47167),a=e.i(43476),t=e.i(71645),o=e.i(18566),i=e.i(22016),s=e.i(83642);let l=[{id:"new-blog",icon:"✏️",label:"New Blog Post",sub:"AI-assisted SEO content",href:"/dashboard/blogs/new",kw:"write create post article"},{id:"leads",icon:"👥",label:"Leads & CRM",sub:"Manage & convert prospects",href:"/dashboard/leads",kw:"leads crm contacts prospects"},{id:"analytics",icon:"📊",label:"Analytics",sub:"Traffic & conversion data",href:"/dashboard/analytics",kw:"analytics stats metrics traffic"},{id:"ai-studio",icon:"🤖",label:"AI Studio",sub:"Generate copy & creatives",href:"/dashboard/ai-studio",kw:"ai generate content ads copy"},{id:"agents",icon:"⚙️",label:"AI Agents",sub:"Autonomous background agents",href:"/dashboard/agents",kw:"agents automation background"},{id:"invoices",icon:"💰",label:"Invoices",sub:"Billing & payments",href:"/dashboard/invoices",kw:"invoice billing payment"},{id:"email",icon:"📧",label:"Email Campaigns",sub:"Campaign management",href:"/dashboard/email",kw:"email campaigns newsletter"},{id:"chatbot",icon:"💬",label:"Chatbot Inbox",sub:"Conversation transcripts",href:"/dashboard/chatbot",kw:"chatbot chat inbox conversations"},{id:"social",icon:"📱",label:"Social Media AI",sub:"7-platform content generator",href:"/dashboard/social",kw:"social instagram facebook twitter linkedin"},{id:"seo",icon:"🔍",label:"SEO Autopilot",sub:"Keyword tracking & gap analysis",href:"/dashboard/seo",kw:"seo search optimisation keywords"},{id:"whatsapp",icon:"💚",label:"WhatsApp",sub:"WhatsApp dashboard",href:"/dashboard/whatsapp",kw:"whatsapp messaging"},{id:"portfolio",icon:"🖼️",label:"Portfolio Manager",sub:"Case studies & projects",href:"/dashboard/portfolio",kw:"portfolio cases studies projects"},{id:"blogs",icon:"📝",label:"Blog Manager",sub:"All posts & drafts",href:"/dashboard/blogs",kw:"blog posts content drafts"},{id:"pages",icon:"📄",label:"Page Content",sub:"Edit site page content",href:"/dashboard/pages",kw:"pages content homepage about"},{id:"api-keys",icon:"🔑",label:"API Keys",sub:"Manage integrations",href:"/dashboard/api-keys",kw:"api keys openai google analytics"},{id:"settings",icon:"🛠️",label:"Settings",sub:"Account & configuration",href:"/dashboard/settings",kw:"settings account profile"}];function d({open:e,onClose:i,token:s}){let n=(0,o.useRouter)(),[c,h]=(0,t.useState)(""),[x,m]=(0,t.useState)([]),[b,p]=(0,t.useState)([]),[g,u]=(0,t.useState)(!1),[f,v]=(0,t.useState)(0),w=(0,t.useRef)(null),y=(0,t.useRef)(null),k=(0,t.useRef)(null),j=r.default.env.NEXT_PUBLIC_BACKEND_URL||"";(0,t.useEffect)(()=>{if(e){h(""),m([]),p([]),v(0);let e=setTimeout(()=>w.current?.focus(),40);return()=>clearTimeout(e)}},[e]),(0,t.useEffect)(()=>{if(e){if(k.current&&clearTimeout(k.current),c.length<2){m([]),p([]),u(!1);return}return u(!0),k.current=setTimeout(async()=>{if(!s)return void u(!1);let e={Authorization:`Bearer ${s}`},r=encodeURIComponent(c);try{let[a,t]=await Promise.allSettled([fetch(`${j}/api/dashboard/leads?search=${r}&limit=5`,{headers:e}).then(e=>e.json()),fetch(`${j}/api/dashboard/blogs?search=${r}&limit=5`,{headers:e}).then(e=>e.json())]);m("fulfilled"===a.status?a.value?.data??a.value??[]:[]),p("fulfilled"===t.status?t.value?.data??t.value??[]:[])}catch{m([]),p([])}u(!1)},280),()=>{k.current&&clearTimeout(k.current)}}},[c,e,s,j]);let C=(0,t.useMemo)(()=>{if(!c)return l.slice(0,7);let e=c.toLowerCase();return l.filter(r=>r.label.toLowerCase().includes(e)||r.sub.toLowerCase().includes(e)||r.kw.toLowerCase().includes(e)).slice(0,7)},[c]),F=(0,t.useMemo)(()=>{let e=0,r=[];for(let a of C)r.push({id:a.id,icon:a.icon,label:a.label,sub:a.sub,href:a.href,section:c?"Quick Actions":"Navigation",globalIdx:e++});for(let a of x){let t=a.status?a.status.charAt(0).toUpperCase()+a.status.slice(1):"New";r.push({id:`lead-${a.id}`,icon:"👤",label:a.name,sub:`${a.email} \xb7 ${t}`,href:`/dashboard/leads/${a.id}`,section:"Leads",globalIdx:e++})}for(let a of b){let t="published"===a.status?"Published":"Draft";r.push({id:`blog-${a.id}`,icon:"📝",label:a.title,sub:t,href:`/dashboard/blogs/${a.id}/edit`,section:"Blogs",globalIdx:e++})}return r},[C,x,b,c]);(0,t.useEffect)(()=>{v(0)},[F.length]);let N=(0,t.useCallback)(e=>{n.push(e.href),i()},[n,i]);if((0,t.useEffect)(()=>{if(!e)return;let r=e=>{if("Escape"===e.key)return void i();if("ArrowDown"===e.key)e.preventDefault(),v(e=>Math.min(e+1,F.length-1));else if("ArrowUp"===e.key)e.preventDefault(),v(e=>Math.max(e-1,0));else if("Enter"===e.key){e.preventDefault();let r=F[f];r&&N(r)}};return window.addEventListener("keydown",r),()=>window.removeEventListener("keydown",r)},[e,F,f,N,i]),(0,t.useEffect)(()=>{y.current?.querySelector(`[data-idx="${f}"]`)?.scrollIntoView({block:"nearest"})},[f]),!e)return null;let A=[],M={};for(let e of F)M[e.section]||(M[e.section]=[]),M[e.section].push(e);for(let[e,r]of Object.entries(M))A.push({title:e,items:r});return 0===f&&F.length,(0,a.jsxs)("div",{className:"cmd-overlay",onClick:i,role:"dialog","aria-modal":"true","aria-label":"Command Palette",children:[(0,a.jsxs)("div",{className:"cmd-panel",onClick:e=>e.stopPropagation(),children:[(0,a.jsxs)("div",{className:"cmd-input-row",children:[(0,a.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",className:"cmd-icon-search",children:[(0,a.jsx)("circle",{cx:"11",cy:"11",r:"8"}),(0,a.jsx)("line",{x1:"21",y1:"21",x2:"16.65",y2:"16.65"})]}),(0,a.jsx)("input",{ref:w,className:"cmd-input",value:c,onChange:e=>h(e.target.value),placeholder:"Search leads, blogs, or jump to a page…",autoComplete:"off",spellCheck:!1}),g&&(0,a.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",className:"cmd-spinner",children:(0,a.jsx)("path",{d:"M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"})}),(0,a.jsx)("kbd",{className:"cmd-esc",children:"esc"})]}),(0,a.jsxs)("div",{className:"cmd-list",ref:y,children:[0===F.length&&c.length>=2&&!g&&(0,a.jsxs)("div",{className:"cmd-no-results",children:[(0,a.jsxs)("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",children:[(0,a.jsx)("circle",{cx:"11",cy:"11",r:"8"}),(0,a.jsx)("line",{x1:"21",y1:"21",x2:"16.65",y2:"16.65"})]}),"No results for ",(0,a.jsxs)("strong",{children:["“",c,"”"]})]}),A.map(e=>(0,a.jsxs)("div",{className:"cmd-group",children:[(0,a.jsx)("div",{className:"cmd-group__label",children:e.title}),e.items.map(e=>(0,a.jsxs)("div",{"data-idx":e.globalIdx,className:`cmd-item${e.globalIdx===f?" sel":""}`,onClick:()=>N(e),onMouseEnter:()=>v(e.globalIdx),role:"option","aria-selected":e.globalIdx===f,children:[(0,a.jsx)("span",{className:"cmd-item-icon",children:e.icon}),(0,a.jsx)("span",{className:"cmd-item-label",children:e.label}),e.sub&&(0,a.jsx)("span",{className:"cmd-item-sub",children:e.sub}),(0,a.jsxs)("svg",{width:"10",height:"10",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",className:"cmd-item-arrow",children:[(0,a.jsx)("line",{x1:"5",y1:"12",x2:"19",y2:"12"}),(0,a.jsx)("polyline",{points:"12 5 19 12 12 19"})]})]},e.id))]},e.title))]}),(0,a.jsxs)("div",{className:"cmd-footer",children:[(0,a.jsxs)("span",{className:"cmd-footer-hint",children:[(0,a.jsx)("kbd",{children:"↑↓"})," navigate"]}),(0,a.jsxs)("span",{className:"cmd-footer-hint",children:[(0,a.jsx)("kbd",{children:"↵"})," open"]}),(0,a.jsxs)("span",{className:"cmd-footer-hint",children:[(0,a.jsx)("kbd",{children:"esc"})," close"]}),(0,a.jsx)("span",{className:"cmd-footer-tip",style:{marginLeft:"auto"},children:c.length>=2&&!g?`${F.length} result${1!==F.length?"s":""}`:"⌘K to open anywhere"})]})]}),(0,a.jsx)("style",{children:`
        @keyframes cmdIn {
          from { opacity: 0; transform: scale(0.96) translateY(-10px); }
          to   { opacity: 1; transform: scale(1)    translateY(0); }
        }
        @keyframes cmdSpin { to { transform: rotate(360deg); } }

        .cmd-overlay {
          position: fixed; inset: 0; z-index: 9990;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          display: flex; align-items: flex-start; justify-content: center;
          padding: clamp(3rem, 12vh, 10rem) 1rem 1rem;
        }
        .cmd-panel {
          width: 100%; max-width: 580px;
          background: var(--color-bg-card);
          border: 1px solid rgba(37, 99, 235, 0.25);
          border-radius: 16px;
          box-shadow: 0 32px 96px rgba(0,0,0,0.7), 0 0 0 1px rgba(15,23,42,0.03) inset;
          display: flex; flex-direction: column;
          max-height: min(520px, calc(100vh - 8rem));
          animation: cmdIn 0.15s cubic-bezier(0.16, 1, 0.3, 1);
          overflow: hidden;
        }

        /* Input row */
        .cmd-input-row {
          display: flex; align-items: center; gap: 0.75rem;
          padding: 0.875rem 1rem;
          border-bottom: 1px solid var(--color-border);
          flex-shrink: 0;
        }
        .cmd-icon-search { color: var(--color-text-muted); flex-shrink: 0; }
        .cmd-input {
          flex: 1; background: transparent; border: none; outline: none;
          font-size: 0.9375rem; color: var(--color-text-primary);
          font-family: var(--font-body); min-width: 0;
        }
        .cmd-input::placeholder { color: var(--color-text-muted); }
        .cmd-spinner { animation: cmdSpin 0.7s linear infinite; color: var(--color-text-muted); flex-shrink: 0; }
        .cmd-esc {
          font-family: monospace; font-size: 0.62rem;
          background: var(--color-bg); border: 1px solid var(--color-border);
          border-radius: 4px; padding: 0.15rem 0.4rem;
          color: var(--color-text-muted); flex-shrink: 0; cursor: pointer;
        }

        /* Results */
        .cmd-list {
          flex: 1; overflow-y: auto; padding: 0.375rem 0;
          scrollbar-width: thin; scrollbar-color: var(--color-border) transparent;
        }
        .cmd-list::-webkit-scrollbar { width: 3px; }
        .cmd-list::-webkit-scrollbar-thumb { background: var(--color-border); border-radius: 100px; }

        .cmd-group { margin-bottom: 0.125rem; }
        .cmd-group__label {
          font-size: 0.62rem; font-weight: 700; letter-spacing: 0.08em;
          text-transform: uppercase; color: var(--color-text-muted);
          padding: 0.5rem 1rem 0.2rem;
        }

        .cmd-item {
          display: flex; align-items: center; gap: 0.75rem;
          padding: 0.575rem 1rem; cursor: pointer;
          transition: background 0.08s; position: relative;
          border-left: 2px solid transparent;
        }
        .cmd-item:hover, .cmd-item.sel { background: rgba(37,99,235,0.06); }
        .cmd-item.sel { border-left-color: var(--color-mint); padding-left: calc(1rem - 2px); }
        .cmd-item-icon { font-size: 0.9rem; width: 22px; text-align: center; flex-shrink: 0; line-height: 1; }
        .cmd-item-label { font-size: 0.85rem; font-weight: 500; color: var(--color-text-primary); flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .cmd-item-sub { font-size: 0.7rem; color: var(--color-text-muted); white-space: nowrap; flex-shrink: 0; max-width: 200px; overflow: hidden; text-overflow: ellipsis; }
        .cmd-item-arrow { color: var(--color-text-muted); flex-shrink: 0; opacity: 0; transition: opacity 0.1s, transform 0.1s; }
        .cmd-item:hover .cmd-item-arrow, .cmd-item.sel .cmd-item-arrow { opacity: 1; transform: translateX(2px); }

        .cmd-no-results {
          display: flex; flex-direction: column; align-items: center; gap: 0.625rem;
          padding: 2.5rem 1rem; color: var(--color-text-muted); font-size: 0.875rem; text-align: center;
        }
        .cmd-no-results strong { color: var(--color-text-primary); }

        /* Footer */
        .cmd-footer {
          display: flex; align-items: center; gap: 1rem;
          padding: 0.5rem 1rem; border-top: 1px solid var(--color-border);
          flex-shrink: 0;
        }
        .cmd-footer-hint {
          display: flex; align-items: center; gap: 0.3rem;
          font-size: 0.65rem; color: var(--color-text-muted);
        }
        .cmd-footer-hint kbd {
          font-family: monospace; background: var(--color-bg);
          border: 1px solid var(--color-border); border-radius: 3px;
          padding: 0.1rem 0.35rem; font-size: 0.6rem;
        }
        .cmd-footer-tip { font-size: 0.65rem; color: var(--color-text-muted); }

        /* Light theme */
        [data-dash-theme="light"] .cmd-panel {
          background: #FFFFFF;
          border-color: rgba(5,150,105,0.3);
          box-shadow: 0 32px 96px rgba(0,0,0,0.2);
        }
        [data-dash-theme="light"] .cmd-overlay { background: rgba(0,0,0,0.4); }
        [data-dash-theme="light"] .cmd-item:hover,
        [data-dash-theme="light"] .cmd-item.sel { background: rgba(5,150,105,0.06); }
        [data-dash-theme="light"] .cmd-item.sel { border-left-color: #059669; }

        @media (max-width: 640px) {
          .cmd-overlay { padding-top: 2rem; align-items: flex-start; }
          .cmd-panel { border-radius: 12px; max-height: calc(100vh - 4rem); }
          .cmd-item-sub { display: none; }
        }
      `})]})}let n=[{group:"Overview",items:[{href:"/dashboard",label:"Dashboard",exact:!0,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("rect",{x:"3",y:"3",width:"7",height:"7",rx:"1"}),(0,a.jsx)("rect",{x:"14",y:"3",width:"7",height:"7",rx:"1"}),(0,a.jsx)("rect",{x:"14",y:"14",width:"7",height:"7",rx:"1"}),(0,a.jsx)("rect",{x:"3",y:"14",width:"7",height:"7",rx:"1"})]})},{href:"/dashboard/analytics",label:"Analytics",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("line",{x1:"18",y1:"20",x2:"18",y2:"10"}),(0,a.jsx)("line",{x1:"12",y1:"20",x2:"12",y2:"4"}),(0,a.jsx)("line",{x1:"6",y1:"20",x2:"6",y2:"14"})]})},{href:"/dashboard/traffic",label:"Traffic",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("path",{d:"M3 3v18h18"}),(0,a.jsx)("path",{d:"m7 14 4-4 3 3 5-6"})]})},{href:"/dashboard/gsc",label:"Search Console",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("circle",{cx:"11",cy:"11",r:"8"}),(0,a.jsx)("line",{x1:"21",y1:"21",x2:"16.65",y2:"16.65"}),(0,a.jsx)("circle",{cx:"11",cy:"11",r:"4",strokeDasharray:"4 2"})]})}]},{group:"Content",items:[{href:"/dashboard/blogs",label:"Blog Manager",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("path",{d:"M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"}),(0,a.jsx)("polyline",{points:"14 2 14 8 20 8"}),(0,a.jsx)("line",{x1:"16",y1:"13",x2:"8",y2:"13"}),(0,a.jsx)("line",{x1:"16",y1:"17",x2:"8",y2:"17"})]})},{href:"/dashboard/portfolio",label:"Portfolio",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("rect",{x:"2",y:"7",width:"20",height:"14",rx:"2"}),(0,a.jsx)("path",{d:"M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"})]})},{href:"/dashboard/testimonials",label:"Testimonials",exact:!1,icon:(0,a.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:(0,a.jsx)("path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"})})},{href:"/dashboard/pages",label:"Page Content",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("path",{d:"M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"}),(0,a.jsx)("path",{d:"M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"})]})},{href:"/dashboard/ai-studio",label:"AI Studio",exact:!1,icon:(0,a.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:(0,a.jsx)("path",{d:"M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 1 1 7.072 0l-.548.547A3.374 3.374 0 0 0 14 18.469V19a2 2 0 1 1-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"})})},{href:"/dashboard/creative",label:"Creative Studio",exact:!1,icon:(0,a.jsx)("span",{"aria-hidden":"true",children:"✦"})},{href:"/dashboard/calendar",label:"Content Calendar",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("rect",{x:"3",y:"4",width:"18",height:"18",rx:"2"}),(0,a.jsx)("line",{x1:"16",y1:"2",x2:"16",y2:"6"}),(0,a.jsx)("line",{x1:"8",y1:"2",x2:"8",y2:"6"}),(0,a.jsx)("line",{x1:"3",y1:"10",x2:"21",y2:"10"})]})}]},{group:"Marketing",items:[{href:"/dashboard/leads",label:"Leads & CRM",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("path",{d:"M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"}),(0,a.jsx)("circle",{cx:"9",cy:"7",r:"4"}),(0,a.jsx)("path",{d:"M23 21v-2a4 4 0 0 0-3-3.87"}),(0,a.jsx)("path",{d:"M16 3.13a4 4 0 0 1 0 7.75"})]})},{href:"/dashboard/email",label:"Email Campaigns",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("path",{d:"M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"}),(0,a.jsx)("polyline",{points:"22,6 12,13 2,6"})]})},{href:"/dashboard/subscribers",label:"Subscribers",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("path",{d:"M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"}),(0,a.jsx)("circle",{cx:"9",cy:"7",r:"4"}),(0,a.jsx)("path",{d:"M22 6l-6 4-3-2"})]})},{href:"/dashboard/clients",label:"Client Portal",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("rect",{x:"3",y:"4",width:"18",height:"16",rx:"2"}),(0,a.jsx)("circle",{cx:"12",cy:"10",r:"2.5"}),(0,a.jsx)("path",{d:"M8 17a4 4 0 0 1 8 0"})]})},{href:"/dashboard/chatbot",label:"Chatbot Inbox",exact:!1,icon:(0,a.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:(0,a.jsx)("path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"})})},{href:"/dashboard/whatsapp",label:"WhatsApp",exact:!1,icon:(0,a.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"currentColor",children:(0,a.jsx)("path",{d:"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"})})},{href:"/dashboard/social",label:"Social Media AI",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("circle",{cx:"18",cy:"5",r:"3"}),(0,a.jsx)("circle",{cx:"6",cy:"12",r:"3"}),(0,a.jsx)("circle",{cx:"18",cy:"19",r:"3"}),(0,a.jsx)("line",{x1:"8.59",y1:"13.51",x2:"15.42",y2:"17.49"}),(0,a.jsx)("line",{x1:"15.41",y1:"6.51",x2:"8.59",y2:"10.49"})]})},{href:"/dashboard/invoices",label:"Invoices",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("path",{d:"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"}),(0,a.jsx)("polyline",{points:"14 2 14 8 20 8"}),(0,a.jsx)("line",{x1:"16",y1:"13",x2:"8",y2:"13"}),(0,a.jsx)("line",{x1:"16",y1:"17",x2:"8",y2:"17"})]})},{href:"/dashboard/payments",label:"Payments",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("rect",{x:"2",y:"5",width:"20",height:"14",rx:"2"}),(0,a.jsx)("line",{x1:"2",y1:"10",x2:"22",y2:"10"})]})},{href:"/dashboard/proposals",label:"Proposals",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("path",{d:"M9 11l3 3L22 4"}),(0,a.jsx)("path",{d:"M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"})]})},{href:"/dashboard/seo",label:"SEO Autopilot",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("circle",{cx:"11",cy:"11",r:"8"}),(0,a.jsx)("line",{x1:"21",y1:"21",x2:"16.65",y2:"16.65"})]})}]},{group:"Automation",items:[{href:"/dashboard/tasks",label:"Tasks & Projects",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("path",{d:"M9 11l3 3L22 4"}),(0,a.jsx)("path",{d:"M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"})]})},{href:"/dashboard/agents",label:"AI Agents",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("rect",{x:"3",y:"11",width:"18",height:"10",rx:"2"}),(0,a.jsx)("circle",{cx:"12",cy:"5",r:"2"}),(0,a.jsx)("path",{d:"M12 7v4"}),(0,a.jsx)("line",{x1:"8",y1:"16",x2:"8",y2:"16"}),(0,a.jsx)("line",{x1:"12",y1:"16",x2:"12",y2:"16"}),(0,a.jsx)("line",{x1:"16",y1:"16",x2:"16",y2:"16"})]})},{href:"/dashboard/email-accounts",label:"Email Accounts Agent",exact:!1,icon:(0,a.jsx)("span",{"aria-hidden":"true",children:"✉"})},{href:"/dashboard/automation",label:"Control Panel",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("path",{d:"M12 2v4"}),(0,a.jsx)("path",{d:"M12 18v4"}),(0,a.jsx)("path",{d:"M4.93 4.93l2.83 2.83"}),(0,a.jsx)("path",{d:"M16.24 16.24l2.83 2.83"}),(0,a.jsx)("path",{d:"M2 12h4"}),(0,a.jsx)("path",{d:"M18 12h4"}),(0,a.jsx)("circle",{cx:"12",cy:"12",r:"3"})]})}]},{group:"System",items:[{href:"/dashboard/api-keys",label:"API Keys",exact:!1,icon:(0,a.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:(0,a.jsx)("path",{d:"M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"})})},{href:"/dashboard/audit-logs",label:"Audit Log",exact:!1,icon:(0,a.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:(0,a.jsx)("path",{d:"M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z"})})},{href:"/dashboard/settings",label:"Settings",exact:!1,icon:(0,a.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("circle",{cx:"12",cy:"12",r:"3"}),(0,a.jsx)("path",{d:"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"})]})}]}],c={"/dashboard":"Overview","/dashboard/blogs":"Blog Manager","/dashboard/blogs/new":"New Post","/dashboard/portfolio":"Portfolio","/dashboard/testimonials":"Testimonials","/dashboard/pages":"Page Content","/dashboard/ai-studio":"AI Studio","/dashboard/creative":"Creative Studio","/dashboard/analytics":"Analytics","/dashboard/traffic":"Traffic","/dashboard/gsc":"Search Console","/dashboard/leads":"Leads & CRM","/dashboard/email":"Email Campaigns","/dashboard/subscribers":"Newsletter Subscribers","/dashboard/clients":"Client Portal Accounts","/dashboard/chatbot":"Chatbot Inbox","/dashboard/whatsapp":"WhatsApp","/dashboard/social":"Social Media AI","/dashboard/invoices":"Invoices","/dashboard/payments":"Payments","/dashboard/seo":"SEO Autopilot","/dashboard/calendar":"Content Calendar","/dashboard/proposals":"Proposals & Quotes","/dashboard/tasks":"Tasks & Projects","/dashboard/api-keys":"API Keys","/dashboard/agents":"AI Agents","/dashboard/email-accounts":"Email Accounts Agent","/dashboard/automation":"Automation Control Panel","/dashboard/audit-logs":"Audit Log","/dashboard/settings":"Settings"},h=[{href:"/dashboard",label:"Home",exact:!0,icon:(0,a.jsxs)("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("rect",{x:"3",y:"3",width:"7",height:"7",rx:"1"}),(0,a.jsx)("rect",{x:"14",y:"3",width:"7",height:"7",rx:"1"}),(0,a.jsx)("rect",{x:"14",y:"14",width:"7",height:"7",rx:"1"}),(0,a.jsx)("rect",{x:"3",y:"14",width:"7",height:"7",rx:"1"})]})},{href:"/dashboard/leads",label:"Leads",exact:!1,icon:(0,a.jsxs)("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("path",{d:"M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"}),(0,a.jsx)("circle",{cx:"9",cy:"7",r:"4"})]})},{href:"/dashboard/blogs/new",label:"New Post",exact:!0,icon:(0,a.jsxs)("svg",{width:"22",height:"22",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,a.jsx)("circle",{cx:"12",cy:"12",r:"10"}),(0,a.jsx)("line",{x1:"12",y1:"8",x2:"12",y2:"16"}),(0,a.jsx)("line",{x1:"8",y1:"12",x2:"16",y2:"12"})]})},{href:"/dashboard/ai-studio",label:"AI Studio",exact:!1,icon:(0,a.jsx)("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:(0,a.jsx)("path",{d:"M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 1 1 7.072 0l-.548.547A3.374 3.374 0 0 0 14 18.469V19a2 2 0 1 1-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"})})},{href:"/dashboard/creative",label:"Creative Studio",exact:!1,icon:(0,a.jsx)("span",{"aria-hidden":"true",children:"✦"})},{href:"/dashboard/settings",label:"Settings",exact:!1,icon:(0,a.jsxs)("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",children:[(0,a.jsx)("circle",{cx:"12",cy:"12",r:"3"}),(0,a.jsx)("path",{d:"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"})]})}];e.s(["default",0,function({children:e}){let{user:l,loading:x,isAuthenticated:m,logout:b,token:p}=(0,s.useAuth)(),g=(0,o.useRouter)(),u=(0,o.usePathname)(),[f,v]=(0,t.useState)(!1),[w,y]=(0,t.useState)(!1),[k,j]=(0,t.useState)(()=>localStorage.getItem("dash-theme")||"dark"),[C,F]=(0,t.useState)(!1),N=(0,t.useRef)(null),[A,M]=(0,t.useState)([]),[_,B]=(0,t.useState)(!1),[z,S]=(0,t.useState)(!1),W=A.filter(e=>e.unread).length;if((0,t.useEffect)(()=>{document.documentElement.setAttribute("data-dash-theme",k),localStorage.setItem("dash-theme",k)},[k]),(0,t.useEffect)(()=>{x||m||window.location.replace("/login/")},[x,m]),(0,t.useEffect)(()=>{"true"===localStorage.getItem("dash-sidebar-collapsed")&&y(!0)},[]),(0,t.useEffect)(()=>{let e=e=>{N.current&&!N.current.contains(e.target)&&F(!1)};return document.addEventListener("mousedown",e),()=>document.removeEventListener("mousedown",e)},[]),(0,t.useEffect)(()=>{if(!m||!p||_)return;let e=r.default.env.NEXT_PUBLIC_BACKEND_URL||"",a={Authorization:`Bearer ${p}`};Promise.allSettled([fetch(`${e}/api/dashboard/leads?limit=10&sort=newest`,{headers:a}).then(e=>e.json()),fetch(`${e}/api/dashboard/blogs?limit=5&sort=newest`,{headers:a}).then(e=>e.json())]).then(([e,r])=>{let a=[],t=1;if("fulfilled"===e.status){let r=e.value;(Array.isArray(r?.data)?r.data:Array.isArray(r)?r:[]).slice(0,4).forEach(e=>{let r="new"===e.status,o=Math.floor((Date.now()-new Date(e.created_at).getTime())/6e4),i=o<60?`${o}m ago`:o<1440?`${Math.floor(o/60)}h ago`:`${Math.floor(o/1440)}d ago`,s="contact_form"===e.source_type?"Contact Form":"chatbot"===e.source_type?"Chatbot":"exit_intent_popup"===e.source_type?"Exit Popup":"Website";a.push({id:t++,text:`New lead from ${s}: ${e.name}`,time:i,unread:r})})}if("fulfilled"===r.status){let e=r.value;(Array.isArray(e?.data)?e.data:Array.isArray(e)?e:[]).filter(e=>"published"===e.status).slice(0,2).forEach(e=>{let r=Math.floor((Date.now()-new Date(e.created_at).getTime())/6e4),o=r<60?`${r}m ago`:r<1440?`${Math.floor(r/60)}h ago`:`${Math.floor(r/1440)}d ago`;a.push({id:t++,text:`Blog published: "${e.title.slice(0,40)}${e.title.length>40?"…":""}"`,time:o,unread:!1})})}0===a.length&&a.push({id:1,text:"Welcome to TechGeekStudio Dashboard!",time:"now",unread:!1}),M(a),B(!0)}).catch(()=>B(!0))},[m,p,_]),(0,t.useEffect)(()=>{let e=e=>{(e.metaKey||e.ctrlKey)&&"k"===e.key&&(e.preventDefault(),S(e=>!e))};return window.addEventListener("keydown",e),()=>window.removeEventListener("keydown",e)},[]),x)return(0,a.jsx)("div",{style:{display:"flex",alignItems:"center",justifyContent:"center",minHeight:"100vh",background:"var(--color-bg-dark)"},children:(0,a.jsx)("div",{className:"spinner"})});if(!m)return null;let E=(e,r)=>r?u===e:u===e||u.startsWith(e+"/"),I=u.split("/").filter(Boolean),P=I.map((e,r)=>{let a="/"+I.slice(0,r+1).join("/"),t=c[a]||e.charAt(0).toUpperCase()+e.slice(1).replace(/-/g," ");return{href:a,label:t}});return(0,a.jsxs)("div",{className:"dash-layout",children:[(0,a.jsxs)("aside",{className:`dash-sidebar${f?" open":""}${w?" collapsed":""}`,children:[(0,a.jsx)("div",{className:"dash-sidebar__brand",children:w?(0,a.jsx)("div",{className:"brand-icon-only",children:(0,a.jsx)("span",{children:"T"})}):(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("span",{className:"gradient-text-mint",style:{fontFamily:"var(--font-display)",fontWeight:800,fontSize:"1.05rem",letterSpacing:"-0.02em"},children:"TechGeekStudio"}),(0,a.jsx)("span",{style:{fontSize:"0.62rem",color:"var(--color-text-muted)",display:"block",marginTop:"0.15rem"},children:"Admin Panel"})]})}),(0,a.jsx)("nav",{className:"dash-nav",children:n.map(e=>(0,a.jsxs)("div",{className:"dash-nav-group",children:[!w&&(0,a.jsx)("div",{className:"dash-nav-group__label",children:e.group}),w&&(0,a.jsx)("div",{className:"dash-nav-group__divider"}),e.items.map(e=>(0,a.jsxs)(i.default,{href:e.href,className:`dash-nav-item${E(e.href,e.exact)?" active":""}`,onClick:()=>v(!1),title:w?e.label:void 0,children:[(0,a.jsx)("span",{className:"nav-icon",children:e.icon}),!w&&(0,a.jsx)("span",{className:"nav-label",children:e.label}),E(e.href,e.exact)&&w&&(0,a.jsx)("span",{className:"nav-active-dot"})]},e.href))]},e.group))}),(0,a.jsx)("div",{className:"dash-sidebar__footer",children:w?(0,a.jsx)("div",{className:"dash-user__avatar",title:l?.name,style:{margin:"0 auto",cursor:"default"},children:l?.name?.split(" ").map(e=>e[0]).join("").slice(0,2).toUpperCase()||"U"}):(0,a.jsxs)(a.Fragment,{children:[(0,a.jsxs)("div",{className:"dash-user",children:[(0,a.jsx)("div",{className:"dash-user__avatar",children:l?.name?.split(" ").map(e=>e[0]).join("").slice(0,2).toUpperCase()||"U"}),(0,a.jsxs)("div",{style:{minWidth:0},children:[(0,a.jsx)("div",{className:"dash-user__name",children:l?.name}),(0,a.jsx)("div",{className:"dash-user__role",children:l?.role||"Admin"})]})]}),(0,a.jsx)("button",{className:"dash-logout",onClick:()=>b().then(()=>g.push("/")),title:"Logout",children:(0,a.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,a.jsx)("path",{d:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"}),(0,a.jsx)("polyline",{points:"16 17 21 12 16 7"}),(0,a.jsx)("line",{x1:"21",y1:"12",x2:"9",y2:"12"})]})})]})}),(0,a.jsx)("button",{className:"sidebar-collapse-btn",onClick:()=>{y(e=>{let r=!e;return localStorage.setItem("dash-sidebar-collapsed",String(r)),r})},title:w?"Expand sidebar":"Collapse sidebar",children:(0,a.jsx)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",children:w?(0,a.jsx)("polyline",{points:"9 18 15 12 9 6"}):(0,a.jsx)("polyline",{points:"15 18 9 12 15 6"})})})]}),f&&(0,a.jsx)("div",{className:"dash-overlay",onClick:()=>v(!1)}),(0,a.jsxs)("main",{className:"dash-main",children:[(0,a.jsxs)("div",{className:"dash-topbar",children:[(0,a.jsxs)("div",{className:"dash-topbar__left",children:[(0,a.jsx)("button",{className:"dash-hamburger",onClick:()=>v(!0),"aria-label":"Open menu",children:(0,a.jsxs)("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,a.jsx)("line",{x1:"3",y1:"6",x2:"21",y2:"6"}),(0,a.jsx)("line",{x1:"3",y1:"12",x2:"21",y2:"12"}),(0,a.jsx)("line",{x1:"3",y1:"18",x2:"21",y2:"18"})]})}),(0,a.jsx)("nav",{className:"dash-breadcrumbs","aria-label":"Breadcrumb",children:P.map((e,r)=>(0,a.jsx)("span",{className:"bc-item",children:r<P.length-1?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(i.default,{href:e.href,className:"bc-link",children:e.label}),(0,a.jsx)("span",{className:"bc-sep",children:"/"})]}):(0,a.jsx)("span",{className:"bc-current",children:e.label})},e.href))})]}),(0,a.jsxs)("div",{className:"dash-topbar__right",children:[(0,a.jsxs)("button",{className:"dash-search-btn",onClick:()=>S(!0),title:"Search (⌘K)","aria-label":"Open command palette",children:[(0,a.jsxs)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,a.jsx)("circle",{cx:"11",cy:"11",r:"8"}),(0,a.jsx)("line",{x1:"21",y1:"21",x2:"16.65",y2:"16.65"})]}),(0,a.jsx)("span",{className:"dash-search-label",children:"Search"}),(0,a.jsx)("kbd",{className:"dash-search-kbd",children:"⌘K"})]}),(0,a.jsxs)("div",{className:"dash-notifs-wrap",ref:N,children:[(0,a.jsxs)("button",{className:"dash-icon-btn",onClick:()=>F(e=>!e),"aria-label":"Notifications",title:"Notifications",children:[(0,a.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,a.jsx)("path",{d:"M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"}),(0,a.jsx)("path",{d:"M13.73 21a2 2 0 0 1-3.46 0"})]}),W>0&&(0,a.jsx)("span",{className:"notif-badge",children:W})]}),C&&(0,a.jsxs)("div",{className:"notifs-dropdown",children:[(0,a.jsxs)("div",{className:"notifs-header",children:[(0,a.jsx)("span",{children:"Notifications"}),(0,a.jsx)("button",{onClick:()=>F(!1),children:"✕"})]}),(0,a.jsx)("div",{className:"notifs-list",children:A.map(e=>(0,a.jsxs)("div",{className:`notif-item${e.unread?" unread":""}`,children:[e.unread&&(0,a.jsx)("span",{className:"notif-dot"}),(0,a.jsxs)("div",{style:{flex:1},children:[(0,a.jsx)("div",{className:"notif-text",children:e.text}),(0,a.jsx)("div",{className:"notif-time",children:e.time})]})]},e.id))}),(0,a.jsx)("div",{className:"notifs-footer",children:(0,a.jsx)("button",{onClick:()=>F(!1),children:"Mark all as read"})})]})]}),(0,a.jsx)("button",{className:"dash-icon-btn",onClick:()=>j(e=>"dark"===e?"light":"dark"),title:`Switch to ${"dark"===k?"light":"dark"} mode`,"aria-label":"Toggle theme",children:"dark"===k?(0,a.jsxs)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,a.jsx)("circle",{cx:"12",cy:"12",r:"5"}),(0,a.jsx)("line",{x1:"12",y1:"1",x2:"12",y2:"3"}),(0,a.jsx)("line",{x1:"12",y1:"21",x2:"12",y2:"23"}),(0,a.jsx)("line",{x1:"4.22",y1:"4.22",x2:"5.64",y2:"5.64"}),(0,a.jsx)("line",{x1:"18.36",y1:"18.36",x2:"19.78",y2:"19.78"}),(0,a.jsx)("line",{x1:"1",y1:"12",x2:"3",y2:"12"}),(0,a.jsx)("line",{x1:"21",y1:"12",x2:"23",y2:"12"}),(0,a.jsx)("line",{x1:"4.22",y1:"19.78",x2:"5.64",y2:"18.36"}),(0,a.jsx)("line",{x1:"18.36",y1:"5.64",x2:"19.78",y2:"4.22"})]}):(0,a.jsx)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:(0,a.jsx)("path",{d:"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"})})}),(0,a.jsxs)(i.default,{href:"/",className:"dash-site-link",target:"_blank",rel:"noopener noreferrer",children:[(0,a.jsxs)("svg",{width:"12",height:"12",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",children:[(0,a.jsx)("path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"}),(0,a.jsx)("polyline",{points:"15 3 21 3 21 9"}),(0,a.jsx)("line",{x1:"10",y1:"14",x2:"21",y2:"3"})]}),"View Site"]})]})]}),(0,a.jsx)("div",{className:"dash-content",children:e}),(0,a.jsx)("nav",{className:"dash-bottom-nav",children:h.map(e=>(0,a.jsxs)(i.default,{href:e.href,className:`bnav-item${E(e.href,e.exact)?" active":""}${"New Post"===e.label?" bnav-fab":""}`,children:[e.icon,(0,a.jsx)("span",{children:e.label})]},e.href))})]}),(0,a.jsx)("style",{children:`
        /* ─── Layout ─── */
        .dash-layout { display: flex; min-height: 100vh; background: var(--color-bg-dark); }

        /* ─── Sidebar ─── */
        .dash-sidebar {
          width: 260px; min-width: 260px; background: var(--color-bg-card);
          border-right: 1px solid var(--color-border); display: flex; flex-direction: column;
          position: sticky; top: 0; height: 100vh; overflow: hidden; z-index: 100;
          transition: width 0.25s cubic-bezier(.4,0,.2,1), min-width 0.25s cubic-bezier(.4,0,.2,1);
        }
        .dash-sidebar.collapsed { width: 64px; min-width: 64px; }

        .dash-sidebar__brand {
          padding: 1.25rem 1rem; border-bottom: 1px solid var(--color-border);
          min-height: 64px; display: flex; align-items: center; overflow: hidden;
        }
        .brand-icon-only {
          width: 36px; height: 36px; border-radius: var(--radius-md);
          background: linear-gradient(135deg, rgba(37,99,235,0.2), rgba(67,56,202,0.2));
          display: flex; align-items: center; justify-content: center;
          color: var(--color-mint); font-weight: 800; font-size: 1rem;
          flex-shrink: 0; margin: 0 auto;
        }

        .dash-nav { flex: 1; padding: 0.75rem 0.5rem; overflow-y: auto; overflow-x: hidden; }
        .dash-nav::-webkit-scrollbar { width: 3px; }
        .dash-nav::-webkit-scrollbar-track { background: transparent; }
        .dash-nav::-webkit-scrollbar-thumb { background: var(--color-border); border-radius: 2px; }

        .dash-nav-group { margin-bottom: 0.25rem; }
        .dash-nav-group__label {
          font-size: 0.6rem; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.12em; color: var(--color-text-muted);
          padding: 0.5rem 0.75rem 0.25rem; white-space: nowrap;
        }
        .dash-nav-group__divider {
          height: 1px; background: var(--color-border); margin: 0.5rem 0.5rem;
        }

        .dash-nav-item {
          display: flex; align-items: center; gap: 0.7rem;
          padding: 0.55rem 0.75rem; border-radius: var(--radius-md);
          color: var(--color-text-secondary); text-decoration: none;
          font-size: 0.85rem; font-weight: 500; transition: all 0.15s;
          position: relative; white-space: nowrap; overflow: hidden;
        }
        .dash-nav-item:hover { background: rgba(15, 23, 42, 0.05); color: var(--color-text-primary); }
        .dash-nav-item.active {
          background: rgba(37,99,235,0.1); color: var(--color-mint);
          font-weight: 600;
        }
        .dash-nav-item.active::before {
          content: ""; position: absolute; left: 0; top: 20%; bottom: 20%;
          width: 3px; background: var(--color-mint); border-radius: 0 2px 2px 0;
        }
        .nav-icon { display: flex; align-items: center; flex-shrink: 0; }
        .nav-label { transition: opacity 0.2s; }
        .nav-active-dot {
          position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
          width: 5px; height: 5px; border-radius: 50%; background: var(--color-mint);
        }

        /* Sidebar footer */
        .dash-sidebar__footer {
          padding: 0.875rem 0.75rem; border-top: 1px solid var(--color-border);
          display: flex; align-items: center; gap: 0.75rem; min-height: 60px;
        }
        .dash-user { display: flex; align-items: center; gap: 0.65rem; flex: 1; min-width: 0; }
        .dash-user__avatar {
          width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg, rgba(37,99,235,0.3), rgba(67,56,202,0.3));
          color: var(--color-mint); display: flex; align-items: center; justify-content: center;
          font-size: 0.68rem; font-weight: 800; border: 1px solid rgba(37,99,235,0.2);
        }
        .dash-user__name { font-size: 0.78rem; font-weight: 600; color: var(--color-text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .dash-user__role { font-size: 0.62rem; color: var(--color-text-muted); text-transform: capitalize; margin-top: 0.05rem; }
        .dash-logout {
          background: transparent; border: none; cursor: pointer; color: var(--color-text-muted);
          padding: 0.3rem; border-radius: var(--radius-sm); transition: color 0.15s; display: flex;
        }
        .dash-logout:hover { color: #ff6060; }

        /* Collapse button */
        .sidebar-collapse-btn {
          position: absolute; bottom: 72px; right: -12px;
          width: 24px; height: 24px; border-radius: 50%;
          background: var(--color-bg-card); border: 1px solid var(--color-border);
          cursor: pointer; color: var(--color-text-muted);
          display: flex; align-items: center; justify-content: center;
          transition: all 0.15s; z-index: 10;
        }
        .sidebar-collapse-btn:hover { border-color: var(--color-mint); color: var(--color-mint); background: var(--color-bg); }

        /* ─── Main ─── */
        .dash-main { flex: 1; display: flex; flex-direction: column; min-width: 0; overflow: hidden; }

        /* ─── Topbar ─── */
        .dash-topbar {
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 1.5rem; height: 60px; background: var(--color-bg-card);
          border-bottom: 1px solid var(--color-border); position: sticky; top: 0; z-index: 50;
          gap: 1rem;
        }
        .dash-topbar__left { display: flex; align-items: center; gap: 0.75rem; min-width: 0; }
        .dash-topbar__right { display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0; }

        .dash-hamburger {
          display: none; background: transparent; border: none; cursor: pointer;
          color: var(--color-text-primary); padding: 0.25rem; border-radius: var(--radius-sm);
          flex-shrink: 0;
        }

        /* Breadcrumbs */
        .dash-breadcrumbs { display: flex; align-items: center; gap: 0.25rem; min-width: 0; }
        .bc-item { display: flex; align-items: center; gap: 0.25rem; }
        .bc-link { font-size: 0.8rem; color: var(--color-text-muted); text-decoration: none; transition: color 0.15s; white-space: nowrap; }
        .bc-link:hover { color: var(--color-text-primary); }
        .bc-sep { font-size: 0.8rem; color: var(--color-border); margin: 0 0.1rem; }
        .bc-current { font-size: 0.85rem; font-weight: 600; color: var(--color-text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        /* Icon buttons */
        .dash-icon-btn {
          width: 34px; height: 34px; border-radius: var(--radius-md);
          background: var(--color-bg); border: 1px solid var(--color-border);
          cursor: pointer; color: var(--color-text-secondary);
          display: flex; align-items: center; justify-content: center;
          transition: all 0.15s; position: relative; flex-shrink: 0;
        }
        .dash-icon-btn:hover { border-color: var(--color-mint); color: var(--color-mint); }

        /* Notifications */
        .notif-badge {
          position: absolute; top: -4px; right: -4px;
          width: 16px; height: 16px; border-radius: 50%;
          background: #7C3AED; color: #fff; font-size: 0.55rem; font-weight: 800;
          display: flex; align-items: center; justify-content: center;
          border: 2px solid var(--color-bg-card);
        }
        .dash-notifs-wrap { position: relative; }
        .notifs-dropdown {
          position: absolute; top: calc(100% + 8px); right: 0;
          width: 300px; background: var(--color-bg-card);
          border: 1px solid var(--color-border); border-radius: var(--radius-lg);
          box-shadow: 0 16px 40px rgba(0,0,0,0.4); z-index: 200; overflow: hidden;
          animation: fadeDown 0.15s ease;
        }
        @keyframes fadeDown { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
        .notifs-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 0.875rem 1rem; border-bottom: 1px solid var(--color-border);
          font-size: 0.8rem; font-weight: 700; color: var(--color-text-primary);
        }
        .notifs-header button { background: transparent; border: none; cursor: pointer; color: var(--color-text-muted); font-size: 0.8rem; }
        .notifs-list { max-height: 280px; overflow-y: auto; }
        .notif-item {
          display: flex; align-items: flex-start; gap: 0.6rem;
          padding: 0.75rem 1rem; border-bottom: 1px solid var(--color-border);
          transition: background 0.15s;
        }
        .notif-item:hover { background: rgba(15, 23, 42, 0.03); }
        .notif-item:last-child { border-bottom: none; }
        .notif-item.unread { background: rgba(37,99,235,0.03); }
        .notif-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--color-mint); flex-shrink: 0; margin-top: 4px; }
        .notif-text { font-size: 0.78rem; color: var(--color-text-primary); line-height: 1.4; }
        .notif-time { font-size: 0.68rem; color: var(--color-text-muted); margin-top: 0.2rem; }
        .notifs-footer { padding: 0.625rem 1rem; border-top: 1px solid var(--color-border); }
        .notifs-footer button { background: transparent; border: none; cursor: pointer; font-size: 0.75rem; color: var(--color-mint); }

        /* View Site link */
        .dash-site-link {
          display: flex; align-items: center; gap: 0.35rem;
          font-size: 0.78rem; color: var(--color-text-secondary); text-decoration: none;
          padding: 0.35rem 0.75rem; border-radius: var(--radius-md);
          border: 1px solid var(--color-border); background: var(--color-bg);
          transition: all 0.15s; white-space: nowrap; flex-shrink: 0;
        }
        .dash-site-link:hover { border-color: var(--color-mint); color: var(--color-mint); }

        /* ─── Content ─── */
        .dash-content { flex: 1; width: 100%; min-width: 0; box-sizing: border-box; padding: 2rem; overflow-x: hidden; }
        .dash-content img, .dash-content video, .dash-content canvas { max-width: 100%; height: auto; }
        .dash-content table { max-width: 100%; }

        /* ─── Mobile overlay ─── */
        .dash-overlay { display: none; }

        /* ─── Mobile Bottom Nav ─── */
        .dash-bottom-nav { display: none; }

        /* ─── Spinner ─── */
        .spinner {
          width: 40px; height: 40px; border-radius: 50%;
          border: 3px solid rgba(37,99,235,0.15); border-top-color: var(--color-mint);
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* ─── Responsive ─── */
        @media (max-width: 960px) {
          .dash-sidebar {
            position: fixed; left: -280px; top: 0; height: 100%;
            transition: left 0.3s cubic-bezier(.4,0,.2,1); width: 260px !important; min-width: 260px !important;
          }
          .dash-sidebar.open { left: 0; }
          .dash-overlay { display: block; position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 99; backdrop-filter: blur(2px); }
          .dash-hamburger { display: flex; }
          .sidebar-collapse-btn { display: none; }
          .dash-nav-item .nav-label { display: block !important; opacity: 1 !important; }
          .dash-nav-group__label { display: block !important; }
          .dash-nav-group__divider { display: none; }
          .dash-content { padding: 1.25rem 1rem; padding-bottom: 80px; }
          .dash-bottom-nav { display: flex; }
          .dash-site-link span { display: none; }
        }

        @media (max-width: 640px) {
          .dash-topbar { padding: 0 1rem; }
          .bc-link { display: none; }
          .bc-sep { display: none; }
          .dash-content { padding: 1rem 0.75rem 5.5rem; }
          .dash-topbar__right { gap: 0.35rem; }
          .dash-site-link { padding: 0.35rem 0.5rem; }
          .notifs-dropdown { position: fixed; top: 64px; left: 0.75rem; right: 0.75rem; width: auto; }
        }

        @media (max-width: 420px) {
          .dash-topbar { padding: 0 0.7rem; gap: 0.5rem; }
          .dash-topbar__left { gap: 0.45rem; }
          .dash-topbar__right .dash-site-link { display: none; }
          .bc-current { max-width: 42vw; }
        }

        /* ─── Bottom Nav ─── */
        .dash-bottom-nav {
          position: fixed; bottom: 0; left: 0; right: 0;
          background: var(--color-bg-card); border-top: 1px solid var(--color-border);
          padding: 0.5rem 0; z-index: 50;
          align-items: center; justify-content: space-around;
          backdrop-filter: blur(12px);
        }
        .bnav-item {
          display: flex; flex-direction: column; align-items: center; gap: 0.2rem;
          padding: 0.35rem 0.75rem; border-radius: var(--radius-md);
          color: var(--color-text-muted); text-decoration: none;
          font-size: 0.6rem; font-weight: 500; transition: all 0.15s;
          min-width: 52px;
        }
        .bnav-item.active { color: var(--color-mint); }
        .bnav-item.bnav-fab {
          background: var(--color-mint); color: #000 !important;
          border-radius: 50%; width: 48px; height: 48px; margin-top: -12px;
          padding: 0; justify-content: center; box-shadow: 0 4px 16px rgba(37,99,235,0.4);
        }
        .bnav-item.bnav-fab span { display: none; }

        /* ─── Light theme ─── */
        [data-dash-theme="light"] .dash-layout {
          --color-bg-dark: #F0F2F5; --color-bg-card: #FFFFFF; --color-bg: #EEEEF0;
          --color-bg-glass: rgba(0,0,0,0.03); --color-text-primary: #F1F5F9;
          --color-text-secondary: #555577; --color-text-muted: #8888AA;
          --color-border: rgba(0,0,0,0.1); --color-mint: #059669;
          --color-border-glow: rgba(5,150,105,0.3); background: #F0F2F5; color: #F1F5F9;
        }
        [data-dash-theme="light"] .dash-sidebar { background: #FFFFFF; border-color: rgba(0,0,0,0.08); }
        [data-dash-theme="light"] .dash-topbar { background: #FFFFFF; border-color: rgba(0,0,0,0.08); }
        [data-dash-theme="light"] .dash-nav-item:hover { background: rgba(0,0,0,0.04); }
        [data-dash-theme="light"] .dash-nav-item.active { background: rgba(5,150,105,0.1); color: #059669; }
        [data-dash-theme="light"] .dash-nav-item.active::before { background: #059669; }
        [data-dash-theme="light"] .dash-icon-btn { background: #F5F5F7; border-color: rgba(0,0,0,0.1); }
        [data-dash-theme="light"] .dash-icon-btn:hover { border-color: #059669; color: #059669; }
        [data-dash-theme="light"] .sidebar-collapse-btn { background: #FFFFFF; border-color: rgba(0,0,0,0.1); }
        [data-dash-theme="light"] .dash-user__avatar { background: rgba(5,150,105,0.15); color: #059669; border-color: rgba(5,150,105,0.2); }
        [data-dash-theme="light"] .dash-site-link { background: #F5F5F7; border-color: rgba(0,0,0,0.1); }
        [data-dash-theme="light"] .notifs-dropdown { background: #FFFFFF; border-color: rgba(0,0,0,0.1); box-shadow: 0 16px 40px rgba(0,0,0,0.12); }
        [data-dash-theme="light"] .brand-icon-only { background: rgba(5,150,105,0.15); }
        [data-dash-theme="light"] .dash-bottom-nav { background: rgba(255,255,255,0.95); border-color: rgba(0,0,0,0.1); }
        [data-dash-theme="light"] .bnav-fab { background: #059669 !important; }
        [data-dash-theme="light"] .card { background: #FFFFFF; border-color: rgba(0,0,0,0.08); }
        [data-dash-theme="light"] .gradient-text-mint { background: linear-gradient(90deg, #059669, #4338CA); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        [data-dash-theme="light"] input, [data-dash-theme="light"] select, [data-dash-theme="light"] textarea { background: #F5F5F7 !important; border-color: rgba(0,0,0,0.12) !important; color: #F1F5F9 !important; }
        [data-dash-theme="light"] input:focus, [data-dash-theme="light"] select:focus, [data-dash-theme="light"] textarea:focus { border-color: #059669 !important; }
        [data-dash-theme="light"] .tte-wrap { background: #FFFFFF; border-color: rgba(0,0,0,0.12); }
        [data-dash-theme="light"] .tte-editor-area { background: #FFFFFF; }
        [data-dash-theme="light"] .tte-toolbar { background: #F5F5F7; border-color: rgba(0,0,0,0.08); }
        [data-dash-theme="light"] .tte-toolbar-btn { background: #FFFFFF; border-color: rgba(0,0,0,0.12); color: #555577; }
        [data-dash-theme="light"] .tte-toolbar-btn:hover:not(:disabled) { border-color: #059669; color: #059669; }
        [data-dash-theme="light"] .tte-toolbar-btn--active { background: rgba(5,150,105,0.1); border-color: #059669; color: #059669; }
        [data-dash-theme="light"] .btn-primary { background: linear-gradient(135deg, #059669, #4338CA); }
        [data-dash-theme="light"] .spinner { border-color: rgba(5,150,105,0.2); border-top-color: #059669; }

        /* Search button */
        .dash-search-btn {
          display: flex; align-items: center; gap: 0.5rem;
          background: var(--color-bg-card); border: 1px solid var(--color-border);
          border-radius: 8px; padding: 0.35rem 0.75rem;
          color: var(--color-text-muted); cursor: pointer;
          transition: all 0.15s; white-space: nowrap;
          font-size: 0.78rem;
        }
        .dash-search-btn:hover {
          border-color: rgba(37,99,235,0.4); color: var(--color-text-primary);
          background: rgba(37,99,235,0.04);
        }
        .dash-search-label { font-size: 0.78rem; }
        .dash-search-kbd {
          font-family: monospace; font-size: 0.62rem;
          background: var(--color-bg); border: 1px solid var(--color-border);
          border-radius: 4px; padding: 0.1rem 0.35rem;
          color: var(--color-text-muted);
        }
        @media (max-width: 640px) { .dash-search-label, .dash-search-kbd { display: none; } .dash-search-btn { padding: 0.4rem; } }
        [data-dash-theme="light"] .dash-search-btn { background: #F5F5F7; border-color: rgba(0,0,0,0.1); }
        [data-dash-theme="light"] .dash-search-btn:hover { border-color: #059669; color: #059669; background: rgba(5,150,105,0.05); }
      `}),(0,a.jsx)(d,{open:z,onClose:()=>S(!1),token:p})]})}],82391)}]);