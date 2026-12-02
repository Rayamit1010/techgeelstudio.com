(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,48351,e=>{"use strict";var a=e.i(47167),l=e.i(43476),t=e.i(71645),r=e.i(83642);let s=a.default.env.NEXT_PUBLIC_BACKEND_URL||"",o=["leads","blogs","portfolio","invoices","pages","seo","agents","settings","api_keys","chatbot","email","social","users","whatsapp"],i=["created","updated","deleted","published","archived","sent","status_changed","toggled","ran","approved","dismissed","logged_in","logged_out","exported"],n={created:"#2563EB",published:"#2563EB",approved:"#2563EB",updated:"#4338CA",toggled:"#4338CA",status_changed:"#4338CA",sent:"#5B8FF9",ran:"#5B8FF9",exported:"#5B8FF9",deleted:"#7C3AED",dismissed:"#7C3AED",archived:"#FF9D00",logged_in:"#8888AA",logged_out:"#8888AA"},d={created:"rgba(37,99,235,0.12)",published:"rgba(37,99,235,0.12)",approved:"rgba(37,99,235,0.12)",updated:"rgba(67,56,202,0.12)",toggled:"rgba(67,56,202,0.12)",status_changed:"rgba(67,56,202,0.12)",sent:"rgba(91,143,249,0.12)",ran:"rgba(91,143,249,0.12)",exported:"rgba(91,143,249,0.12)",deleted:"rgba(124,58,237,0.12)",dismissed:"rgba(124,58,237,0.12)",archived:"rgba(255,157,0,0.12)",logged_in:"rgba(136,136,170,0.12)",logged_out:"rgba(136,136,170,0.12)"};function c(e){return new Date(e).toLocaleString("en-IN",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}function m(e){if(!e)return"";let a=e.split("\\");return a[a.length-1]}function p({entry:e}){let a=e.old_values,t=e.new_values;if(!a&&!t)return(0,l.jsx)("p",{className:"al-diff-empty",children:"No field-level diff recorded."});let r=Array.from(new Set([...Object.keys(a??{}),...Object.keys(t??{})]));return 0===r.length?(0,l.jsx)("p",{className:"al-diff-empty",children:"No changes recorded."}):(0,l.jsxs)("table",{className:"al-diff-table",children:[(0,l.jsx)("thead",{children:(0,l.jsxs)("tr",{children:[(0,l.jsx)("th",{children:"Field"}),(0,l.jsx)("th",{children:"Before"}),(0,l.jsx)("th",{children:"After"})]})}),(0,l.jsx)("tbody",{children:r.map(e=>{let r=JSON.stringify((a??{})[e]??null),s=JSON.stringify((t??{})[e]??null),o=r!==s;return(0,l.jsxs)("tr",{className:o?"al-diff-row changed":"al-diff-row",children:[(0,l.jsx)("td",{className:"al-diff-key",children:e}),(0,l.jsx)("td",{className:"al-diff-old",children:"null"===r?(0,l.jsx)("span",{className:"al-nil",children:"—"}):(0,l.jsx)("code",{children:r.slice(0,120)})}),(0,l.jsx)("td",{className:"al-diff-new",children:"null"===s?(0,l.jsx)("span",{className:"al-nil",children:"—"}):(0,l.jsx)("code",{children:s.slice(0,120)})})]},e)})})]})}e.s(["default",0,function(){let{token:e}=(0,r.useAuth)(),[a,h]=(0,t.useState)([]),[g,f]=(0,t.useState)(null),[x,u]=(0,t.useState)(!0),[b,j]=(0,t.useState)(1),[v,w]=(0,t.useState)(""),[y,N]=(0,t.useState)(""),[k,z]=(0,t.useState)(50),[_,C]=(0,t.useState)(null),S=(0,t.useCallback)(async()=>{if(e){u(!0);try{let a=new URLSearchParams({limit:String(k),page:String(b)});v&&a.set("module",v),y&&a.set("action",y);let l=await fetch(`${s}/api/dashboard/audit-logs?${a}`,{headers:{Authorization:`Bearer ${e}`}});if(!l.ok)throw Error("Failed to load audit logs");let t=await l.json();h(t.data??[]),f(t.meta??null)}catch(e){console.error(e)}finally{u(!1)}}},[e,b,v,y,k]);(0,t.useEffect)(()=>{S()},[S]),(0,t.useEffect)(()=>{j(1)},[v,y,k]);let A=a.filter(e=>{let a=new Date(e.created_at),l=new Date;return a.getDate()===l.getDate()&&a.getMonth()===l.getMonth()&&a.getFullYear()===l.getFullYear()}).length,M=new Set(a.map(e=>e.user?.id).filter(Boolean)).size,B=new Set(a.map(e=>e.module).filter(Boolean)).size;return(0,l.jsxs)("div",{className:"al-page",children:[(0,l.jsxs)("div",{className:"al-header",children:[(0,l.jsxs)("div",{children:[(0,l.jsx)("h1",{className:"al-title",children:"Audit Log"}),(0,l.jsx)("p",{className:"al-sub",children:"Every dashboard action, timestamped and attributed"})]}),(0,l.jsxs)("button",{className:"btn btn-outline",onClick:S,style:{fontSize:"0.82rem",display:"flex",alignItems:"center",gap:"0.4rem"},children:[(0,l.jsxs)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,l.jsx)("path",{d:"M23 4v6h-6"}),(0,l.jsx)("path",{d:"M1 20v-6h6"}),(0,l.jsx)("path",{d:"M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"})]}),"Refresh"]})]}),(0,l.jsx)("div",{className:"al-stats",children:[{label:"Total (this page)",value:a.length,color:"#0F172A"},{label:"Total records",value:g?.total??"—",color:"#2563EB"},{label:"On this page today",value:A,color:"#4338CA"},{label:"Unique users",value:M,color:"#FFB800"},{label:"Modules touched",value:B,color:"#5B8FF9"}].map(({label:e,value:a,color:t})=>(0,l.jsxs)("div",{className:"al-stat card",children:[(0,l.jsx)("div",{className:"al-stat-val",style:{color:t},children:a}),(0,l.jsx)("div",{className:"al-stat-label",children:e})]},e))}),(0,l.jsxs)("div",{className:"al-filters card",children:[(0,l.jsxs)("div",{className:"al-filter-group",children:[(0,l.jsx)("label",{className:"al-filter-label",children:"Module"}),(0,l.jsxs)("select",{className:"al-select",value:v,onChange:e=>w(e.target.value),children:[(0,l.jsx)("option",{value:"",children:"All modules"}),o.map(e=>(0,l.jsx)("option",{value:e,children:e.replace(/_/g," ").replace(/\b\w/g,e=>e.toUpperCase())},e))]})]}),(0,l.jsxs)("div",{className:"al-filter-group",children:[(0,l.jsx)("label",{className:"al-filter-label",children:"Action"}),(0,l.jsxs)("select",{className:"al-select",value:y,onChange:e=>N(e.target.value),children:[(0,l.jsx)("option",{value:"",children:"All actions"}),i.map(e=>(0,l.jsx)("option",{value:e,children:e.replace(/_/g," ").replace(/\b\w/g,e=>e.toUpperCase())},e))]})]}),(0,l.jsxs)("div",{className:"al-filter-group",children:[(0,l.jsx)("label",{className:"al-filter-label",children:"Per page"}),(0,l.jsx)("select",{className:"al-select",value:k,onChange:e=>z(Number(e.target.value)),children:[25,50,100,200].map(e=>(0,l.jsx)("option",{value:e,children:e},e))})]}),(v||y)&&(0,l.jsx)("button",{className:"al-clear-btn",onClick:()=>{w(""),N("")},children:"✕ Clear filters"}),(0,l.jsx)("div",{className:"al-filter-info",children:g&&(0,l.jsxs)("span",{children:[g.total.toLocaleString()," total",v&&` \xb7 ${v}`,y&&` \xb7 ${y}`]})})]}),(0,l.jsx)("div",{className:"al-table-wrap card",children:x?(0,l.jsxs)("div",{className:"al-loading",children:[(0,l.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",style:{animation:"alSpin 0.7s linear infinite"},children:(0,l.jsx)("path",{d:"M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"})}),"Loading audit log…"]}):0===a.length?(0,l.jsxs)("div",{className:"al-empty",children:[(0,l.jsxs)("svg",{width:"32",height:"32",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.3",style:{opacity:.3},children:[(0,l.jsx)("path",{d:"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"}),(0,l.jsx)("polyline",{points:"14 2 14 8 20 8"}),(0,l.jsx)("line",{x1:"16",y1:"13",x2:"8",y2:"13"}),(0,l.jsx)("line",{x1:"16",y1:"17",x2:"8",y2:"17"})]}),(0,l.jsxs)("span",{children:["No audit log entries",v||y?" matching these filters":" yet","."]})]}):(0,l.jsxs)("table",{className:"al-table",children:[(0,l.jsx)("thead",{children:(0,l.jsxs)("tr",{children:[(0,l.jsx)("th",{children:"When"}),(0,l.jsx)("th",{children:"Who"}),(0,l.jsx)("th",{children:"Action"}),(0,l.jsx)("th",{children:"Module"}),(0,l.jsx)("th",{children:"Subject"}),(0,l.jsx)("th",{children:"Route"}),(0,l.jsx)("th",{children:"IP"}),(0,l.jsx)("th",{})]})}),(0,l.jsx)("tbody",{children:a.map(e=>{let a=_===e.id,t=!!(e.old_values||e.new_values),r=n[e.action]??"#8888AA",s=d[e.action]??"rgba(136,136,170,0.12)";return(0,l.jsxs)(l.Fragment,{children:[(0,l.jsxs)("tr",{className:`al-row${a?" al-row-expanded":""}${t?" al-row-clickable":""}`,onClick:()=>t&&C(a?null:e.id),children:[(0,l.jsxs)("td",{className:"al-td-time",children:[(0,l.jsx)("span",{className:"al-time-ago",children:function(e){let a=Math.floor((Date.now()-new Date(e).getTime())/1e3);if(a<60)return`${a}s ago`;let l=Math.floor(a/60);if(l<60)return`${l}m ago`;let t=Math.floor(l/60);return t<24?`${t}h ago`:`${Math.floor(t/24)}d ago`}(e.created_at)}),(0,l.jsx)("span",{className:"al-time-full",children:c(e.created_at)})]}),(0,l.jsx)("td",{className:"al-td-user",children:e.user?(0,l.jsxs)("div",{className:"al-user",children:[(0,l.jsx)("div",{className:"al-avatar",children:e.user.name.split(" ").map(e=>e[0]).join("").slice(0,2).toUpperCase()}),(0,l.jsxs)("div",{children:[(0,l.jsx)("div",{className:"al-user-name",children:e.user.name}),(0,l.jsx)("div",{className:"al-user-email",children:e.user.email})]})]}):(0,l.jsx)("span",{className:"al-system",children:"System"})}),(0,l.jsx)("td",{children:(0,l.jsx)("span",{className:"al-action-pill",style:{color:r,background:s},children:e.action.replace(/_/g," ")})}),(0,l.jsx)("td",{children:e.module&&(0,l.jsx)("span",{className:"al-module-pill",children:e.module.replace(/_/g," ")})}),(0,l.jsx)("td",{className:"al-td-subject",children:e.model_type&&(0,l.jsxs)("span",{className:"al-subject",children:[(0,l.jsx)("span",{className:"al-model-type",children:m(e.model_type)}),e.model_id&&(0,l.jsxs)("span",{className:"al-model-id",children:["#",e.model_id]})]})}),(0,l.jsx)("td",{className:"al-td-route",children:e.route&&(0,l.jsx)("code",{className:"al-route",children:e.route})}),(0,l.jsx)("td",{className:"al-td-ip",children:(0,l.jsx)("span",{className:"al-ip",children:e.ip_address??"—"})}),(0,l.jsx)("td",{className:"al-td-expand",children:t&&(0,l.jsx)("button",{className:`al-expand-btn${a?" open":""}`,title:"View diff",children:(0,l.jsx)("svg",{width:"11",height:"11",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",children:(0,l.jsx)("polyline",{points:a?"18 15 12 9 6 15":"6 9 12 15 18 9"})})})})]},e.id),a&&t&&(0,l.jsx)("tr",{className:"al-diff-row-wrap",children:(0,l.jsx)("td",{colSpan:8,className:"al-diff-cell",children:(0,l.jsxs)("div",{className:"al-diff-panel",children:[(0,l.jsxs)("div",{className:"al-diff-header",children:["Field-level diff —"," ",(0,l.jsxs)("strong",{children:[m(e.model_type)," #",e.model_id]})," · ",e.action.replace(/_/g," ")," · ",(0,l.jsx)("span",{style:{color:"var(--color-text-muted)"},children:c(e.created_at)})]}),(0,l.jsx)(p,{entry:e})]})})},`${e.id}-diff`)]})})})]})}),g&&g.last_page>1&&(0,l.jsxs)("div",{className:"al-pagination",children:[(0,l.jsx)("button",{className:"btn btn-outline",onClick:()=>j(e=>Math.max(1,e-1)),disabled:b<=1||x,style:{fontSize:"0.82rem"},children:"← Previous"}),(0,l.jsxs)("span",{className:"al-page-info",children:["Page ",(0,l.jsx)("strong",{children:g.current_page})," of ",(0,l.jsx)("strong",{children:g.last_page}),(0,l.jsxs)("span",{className:"al-page-total",children:[" · ",g.total.toLocaleString()," total"]})]}),(0,l.jsx)("button",{className:"btn btn-outline",onClick:()=>j(e=>Math.min(g.last_page,e+1)),disabled:b>=g.last_page||x,style:{fontSize:"0.82rem"},children:"Next →"})]}),(0,l.jsx)("style",{children:`
        @keyframes alSpin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }

        .al-page { display: flex; flex-direction: column; gap: 1.25rem; }

        .al-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
        .al-title  { font-size: 1.65rem; font-weight: 800; color: var(--color-text-primary); margin: 0 0 0.25rem; }
        .al-sub    { font-size: 0.82rem; color: var(--color-text-muted); margin: 0; }

        /* Stats */
        .al-stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 1rem; }
        .al-stat   { padding: 1rem 1.1rem; }
        .al-stat-val   { font-size: 1.6rem; font-weight: 800; line-height: 1; }
        .al-stat-label { font-size: 0.68rem; color: var(--color-text-muted); margin-top: 0.3rem; text-transform: uppercase; letter-spacing: 0.05em; }

        /* Filters */
        .al-filters { display: flex; align-items: center; gap: 1rem; padding: 0.875rem 1.1rem; flex-wrap: wrap; }
        .al-filter-group { display: flex; align-items: center; gap: 0.5rem; }
        .al-filter-label { font-size: 0.72rem; font-weight: 600; color: var(--color-text-muted); white-space: nowrap; }
        .al-select {
          background: var(--color-bg); border: 1px solid var(--color-border);
          border-radius: 7px; padding: 0.35rem 0.75rem;
          font-size: 0.78rem; color: var(--color-text-primary); cursor: pointer;
          transition: border-color .15s;
        }
        .al-select:focus { outline: none; border-color: rgba(37,99,235,0.4); }
        .al-clear-btn {
          background: transparent; border: 1px solid rgba(124,58,237,0.3);
          border-radius: 7px; padding: 0.35rem 0.75rem;
          font-size: 0.72rem; color: #7C3AED; cursor: pointer; transition: all .15s;
          white-space: nowrap;
        }
        .al-clear-btn:hover { background: rgba(124,58,237,0.1); }
        .al-filter-info { margin-left: auto; font-size: 0.72rem; color: var(--color-text-muted); }

        /* Table wrap */
        .al-table-wrap { overflow: auto; padding: 0; }
        .al-loading {
          display: flex; align-items: center; gap: 0.75rem; justify-content: center;
          padding: 3rem; font-size: 0.85rem; color: var(--color-text-muted);
        }
        .al-empty {
          display: flex; flex-direction: column; align-items: center; gap: 0.75rem;
          padding: 3rem; color: var(--color-text-muted); font-size: 0.85rem;
        }

        /* Table */
        .al-table { width: 100%; border-collapse: collapse; font-size: 0.78rem; }
        .al-table thead th {
          padding: 0.625rem 1rem; text-align: left;
          font-size: 0.65rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;
          color: var(--color-text-muted); border-bottom: 1px solid var(--color-border);
          white-space: nowrap; background: var(--color-bg-card);
          position: sticky; top: 0; z-index: 1;
        }
        .al-row td { padding: 0.625rem 1rem; border-bottom: 1px solid rgba(15,23,42,0.03); vertical-align: middle; }
        .al-row:last-child td { border-bottom: none; }
        .al-row-clickable { cursor: pointer; }
        .al-row-clickable:hover td { background: rgba(15, 23, 42, 0.02); }
        .al-row-expanded td { background: rgba(37,99,235,0.03); }

        /* Cells */
        .al-td-time { white-space: nowrap; min-width: 110px; }
        .al-time-ago  { display: block; font-size: 0.75rem; font-weight: 600; color: var(--color-text-primary); }
        .al-time-full { display: block; font-size: 0.62rem; color: var(--color-text-muted); margin-top: 1px; }

        .al-user { display: flex; align-items: center; gap: 0.5rem; }
        .al-avatar {
          width: 26px; height: 26px; border-radius: 50%;
          background: rgba(67,56,202,0.15); color: #4338CA;
          font-size: 0.6rem; font-weight: 800;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .al-user-name  { font-size: 0.75rem; font-weight: 600; color: var(--color-text-primary); white-space: nowrap; }
        .al-user-email { font-size: 0.62rem; color: var(--color-text-muted); white-space: nowrap; }
        .al-system { font-size: 0.72rem; color: var(--color-text-muted); font-style: italic; }

        .al-action-pill {
          display: inline-flex; align-items: center;
          font-size: 0.68rem; font-weight: 700; padding: 0.2rem 0.6rem;
          border-radius: 100px; white-space: nowrap; text-transform: capitalize;
        }
        .al-module-pill {
          display: inline-flex; align-items: center;
          font-size: 0.65rem; font-weight: 600; padding: 0.15rem 0.55rem;
          border-radius: 100px; white-space: nowrap; text-transform: capitalize;
          background: rgba(15, 23, 42, 0.06); color: var(--color-text-secondary);
          border: 1px solid var(--color-border);
        }

        .al-subject { display: flex; align-items: center; gap: 0.3rem; }
        .al-model-type { font-size: 0.72rem; font-weight: 600; color: var(--color-text-secondary); }
        .al-model-id   { font-size: 0.65rem; color: var(--color-text-muted); }

        .al-td-route { max-width: 180px; overflow: hidden; }
        .al-route { font-size: 0.62rem; color: var(--color-text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; max-width: 160px; font-family: monospace; }

        .al-ip { font-size: 0.68rem; color: var(--color-text-muted); font-family: monospace; }

        .al-expand-btn {
          width: 22px; height: 22px; border-radius: 5px;
          background: transparent; border: 1px solid var(--color-border);
          cursor: pointer; color: var(--color-text-muted);
          display: flex; align-items: center; justify-content: center;
          transition: all .15s;
        }
        .al-expand-btn:hover, .al-expand-btn.open { background: rgba(37,99,235,0.1); border-color: rgba(37,99,235,0.4); color: #2563EB; }

        /* Diff panel */
        .al-diff-row-wrap td { padding: 0; }
        .al-diff-panel { padding: 1rem 1.25rem; background: rgba(37,99,235,0.03); border-top: 1px solid rgba(37,99,235,0.1); }
        .al-diff-header { font-size: 0.75rem; font-weight: 600; color: var(--color-text-secondary); margin-bottom: 0.75rem; }

        .al-diff-table { width: 100%; border-collapse: collapse; font-size: 0.72rem; }
        .al-diff-table th { text-align: left; padding: 0.3rem 0.6rem; font-size: 0.62rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-text-muted); border-bottom: 1px solid var(--color-border); }
        .al-diff-table td { padding: 0.35rem 0.6rem; border-bottom: 1px solid rgba(15,23,42,0.03); vertical-align: top; }
        .al-diff-row.changed .al-diff-old { color: #ff6060; }
        .al-diff-row.changed .al-diff-new { color: #2563EB; }
        .al-diff-key  { font-weight: 600; color: var(--color-text-secondary); white-space: nowrap; font-family: monospace; font-size: 0.7rem; }
        .al-diff-old code, .al-diff-new code { font-family: monospace; font-size: 0.7rem; word-break: break-all; }
        .al-nil { color: var(--color-text-muted); font-style: italic; }
        .al-diff-empty { font-size: 0.78rem; color: var(--color-text-muted); padding: 0.5rem 0; }

        /* Pagination */
        .al-pagination { display: flex; align-items: center; justify-content: center; gap: 1rem; padding-top: 0.25rem; }
        .al-page-info  { font-size: 0.8rem; color: var(--color-text-secondary); }
        .al-page-total { color: var(--color-text-muted); }

        /* Responsive */
        @media (max-width: 1200px) { .al-stats { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 900px) {
          .al-stats { grid-template-columns: repeat(2, 1fr); }
          .al-td-route, .al-td-ip { display: none; }
        }
        @media (max-width: 600px) {
          .al-stats { grid-template-columns: 1fr 1fr; }
          .al-td-subject { display: none; }
          .al-user-email { display: none; }
        }
      `})]})}])}]);