(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,99615,e=>{"use strict";var a=e.i(47167),l=e.i(43476),r=e.i(71645),t=e.i(22016),o=e.i(83642);let n=a.default.env.NEXT_PUBLIC_BACKEND_URL||"http://localhost:8000",i={blog:{color:"#2563EB",bg:"rgba(37,99,235,0.15)",label:"Blog",icon:"📝"},email:{color:"#4338CA",bg:"rgba(67,56,202,0.15)",label:"Email",icon:"📧"},social:{color:"#7C3AED",bg:"rgba(124,58,237,0.15)",label:"Social",icon:"📣"},lead:{color:"#FFB800",bg:"rgba(255,184,0,0.15)",label:"Lead",icon:"👤"}},s=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],c=["January","February","March","April","May","June","July","August","September","October","November","December"];function d(e){return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`}function p(e){let a=new Date(e);return a.setDate(a.getDate()-a.getDay()),Array.from({length:7},(e,l)=>{let r=new Date(a);return r.setDate(a.getDate()+l),r})}function g(e){if(!e)return"";let a=new Date(e);return isNaN(a.getTime())?"":a.toLocaleDateString("en-IN",{day:"2-digit",month:"short"})}function h({event:e,onClose:a}){let r=i[e.type];return(0,l.jsx)("div",{className:"cal-panel",onClick:a,children:(0,l.jsxs)("div",{className:"cal-panel__box",onClick:e=>e.stopPropagation(),children:[(0,l.jsxs)("div",{className:"cal-panel__header",style:{borderColor:r.color},children:[(0,l.jsxs)("span",{className:"cal-panel__type",style:{color:r.color,background:r.bg},children:[r.icon," ",r.label]}),(0,l.jsx)("button",{className:"cal-panel__close",onClick:a,children:"×"})]}),(0,l.jsxs)("div",{className:"cal-panel__body",children:[(0,l.jsx)("h3",{className:"cal-panel__title",children:e.title}),(0,l.jsxs)("div",{className:"cal-panel__row",children:[(0,l.jsx)("span",{className:"cal-panel__lbl",children:"Date"}),(0,l.jsx)("span",{className:"cal-panel__val",children:g(e.date)})]}),(0,l.jsxs)("div",{className:"cal-panel__row",children:[(0,l.jsx)("span",{className:"cal-panel__lbl",children:"Status"}),(0,l.jsx)("span",{className:"cal-panel__badge",style:{color:r.color,background:r.bg},children:e.status})]}),e.meta&&(0,l.jsxs)("div",{className:"cal-panel__row",children:[(0,l.jsx)("span",{className:"cal-panel__lbl",children:"Note"}),(0,l.jsx)("span",{className:"cal-panel__val",children:e.meta})]})]}),e.href&&(0,l.jsx)("div",{className:"cal-panel__footer",children:(0,l.jsx)(t.default,{href:e.href,className:"cal-panel__btn",style:{color:r.color,borderColor:`${r.color}44`,background:r.bg},children:"Open →"})})]})})}e.s(["default",0,function(){let e,{token:a}=(0,o.useAuth)(),m=new Date,[x,b]=(0,r.useState)(m.getFullYear()),[u,f]=(0,r.useState)(m.getMonth()),[_,v]=(0,r.useState)("month"),[y,w]=(0,r.useState)(m),[N,j]=(0,r.useState)([]),[k,D]=(0,r.useState)(!0),[S,z]=(0,r.useState)(new Set(["blog","email","social","lead"])),[$,C]=(0,r.useState)(null),[B,A]=(0,r.useState)(null),E=(0,r.useCallback)(e=>{A(e),setTimeout(()=>A(null),3e3)},[]);(0,r.useEffect)(()=>{if(!a)return;let e={Authorization:`Bearer ${a}`};D(!0);let l=e=>e.then(e=>e.ok?e.json():null).catch(()=>null);Promise.all([l(fetch(`${n}/api/dashboard/blogs?per_page=200`,{headers:e})),l(fetch(`${n}/api/dashboard/email?per_page=100`,{headers:e})),l(fetch(`${n}/api/dashboard/social/posts?per_page=100`,{headers:e})),l(fetch(`${n}/api/dashboard/leads?per_page=200`,{headers:e}))]).then(([e,a,l,r])=>{let t=[];for(let a of e?.data??e?.blogs??(Array.isArray(e)?e:[])){let e=a.published_at||a.scheduled_at||a.created_at,l=e?d(new Date(e)):null;l&&"NaN-NaN-NaN"!==l&&t.push({id:`b-${a.id}`,title:a.title,type:"blog",status:a.status||"draft",date:l,href:"/dashboard/blogs",meta:"published"===a.status?"Published":"Scheduled"})}for(let e of a?.data??a?.campaigns??(Array.isArray(a)?a:[])){let a=e.scheduled_at||e.sent_at||e.created_at,l=a?d(new Date(a)):null;l&&"NaN-NaN-NaN"!==l&&t.push({id:`e-${e.id}`,title:e.name||e.subject||"Email Campaign",type:"email",status:e.status||"draft",date:l,href:"/dashboard/email"})}for(let e of l?.data??l?.posts??(Array.isArray(l)?l:[])){let a=e.scheduled_at||e.published_at||e.created_at,l=a?d(new Date(a)):null,r=(e.content||e.caption||"Social Post").slice(0,60);l&&"NaN-NaN-NaN"!==l&&t.push({id:`s-${e.id}`,title:r,type:"social",status:e.status||"draft",date:l,href:"/dashboard/social",meta:e.platform})}for(let e of r?.data??r?.leads??(Array.isArray(r)?r:[])){let a=e.created_at?d(new Date(e.created_at)):null;a&&"NaN-NaN-NaN"!==a&&t.push({id:`l-${e.id}`,title:e.name,type:"lead",status:e.status||"new",date:a,href:"/dashboard/leads"})}j(t),D(!1)})},[a]);let T=(0,r.useMemo)(()=>{let e={};for(let a of N)S.has(a.type)&&(e[a.date]||(e[a.date]=[]),e[a.date].push(a));return e},[N,S]),M=(0,r.useMemo)(()=>{let e=`${x}-${String(u+1).padStart(2,"0")}`,a=0,l=0,r=0,t=0;for(let o of N)o.date.startsWith(e)&&("blog"===o.type?a++:"email"===o.type?l++:"social"===o.type?r++:"lead"===o.type&&t++);return{blogs:a,emails:l,social:r,leads:t,total:a+l+r+t}},[N,x,u]),F="month"===_?function(e,a){let l=new Date(e,a,1),r=new Date(e,a+1,0),t=[];for(let r=0;r<l.getDay();r++)t.push(new Date(e,a,1-l.getDay()+r));for(let l=1;l<=r.getDate();l++)t.push(new Date(e,a,l));let o=t.length%7;if(o>0)for(let l=1;l<=7-o;l++)t.push(new Date(e,a+1,l));return t}(x,u):p(y);if("month"===_)e=`${c[u]} ${x}`;else{let a=p(y);e=`${g(d(a[0]))} – ${g(d(a[6]))} ${a[6].getFullYear()}`}return(0,l.jsxs)("div",{className:"cal-page",children:[B&&(0,l.jsxs)("div",{className:"cal-toast",children:[(0,l.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"#2563EB",strokeWidth:"2.5",children:(0,l.jsx)("polyline",{points:"20 6 9 17 4 12"})}),B]}),$&&(0,l.jsx)(h,{event:$,onClose:()=>C(null)}),(0,l.jsx)("div",{className:"cal-stats",children:[{label:"Total This Month",value:k?"—":String(M.total),color:"var(--color-text-primary)"},{label:"Blog Posts",value:k?"—":String(M.blogs),color:i.blog.color},{label:"Email Campaigns",value:k?"—":String(M.emails),color:i.email.color},{label:"Social Posts",value:k?"—":String(M.social),color:i.social.color},{label:"Leads",value:k?"—":String(M.leads),color:i.lead.color}].map(e=>(0,l.jsxs)("div",{className:"cal-stat",children:[(0,l.jsx)("span",{className:"cal-stat__val",style:{color:e.color},children:e.value}),(0,l.jsx)("span",{className:"cal-stat__lbl",children:e.label})]},e.label))}),(0,l.jsxs)("div",{className:"cal-toolbar",children:[(0,l.jsxs)("div",{className:"cal-nav",children:[(0,l.jsx)("button",{className:"cal-nav__btn",onClick:function(){if("month"===_)0===u?(f(11),b(e=>e-1)):f(e=>e-1);else{let e=new Date(y);e.setDate(e.getDate()-7),w(e)}},"aria-label":"Previous",children:(0,l.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:(0,l.jsx)("polyline",{points:"15 18 9 12 15 6"})})}),(0,l.jsx)("span",{className:"cal-nav__label",children:e}),(0,l.jsx)("button",{className:"cal-nav__btn",onClick:function(){if("month"===_)11===u?(f(0),b(e=>e+1)):f(e=>e+1);else{let e=new Date(y);e.setDate(e.getDate()+7),w(e)}},"aria-label":"Next",children:(0,l.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:(0,l.jsx)("polyline",{points:"9 18 15 12 9 6"})})}),(0,l.jsx)("button",{className:"cal-nav__today",onClick:function(){b(m.getFullYear()),f(m.getMonth()),w(m)},children:"Today"})]}),(0,l.jsx)("div",{className:"cal-filters",children:Object.entries(i).map(([e,a])=>(0,l.jsxs)("button",{className:`cal-chip${S.has(e)?" active":""}`,style:S.has(e)?{color:a.color,background:a.bg,borderColor:`${a.color}50`}:{},onClick:()=>{z(a=>{let l=new Set(a);return l.has(e)?l.size>1&&l.delete(e):l.add(e),l})},children:[(0,l.jsx)("span",{className:"cal-chip__dot",style:{background:a.color,opacity:S.has(e)?1:.3}}),a.label]},e))}),(0,l.jsxs)("div",{className:"cal-actions",children:[(0,l.jsxs)("div",{className:"cal-view-toggle",children:[(0,l.jsx)("button",{className:`cal-vbtn${"month"===_?" cal-vbtn--on":""}`,onClick:()=>v("month"),children:"Month"}),(0,l.jsx)("button",{className:`cal-vbtn${"week"===_?" cal-vbtn--on":""}`,onClick:()=>v("week"),children:"Week"})]}),(0,l.jsxs)(t.default,{href:"/dashboard/blogs/new",className:"cal-add-btn",children:[(0,l.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",children:[(0,l.jsx)("line",{x1:"12",y1:"5",x2:"12",y2:"19"}),(0,l.jsx)("line",{x1:"5",y1:"12",x2:"19",y2:"12"})]}),"New Post"]})]})]}),(0,l.jsxs)("div",{className:`cal-grid-wrap${"week"===_?" cal-grid-wrap--week":""}`,children:[(0,l.jsx)("div",{className:"cal-grid cal-grid--header",children:s.map(e=>(0,l.jsx)("div",{className:"cal-hdr",children:e},e))}),k?(0,l.jsxs)("div",{className:"cal-loading",children:[(0,l.jsx)("div",{className:"cal-spinner"}),(0,l.jsx)("span",{children:"Loading calendar…"})]}):(0,l.jsx)("div",{className:`cal-grid${"week"===_?" cal-grid--week":""}`,children:F.map(e=>{let a,r,t,o,n,s,c;return a=d(e),r="month"!==_||e.getMonth()===u,t=new Date,o=e.getFullYear()===t.getFullYear()&&e.getMonth()===t.getMonth()&&e.getDate()===t.getDate(),n=T[a]||[],s="week"===_?6:3,c=n.length-s,(0,l.jsxs)("div",{className:`cal-cell${r?"":" cal-cell--out"}${o?" cal-cell--today":""}`,children:[(0,l.jsx)("div",{className:"cal-cell__day",children:e.getDate()}),(0,l.jsxs)("div",{className:"cal-cell__events",children:[n.slice(0,s).map(e=>{let a=i[e.type];return(0,l.jsxs)("button",{className:"cal-ev",style:{background:a.bg,borderLeft:`2.5px solid ${a.color}`},onClick:()=>C(e),title:e.title,children:[(0,l.jsx)("span",{className:"cal-ev__dot",style:{background:a.color}}),(0,l.jsx)("span",{className:"cal-ev__title",children:e.title})]},e.id)}),c>0&&(0,l.jsxs)("button",{className:"cal-ev-more",onClick:()=>E(`${c} more items on ${g(a)}`),children:["+",c," more"]})]})]},a)})})]}),(0,l.jsxs)("div",{className:"cal-legend",children:[Object.entries(i).map(([e,a])=>(0,l.jsxs)("div",{className:"cal-legend__item",children:[(0,l.jsx)("span",{className:"cal-legend__dot",style:{background:a.color}}),(0,l.jsxs)("span",{children:[a.icon," ",a.label]})]},e)),(0,l.jsxs)("div",{className:"cal-legend__item",children:[(0,l.jsx)("span",{className:"cal-legend__dot cal-legend__dot--today"}),(0,l.jsx)("span",{children:"Today"})]}),(0,l.jsx)("div",{className:"cal-legend__sep"}),(0,l.jsx)("span",{className:"cal-legend__hint",children:"Click any event to see details · Deselect chips to filter"})]}),(0,l.jsx)("style",{children:`
        .cal-page {
          display: flex; flex-direction: column; gap: 1.25rem;
          max-width: 1400px;
        }
        /* Toast */
        .cal-toast {
          position: fixed; bottom: 1.5rem; right: 1.5rem; z-index: 1100;
          display: flex; align-items: center; gap: 0.5rem;
          padding: 0.7rem 1.25rem; border-radius: 10px;
          background: rgba(37,99,235,0.12); border: 1px solid rgba(37,99,235,0.3);
          color: var(--color-text-primary); font-size: 0.875rem;
          backdrop-filter: blur(12px); animation: cal-fadein 0.25s ease;
        }
        @keyframes cal-fadein { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:none} }

        /* Stats */
        .cal-stats {
          display: grid; grid-template-columns: repeat(5, 1fr);
          gap: 1px; background: var(--color-border);
          border: 1px solid var(--color-border); border-radius: var(--radius-lg);
          overflow: hidden;
        }
        .cal-stat {
          display: flex; flex-direction: column; gap: 4px;
          padding: 1rem 1.25rem; background: var(--color-bg-card);
          text-align: center;
        }
        .cal-stat__val { font-size: 1.75rem; font-weight: 800; line-height: 1; font-family: var(--font-display); letter-spacing: -0.03em; }
        .cal-stat__lbl { font-size: 0.72rem; color: var(--color-text-secondary); font-weight: 500; }

        /* Toolbar */
        .cal-toolbar {
          display: flex; align-items: center; gap: 1.25rem; flex-wrap: wrap;
          padding: 0.875rem 1.25rem;
          background: var(--color-bg-card); border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
        }
        .cal-nav { display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0; }
        .cal-nav__btn {
          display: flex; align-items: center; justify-content: center;
          width: 32px; height: 32px; border-radius: 8px;
          background: none; border: 1px solid var(--color-border);
          color: var(--color-text-secondary); cursor: pointer; transition: all 0.2s;
        }
        .cal-nav__btn:hover { border-color: rgba(37,99,235,0.4); color: #2563EB; }
        .cal-nav__label { font-size: 0.975rem; font-weight: 700; color: var(--color-text-primary); min-width: 180px; text-align: center; letter-spacing: -0.01em; }
        .cal-nav__today {
          font-size: 0.75rem; font-weight: 600; padding: 5px 12px;
          border-radius: 100px; border: 1px solid var(--color-border);
          background: none; color: var(--color-text-secondary); cursor: pointer; transition: all 0.2s;
        }
        .cal-nav__today:hover { border-color: rgba(37,99,235,0.4); color: #2563EB; }

        .cal-filters { display: flex; gap: 0.5rem; flex-wrap: wrap; flex: 1; justify-content: center; }
        .cal-chip {
          display: flex; align-items: center; gap: 5px;
          font-size: 0.75rem; font-weight: 600; padding: 5px 12px;
          border-radius: 100px; border: 1px solid var(--color-border);
          background: none; color: var(--color-text-muted); cursor: pointer; transition: all 0.2s;
        }
        .cal-chip:hover { border-color: rgba(15, 23, 42, 0.2); color: var(--color-text-secondary); }
        .cal-chip__dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }

        .cal-actions { display: flex; align-items: center; gap: 0.75rem; flex-shrink: 0; }
        .cal-view-toggle { display: flex; border: 1px solid var(--color-border); border-radius: 10px; overflow: hidden; }
        .cal-vbtn {
          padding: 6px 14px; font-size: 0.78rem; font-weight: 600;
          background: none; border: none; color: var(--color-text-muted); cursor: pointer; transition: all 0.2s;
        }
        .cal-vbtn--on { background: rgba(37,99,235,0.1); color: #2563EB; }
        .cal-add-btn {
          display: flex; align-items: center; gap: 5px;
          font-size: 0.78rem; font-weight: 700; padding: 7px 14px;
          background: rgba(37,99,235,0.1); border: 1px solid rgba(37,99,235,0.3);
          border-radius: 10px; color: #2563EB; text-decoration: none; transition: all 0.2s;
        }
        .cal-add-btn:hover { background: rgba(37,99,235,0.18); }

        /* Grid wrapper */
        .cal-grid-wrap {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          overflow: hidden;
        }

        /* Header row */
        .cal-grid--header {
          display: grid; grid-template-columns: repeat(7, 1fr);
          border-bottom: 1px solid var(--color-border);
        }
        .cal-hdr {
          padding: 0.6rem 0; text-align: center;
          font-size: 0.7rem; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.08em; color: var(--color-text-muted);
        }
        .cal-hdr:not(:last-child) { border-right: 1px solid var(--color-border); }

        /* Month grid */
        .cal-grid {
          display: grid; grid-template-columns: repeat(7, 1fr);
        }

        /* Week grid */
        .cal-grid--week .cal-cell { min-height: 280px; }

        /* Loading */
        .cal-loading {
          display: flex; align-items: center; justify-content: center; gap: 0.75rem;
          padding: 4rem; color: var(--color-text-secondary); font-size: 0.875rem;
        }
        .cal-spinner {
          width: 20px; height: 20px; border-radius: 50%;
          border: 2px solid rgba(37,99,235,0.2); border-top-color: #2563EB;
          animation: cal-spin 0.8s linear infinite;
        }
        @keyframes cal-spin { to { transform: rotate(360deg); } }

        /* Cell */
        .cal-cell {
          min-height: 120px; padding: 0.5rem;
          border-right: 1px solid var(--color-border);
          border-bottom: 1px solid var(--color-border);
          overflow: hidden;
          transition: background 0.15s;
        }
        .cal-cell:nth-child(7n) { border-right: none; }
        .cal-cell:hover { background: rgba(15, 23, 42, 0.02); }
        .cal-cell--out { opacity: 0.35; }
        .cal-cell--today { background: rgba(37,99,235,0.04); }
        .cal-cell--today .cal-cell__day {
          background: #2563EB; color: #F8F9FA !important;
          width: 24px; height: 24px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-weight: 800;
        }
        .cal-cell__day {
          font-size: 0.8rem; font-weight: 600; color: var(--color-text-secondary);
          margin-bottom: 0.35rem; line-height: 1;
        }
        .cal-cell__events { display: flex; flex-direction: column; gap: 2px; }

        /* Event chip */
        .cal-ev {
          display: flex; align-items: center; gap: 4px;
          width: 100%; padding: 3px 5px; border-radius: 4px;
          border: none; cursor: pointer; text-align: left;
          transition: filter 0.15s;
          overflow: hidden;
        }
        .cal-ev:hover { filter: brightness(1.15); }
        .cal-ev__dot { width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; }
        .cal-ev__title {
          font-size: 0.7rem; font-weight: 600; color: var(--color-text-primary);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          max-width: 100%;
        }
        .cal-ev-more {
          font-size: 0.65rem; color: var(--color-text-muted);
          background: none; border: none; cursor: pointer; padding: 1px 5px;
          transition: color 0.15s; text-align: left;
        }
        .cal-ev-more:hover { color: #2563EB; }

        /* Event detail panel */
        .cal-panel {
          position: fixed; inset: 0; z-index: 1000;
          background: rgba(248,249,250,0.6); backdrop-filter: blur(6px);
          display: flex; align-items: center; justify-content: center; padding: 1rem;
        }
        .cal-panel__box {
          background: var(--color-bg-card); border: 1px solid var(--color-border);
          border-radius: var(--radius-lg); width: 100%; max-width: 420px;
          box-shadow: 0 24px 80px rgba(0,0,0,0.5);
          overflow: hidden;
        }
        .cal-panel__header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 1rem 1.25rem; border-bottom: 1px solid;
        }
        .cal-panel__type {
          display: flex; align-items: center; gap: 6px;
          font-size: 0.75rem; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.08em; padding: 4px 10px; border-radius: 100px;
        }
        .cal-panel__close {
          font-size: 1.25rem; line-height: 1; background: none; border: none;
          color: var(--color-text-muted); cursor: pointer; padding: 4px;
          border-radius: 4px; transition: color 0.2s;
        }
        .cal-panel__close:hover { color: var(--color-text-primary); }
        .cal-panel__body { padding: 1.25rem; display: flex; flex-direction: column; gap: 0.75rem; }
        .cal-panel__title { font-size: 1.05rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.4; margin: 0 0 0.5rem; }
        .cal-panel__row { display: flex; align-items: center; gap: 0.75rem; }
        .cal-panel__lbl { font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-text-muted); min-width: 48px; }
        .cal-panel__val { font-size: 0.875rem; color: var(--color-text-secondary); }
        .cal-panel__badge { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; padding: 3px 8px; border-radius: 100px; }
        .cal-panel__footer { padding: 1rem 1.25rem; border-top: 1px solid var(--color-border); }
        .cal-panel__btn {
          display: inline-flex; align-items: center;
          font-size: 0.825rem; font-weight: 700;
          padding: 0.55rem 1.25rem; border-radius: 10px; border: 1px solid;
          text-decoration: none; transition: filter 0.2s;
        }
        .cal-panel__btn:hover { filter: brightness(1.2); }

        /* Legend */
        .cal-legend {
          display: flex; align-items: center; gap: 1.25rem; flex-wrap: wrap;
          padding: 0.75rem 1rem;
          background: var(--color-bg-card); border: 1px solid var(--color-border);
          border-radius: var(--radius-lg); font-size: 0.75rem; color: var(--color-text-secondary);
        }
        .cal-legend__item { display: flex; align-items: center; gap: 6px; }
        .cal-legend__dot { width: 8px; height: 8px; border-radius: 50%; }
        .cal-legend__dot--today { background: #2563EB; }
        .cal-legend__sep { width: 1px; height: 14px; background: var(--color-border); margin: 0 0.25rem; }
        .cal-legend__hint { color: var(--color-text-muted); font-size: 0.7rem; font-style: italic; margin-left: auto; }

        /* Responsive */
        @media (max-width: 900px) {
          .cal-stats { grid-template-columns: repeat(3, 1fr); }
          .cal-stat:nth-child(n+4) { display: none; }
          .cal-toolbar { gap: 0.75rem; }
          .cal-filters { order: 3; flex-basis: 100%; justify-content: flex-start; }
          .cal-legend__hint { display: none; }
        }
        @media (max-width: 768px) {
          .cal-stats { grid-template-columns: repeat(2, 1fr); }
          .cal-stat:nth-child(n+3) { display: none; }
          .cal-cell { min-height: 80px; padding: 0.35rem; }
          .cal-cell__day { font-size: 0.72rem; }
          .cal-ev { padding: 2px 4px; }
          .cal-ev__title { font-size: 0.63rem; }
          .cal-grid--week .cal-cell { min-height: 160px; }
          .cal-nav__label { min-width: 140px; font-size: 0.875rem; }
          .cal-actions { flex-wrap: wrap; }
        }
        @media (max-width: 540px) {
          .cal-stats { grid-template-columns: 1fr 1fr; }
          .cal-stat:nth-child(n+3) { display: none; }
          .cal-cell { min-height: 56px; padding: 0.25rem; }
          .cal-ev__dot { display: none; }
          .cal-ev-more { font-size: 0.6rem; }
          .cal-hdr { font-size: 0.6rem; padding: 0.4rem 0; }
        }
      `})]})}])}]);