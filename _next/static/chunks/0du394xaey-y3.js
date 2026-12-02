(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,33511,e=>{"use strict";var a=e.i(47167),r=e.i(43476),t=e.i(71645),s=e.i(83642);let l=a.default.env.NEXT_PUBLIC_BACKEND_URL||"http://localhost:8000",o={todo:{label:"To Do",color:"#475569",bg:"rgba(139,139,174,.15)",next:"in_progress",prev:null},in_progress:{label:"In Progress",color:"#4338CA",bg:"rgba(67,56,202,.15)",next:"review",prev:"todo"},review:{label:"Review",color:"#FFB800",bg:"rgba(255,184,0,.15)",next:"done",prev:"in_progress"},done:{label:"Done",color:"#2563EB",bg:"rgba(37,99,235,.15)",next:null,prev:"review"}},i={urgent:{label:"Urgent",color:"#7C3AED",bg:"rgba(124,58,237,.15)"},high:{label:"High",color:"#4338CA",bg:"rgba(67,56,202,.15)"},normal:{label:"Normal",color:"#FFB800",bg:"rgba(255,184,0,.15)"},low:{label:"Low",color:"#475569",bg:"rgba(139,139,174,.15)"}},n=["todo","in_progress","review","done"],d=e=>new Date(e).toLocaleDateString("en-IN",{day:"numeric",month:"short"}),c=(e,a)=>!!e&&"done"!==a&&new Date(e)<new Date(new Date().toDateString()),m=e=>!!e&&new Date(e).toDateString()===new Date().toDateString(),p=()=>({title:"",description:"",status:"todo",priority:"normal",leadId:"",clientName:"",dueDate:"",assignee:""});function x({task:e,active:a,onClick:t,onMove:s}){let l=o[e.status],n=c(e.due_date,e.status),p=m(e.due_date),u=i[e.priority];return(0,r.jsxs)("div",{className:`task-card ${a?"active":""}`,onClick:t,children:[(0,r.jsxs)("div",{className:"task-card__top",children:[(0,r.jsx)("span",{className:"task-priority-dot",style:{background:u.color},title:u.label}),(0,r.jsx)("span",{className:"task-card__title",children:e.title})]}),e.client_name&&(0,r.jsxs)("div",{className:"task-card__meta task-card__client",children:["👤 ",e.client_name]}),e.due_date&&(0,r.jsxs)("div",{className:`task-card__meta task-card__due ${n?"overdue":p?"today":""}`,children:[n?"⚠":"📅"," ",n?"Overdue · ":p?"Today · ":"",d(e.due_date)]}),e.assignee&&(0,r.jsxs)("div",{className:"task-card__meta task-card__assignee",children:["→ ",e.assignee]}),(0,r.jsxs)("div",{className:"task-card__arrows",onClick:e=>e.stopPropagation(),children:[l.prev&&(0,r.jsx)("button",{className:"task-arrow task-arrow--prev",title:`Move to ${o[l.prev].label}`,onClick:()=>s(e.id,l.prev),children:"←"}),l.next&&(0,r.jsx)("button",{className:"task-arrow task-arrow--next",title:`Move to ${o[l.next].label}`,onClick:()=>s(e.id,l.next),children:"→"})]})]})}function u({task:e,onClose:a,onStatusChange:s,onDelete:l,onUpdate:m}){let[p,x]=(0,t.useState)(!1),[g,b]=(0,t.useState)({title:e.title,description:e.description||"",assignee:e.assignee||"",dueDate:e.due_date||"",priority:e.priority}),[h,k]=(0,t.useState)(!1),v=o[e.status],f=i[e.priority],y=c(e.due_date,e.status);return(0,r.jsxs)("div",{className:"task-panel",children:[(0,r.jsxs)("div",{className:"task-panel__head",children:[(0,r.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:".625rem",minWidth:0,flex:1},children:[(0,r.jsx)("span",{className:"task-priority-dot",style:{background:f.color,flexShrink:0}}),(0,r.jsx)("span",{className:"task-panel__title",children:e.title})]}),(0,r.jsxs)("div",{style:{display:"flex",gap:".4rem",flexShrink:0},children:[(0,r.jsx)("button",{className:"panel-icon-btn",title:"Edit",onClick:()=>x(e=>!e),children:"✏"}),(0,r.jsx)("button",{className:"panel-icon-btn",title:"Close",onClick:a,children:"✕"})]})]}),(0,r.jsxs)("div",{className:"task-panel__body",children:[(0,r.jsxs)("div",{className:"task-panel__badges",children:[(0,r.jsx)("span",{className:"status-pill",style:{color:v.color,background:v.bg},children:v.label}),(0,r.jsx)("span",{className:"status-pill",style:{color:f.color,background:f.bg},children:f.label}),y&&(0,r.jsx)("span",{className:"status-pill",style:{color:"#7C3AED",background:"rgba(124,58,237,.12)"},children:"Overdue"})]}),p?(0,r.jsxs)("div",{className:"task-edit-form",children:[(0,r.jsxs)("div",{className:"task-form-field",children:[(0,r.jsx)("label",{children:"Title"}),(0,r.jsx)("input",{className:"task-input",value:g.title,onChange:e=>b(a=>({...a,title:e.target.value}))})]}),(0,r.jsxs)("div",{className:"task-form-field",children:[(0,r.jsx)("label",{children:"Description"}),(0,r.jsx)("textarea",{className:"task-textarea",rows:3,value:g.description,onChange:e=>b(a=>({...a,description:e.target.value}))})]}),(0,r.jsxs)("div",{className:"task-form-row--2",children:[(0,r.jsxs)("div",{className:"task-form-field",children:[(0,r.jsx)("label",{children:"Priority"}),(0,r.jsx)("select",{className:"task-select",value:g.priority,onChange:e=>b(a=>({...a,priority:e.target.value})),children:Object.keys(i).map(e=>(0,r.jsx)("option",{value:e,children:i[e].label},e))})]}),(0,r.jsxs)("div",{className:"task-form-field",children:[(0,r.jsx)("label",{children:"Due Date"}),(0,r.jsx)("input",{type:"date",className:"task-input",value:g.dueDate,onChange:e=>b(a=>({...a,dueDate:e.target.value}))})]}),(0,r.jsxs)("div",{className:"task-form-field",style:{gridColumn:"1 / -1"},children:[(0,r.jsx)("label",{children:"Assignee"}),(0,r.jsx)("input",{className:"task-input",placeholder:"Name or @handle",value:g.assignee,onChange:e=>b(a=>({...a,assignee:e.target.value}))})]})]}),(0,r.jsxs)("div",{style:{display:"flex",gap:".5rem",justifyContent:"flex-end"},children:[(0,r.jsx)("button",{className:"task-btn task-btn--ghost",onClick:()=>x(!1),children:"Cancel"}),(0,r.jsx)("button",{className:"btn btn-primary",style:{fontSize:".8rem",padding:".45rem .875rem"},onClick:()=>{m(e.id,{title:g.title,description:g.description||null,assignee:g.assignee||null,due_date:g.dueDate||null,priority:g.priority}),x(!1)},children:"Save"})]})]}):(0,r.jsxs)(r.Fragment,{children:[(0,r.jsxs)("div",{className:"task-panel__meta",children:[e.due_date&&(0,r.jsxs)("div",{className:"task-meta-row",children:[(0,r.jsx)("span",{className:"task-meta-label",children:"Due"}),(0,r.jsx)("span",{style:{color:y?"#7C3AED":"var(--color-text-primary)"},children:d(e.due_date)})]}),e.client_name&&(0,r.jsxs)("div",{className:"task-meta-row",children:[(0,r.jsx)("span",{className:"task-meta-label",children:"Client"}),(0,r.jsx)("span",{children:e.client_name})]}),e.assignee&&(0,r.jsxs)("div",{className:"task-meta-row",children:[(0,r.jsx)("span",{className:"task-meta-label",children:"Assignee"}),(0,r.jsx)("span",{children:e.assignee})]}),(0,r.jsxs)("div",{className:"task-meta-row",children:[(0,r.jsx)("span",{className:"task-meta-label",children:"Created"}),(0,r.jsx)("span",{children:d(e.created_at)})]})]}),e.description&&(0,r.jsxs)("div",{className:"task-panel__desc-box",children:[(0,r.jsx)("div",{className:"task-panel__desc-label",children:"Notes"}),(0,r.jsx)("p",{className:"task-panel__desc-text",children:e.description})]})]}),!p&&(0,r.jsxs)("div",{children:[(0,r.jsx)("div",{className:"task-section-label",children:"Move to"}),(0,r.jsx)("div",{className:"task-move-btns",children:n.filter(a=>a!==e.status).map(a=>{let t=o[a];return(0,r.jsx)("button",{className:"task-move-btn",style:{color:t.color,borderColor:`${t.color}40`},onClick:()=>s(e.id,a),children:t.label},a)})})]}),!p&&(0,r.jsx)("div",{className:"task-panel__danger",children:h?(0,r.jsxs)("div",{style:{display:"flex",gap:".5rem",alignItems:"center",flexWrap:"wrap"},children:[(0,r.jsx)("span",{style:{fontSize:".78rem",color:"#7C3AED"},children:"Delete this task?"}),(0,r.jsx)("button",{className:"prop-del-yes",onClick:()=>{k(!1),l(e.id)},children:"Yes, delete"}),(0,r.jsx)("button",{className:"prop-del-no",onClick:()=>k(!1),children:"Cancel"})]}):(0,r.jsx)("button",{className:"task-delete-btn",onClick:()=>k(!0),children:"🗑 Delete Task"})})]})]})}e.s(["default",0,function(){let{token:e}=(0,s.useAuth)(),[a,g]=(0,t.useState)([]),[b,h]=(0,t.useState)([]),[k,v]=(0,t.useState)(!0),[f,y]=(0,t.useState)("board"),[j,_]=(0,t.useState)(null),[w,N]=(0,t.useState)(!1),[C,D]=(0,t.useState)(p()),[z,S]=(0,t.useState)(!1),[T,A]=(0,t.useState)("all"),[B,E]=(0,t.useState)(""),[$,F]=(0,t.useState)(null),I=(e,a=!0)=>{F({msg:e,ok:a}),setTimeout(()=>F(null),3200)},P=(0,t.useCallback)(async()=>{if(!e)return;v(!0);let a={Authorization:`Bearer ${e}`},[r,t]=await Promise.allSettled([fetch(`${l}/api/dashboard/tasks`,{headers:a}).then(e=>e.json()),fetch(`${l}/api/dashboard/leads?limit=100`,{headers:a}).then(e=>e.json())]);if("fulfilled"===r.status){let e=r.value;g(Array.isArray(e?.data)?e.data:Array.isArray(e)?e:[])}if("fulfilled"===t.status){let e=t.value;h(Array.isArray(e?.data)?e.data:Array.isArray(e)?e:[])}v(!1)},[e]);(0,t.useEffect)(()=>{P()},[P]);let O=(0,t.useMemo)(()=>{let e=a.length,r=a.filter(e=>"todo"===e.status).length,t=a.filter(e=>"in_progress"===e.status).length,s=a.filter(e=>c(e.due_date,e.status)).length;return{total:e,todo:r,inProgress:t,overdue:s,dueToday:a.filter(e=>m(e.due_date)&&"done"!==e.status).length,doneWeek:a.filter(e=>"done"===e.status&&Date.now()-new Date(e.created_at).getTime()<6048e5).length}},[a]),L=(0,t.useMemo)(()=>a.filter(e=>("all"===T||e.priority===T)&&(!B||!!e.title.toLowerCase().includes(B.toLowerCase())||!!(e.client_name||"").toLowerCase().includes(B.toLowerCase()))),[a,T,B]),W=(0,t.useCallback)(async(a,r)=>{g(e=>e.map(e=>e.id===a?{...e,...r}:e)),_(e=>e?.id===a?{...e,...r}:e);try{if(!(await fetch(`${l}/api/dashboard/tasks/${a}`,{method:"PUT",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify(r)})).ok){I("Couldn't save that change - reloading",!1),P();return}}catch{}},[e]),M=(e,a)=>{W(e,{status:a}),I(`Moved to ${o[a].label}`)},U=async a=>{g(e=>e.filter(e=>e.id!==a)),j?.id===a&&_(null),I("Task deleted",!1);try{if(!(await fetch(`${l}/api/dashboard/tasks/${a}`,{method:"DELETE",headers:{Authorization:`Bearer ${e}`}})).ok){I("Couldn't delete that task - reloading",!1),P();return}}catch{}},R=async()=>{if(!C.title.trim())return void I("Title is required",!1);S(!0);let a=b.find(e=>e.id===Number(C.leadId)),r={title:C.title,description:C.description||null,status:C.status,priority:C.priority,due_date:C.dueDate||null,assignee:C.assignee||null,lead_id:C.leadId?Number(C.leadId):null,client_name:a?.name||C.clientName||null};try{let a=await fetch(`${l}/api/dashboard/tasks`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify(r)});if(!a.ok)return void I("Couldn't create that task",!1);let t=await a.json(),s=t.data??t??{...r,id:Date.now(),created_at:new Date().toISOString()};g(e=>[s,...e])}catch{let e={...r,id:Date.now(),created_at:new Date().toISOString()};g(a=>[e,...a])}D(p()),N(!1),I("Task created"),S(!1)};return(0,r.jsxs)("div",{className:"tasks-page",children:[$&&(0,r.jsxs)("div",{className:`tasks-toast ${$.ok?"tasks-toast--ok":"tasks-toast--err"}`,children:[$.ok?"✓":"✗"," ",$.msg]}),(0,r.jsxs)("div",{className:"tasks-header",children:[(0,r.jsxs)("div",{children:[(0,r.jsx)("h1",{className:"tasks-title",children:"Tasks & Projects"}),(0,r.jsx)("p",{className:"tasks-sub",children:"Track work across client projects, campaigns, and deliverables"})]}),(0,r.jsxs)("div",{style:{display:"flex",gap:".75rem",alignItems:"center",flexWrap:"wrap"},children:[(0,r.jsxs)("div",{className:"view-toggle",children:[(0,r.jsxs)("button",{className:`view-btn ${"board"===f?"active":""}`,onClick:()=>y("board"),children:[(0,r.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,r.jsx)("rect",{x:"3",y:"3",width:"5",height:"18",rx:"1"}),(0,r.jsx)("rect",{x:"10",y:"3",width:"5",height:"18",rx:"1"}),(0,r.jsx)("rect",{x:"17",y:"3",width:"4",height:"18",rx:"1"})]}),"Board"]}),(0,r.jsxs)("button",{className:`view-btn ${"list"===f?"active":""}`,onClick:()=>y("list"),children:[(0,r.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,r.jsx)("line",{x1:"8",y1:"6",x2:"21",y2:"6"}),(0,r.jsx)("line",{x1:"8",y1:"12",x2:"21",y2:"12"}),(0,r.jsx)("line",{x1:"8",y1:"18",x2:"21",y2:"18"}),(0,r.jsx)("line",{x1:"3",y1:"6",x2:"3.01",y2:"6"}),(0,r.jsx)("line",{x1:"3",y1:"12",x2:"3.01",y2:"12"}),(0,r.jsx)("line",{x1:"3",y1:"18",x2:"3.01",y2:"18"})]}),"List"]})]}),(0,r.jsx)("button",{className:"btn btn-primary tasks-new-btn",onClick:()=>{D(p()),N(!0)},children:"+ New Task"})]})]}),(0,r.jsx)("div",{className:"tasks-stats",children:[{label:"Total Tasks",value:O.total,color:"#0F172A"},{label:"To Do",value:O.todo,color:"#475569"},{label:"In Progress",value:O.inProgress,color:"#4338CA"},{label:"Due Today",value:O.dueToday,color:"#FFB800"},{label:"Overdue",value:O.overdue,color:"#7C3AED"},{label:"Done This Week",value:O.doneWeek,color:"#2563EB"}].map(e=>(0,r.jsxs)("div",{className:"tasks-stat-card",children:[(0,r.jsx)("div",{className:"tasks-stat-value",style:{color:e.color},children:e.value}),(0,r.jsx)("div",{className:"tasks-stat-label",children:e.label})]},e.label))}),(0,r.jsxs)("div",{className:"tasks-toolbar",children:[(0,r.jsxs)("div",{className:"tasks-search-wrap",children:[(0,r.jsxs)("svg",{className:"tasks-search-icon",width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,r.jsx)("circle",{cx:"11",cy:"11",r:"8"}),(0,r.jsx)("line",{x1:"21",y1:"21",x2:"16.65",y2:"16.65"})]}),(0,r.jsx)("input",{className:"tasks-search",placeholder:"Search tasks or clients…",value:B,onChange:e=>E(e.target.value)})]}),(0,r.jsx)("div",{className:"tasks-priority-filter",children:["all","urgent","high","normal","low"].map(e=>(0,r.jsx)("button",{className:`priority-chip ${T===e?"active":""}`,style:T===e&&"all"!==e?{color:i[e]?.color,borderColor:i[e]?.color+"60",background:i[e]?.bg}:{},onClick:()=>A(e),children:"all"===e?"All":i[e].label},e))})]}),k?(0,r.jsx)("div",{style:{display:"flex",justifyContent:"center",padding:"4rem"},children:(0,r.jsx)("div",{className:"spinner"})}):(0,r.jsxs)("div",{className:`tasks-main ${j?"has-panel":""}`,children:["board"===f&&(0,r.jsx)("div",{className:"board",children:n.map(e=>{let a=o[e],t=L.filter(a=>a.status===e);return(0,r.jsxs)("div",{className:"board-col",children:[(0,r.jsxs)("div",{className:"board-col__head",style:{borderColor:a.color},children:[(0,r.jsx)("span",{className:"board-col__label",style:{color:a.color},children:a.label}),(0,r.jsx)("span",{className:"board-col__count",children:t.length})]}),(0,r.jsx)("div",{className:"board-col__cards",children:0===t.length?(0,r.jsx)("div",{className:"board-col__empty",children:"No tasks here"}):t.map(e=>(0,r.jsx)(x,{task:e,active:j?.id===e.id,onClick:()=>_(a=>a?.id===e.id?null:e),onMove:M},e.id))}),(0,r.jsx)("button",{className:"board-col__add",onClick:()=>{D({...p(),status:e}),N(!0)},children:"+ Add task"})]},e)})}),"list"===f&&(0,r.jsx)("div",{className:"tasks-list",children:0===L.length?(0,r.jsxs)("div",{className:"tasks-empty",children:[(0,r.jsx)("div",{style:{fontSize:"2.5rem",marginBottom:"1rem"},children:"✅"}),(0,r.jsx)("div",{style:{fontWeight:700,color:"var(--color-text-primary)",marginBottom:".5rem"},children:"No tasks found"}),(0,r.jsx)("div",{style:{color:"var(--color-text-muted)",fontSize:".875rem"},children:B||"all"!==T?"Try clearing your filters.":"Create your first task to get started."})]}):(0,r.jsxs)(r.Fragment,{children:[(0,r.jsxs)("div",{className:"tasks-list__head",children:[(0,r.jsx)("span",{children:"Priority"}),(0,r.jsx)("span",{children:"Title"}),(0,r.jsx)("span",{children:"Client"}),(0,r.jsx)("span",{children:"Status"}),(0,r.jsx)("span",{children:"Due"}),(0,r.jsx)("span",{children:"Assignee"})]}),L.map(e=>{let a=i[e.priority],t=o[e.status],s=c(e.due_date,e.status);return(0,r.jsxs)("div",{className:`tasks-list__row ${j?.id===e.id?"active":""}`,onClick:()=>_(a=>a?.id===e.id?null:e),children:[(0,r.jsx)("div",{children:(0,r.jsx)("span",{className:"status-pill",style:{color:a.color,background:a.bg,fontSize:".68rem"},children:a.label})}),(0,r.jsx)("div",{className:"tasks-list__title",children:e.title}),(0,r.jsx)("div",{className:"tasks-list__muted",children:e.client_name||"—"}),(0,r.jsx)("div",{children:(0,r.jsx)("span",{className:"status-pill",style:{color:t.color,background:t.bg,fontSize:".68rem"},children:t.label})}),(0,r.jsx)("div",{className:`tasks-list__due ${s?"overdue":""}`,children:e.due_date?d(e.due_date):"—"}),(0,r.jsx)("div",{className:"tasks-list__muted",children:e.assignee||"—"})]},e.id)})]})}),j&&(0,r.jsx)(u,{task:j,onClose:()=>_(null),onStatusChange:M,onDelete:U,onUpdate:(e,a)=>{W(e,a),I("Task updated")}})]}),w&&(0,r.jsx)("div",{className:"task-modal-backdrop",onClick:e=>{e.target===e.currentTarget&&N(!1)},children:(0,r.jsxs)("div",{className:"task-modal",children:[(0,r.jsxs)("div",{className:"task-modal__head",children:[(0,r.jsx)("h2",{className:"task-modal__title",children:"New Task"}),(0,r.jsx)("button",{className:"panel-icon-btn",onClick:()=>N(!1),children:"✕"})]}),(0,r.jsxs)("div",{className:"task-modal__body",children:[(0,r.jsxs)("div",{className:"task-form-field",children:[(0,r.jsx)("label",{children:"Title *"}),(0,r.jsx)("input",{className:"task-input",placeholder:"e.g. Write SEO blog post for Rahul's campaign",value:C.title,onChange:e=>D(a=>({...a,title:e.target.value})),autoFocus:!0})]}),(0,r.jsxs)("div",{className:"task-form-field",children:[(0,r.jsx)("label",{children:"Description"}),(0,r.jsx)("textarea",{className:"task-textarea",rows:3,placeholder:"Optional details, links, or instructions…",value:C.description,onChange:e=>D(a=>({...a,description:e.target.value}))})]}),(0,r.jsxs)("div",{className:"task-form-row--3",children:[(0,r.jsxs)("div",{className:"task-form-field",children:[(0,r.jsx)("label",{children:"Status"}),(0,r.jsx)("select",{className:"task-select",value:C.status,onChange:e=>D(a=>({...a,status:e.target.value})),children:n.map(e=>(0,r.jsx)("option",{value:e,children:o[e].label},e))})]}),(0,r.jsxs)("div",{className:"task-form-field",children:[(0,r.jsx)("label",{children:"Priority"}),(0,r.jsx)("select",{className:"task-select",value:C.priority,onChange:e=>D(a=>({...a,priority:e.target.value})),children:Object.keys(i).map(e=>(0,r.jsx)("option",{value:e,children:i[e].label},e))})]}),(0,r.jsxs)("div",{className:"task-form-field",children:[(0,r.jsx)("label",{children:"Due Date"}),(0,r.jsx)("input",{type:"date",className:"task-input",value:C.dueDate,onChange:e=>D(a=>({...a,dueDate:e.target.value}))})]})]}),(0,r.jsxs)("div",{className:"task-form-row--2",children:[(0,r.jsxs)("div",{className:"task-form-field",children:[(0,r.jsx)("label",{children:"Link to Lead / Client"}),(0,r.jsxs)("select",{className:"task-select",value:C.leadId,onChange:e=>{var a;let r;return a=e.target.value,r=b.find(e=>e.id===Number(a)),void D(e=>({...e,leadId:a,clientName:r?.name||""}))},children:[(0,r.jsx)("option",{value:"",children:"— Select lead (optional) —"}),b.map(e=>(0,r.jsxs)("option",{value:e.id,children:[e.name,e.email?` \xb7 ${e.email}`:""]},e.id))]})]}),(0,r.jsxs)("div",{className:"task-form-field",children:[(0,r.jsx)("label",{children:"Assignee"}),(0,r.jsx)("input",{className:"task-input",placeholder:"Name or @handle",value:C.assignee,onChange:e=>D(a=>({...a,assignee:e.target.value}))})]})]})]}),(0,r.jsxs)("div",{className:"task-modal__footer",children:[(0,r.jsx)("button",{className:"task-btn task-btn--ghost",onClick:()=>N(!1),children:"Cancel"}),(0,r.jsx)("button",{className:"btn btn-primary",onClick:R,disabled:z,children:z?"Creating…":"Create Task"})]})]})}),(0,r.jsx)("style",{children:`
        /* Page */
        .tasks-page { max-width: 1400px; margin: 0 auto; position: relative; }

        /* Toast */
        .tasks-toast {
          position: fixed; top: 80px; right: 24px; z-index: 9999;
          padding: .75rem 1.25rem; border-radius: 10px; font-size: .875rem; font-weight: 600;
          display: flex; align-items: center; gap: .5rem;
          animation: toastIn .2s ease; box-shadow: 0 8px 24px rgba(0,0,0,.4);
        }
        .tasks-toast--ok  { background: rgba(37,99,235,.12); border: 1px solid rgba(37,99,235,.3); color: #2563EB; }
        .tasks-toast--err { background: rgba(124,58,237,.12); border: 1px solid rgba(124,58,237,.3); color: #7C3AED; }
        @keyframes toastIn { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }

        /* Header */
        .tasks-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; margin-bottom: 1.75rem; flex-wrap: wrap; }
        .tasks-title { font-size: 1.65rem; font-weight: 800; color: var(--color-text-primary); margin: 0 0 .25rem; }
        .tasks-sub { color: var(--color-text-muted); font-size: .875rem; margin: 0; }
        .tasks-new-btn { white-space: nowrap; }

        /* View toggle */
        .view-toggle { display: flex; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 8px; overflow: hidden; }
        .view-btn { display: flex; align-items: center; gap: .4rem; background: transparent; border: none; padding: .4rem .875rem; font-size: .8rem; font-weight: 500; color: var(--color-text-muted); cursor: pointer; transition: all .15s; }
        .view-btn.active { background: rgba(37,99,235,.1); color: #2563EB; }
        .view-btn:hover:not(.active) { color: var(--color-text-primary); }

        /* Stats */
        .tasks-stats { display: grid; grid-template-columns: repeat(6,1fr); gap: 1rem; margin-bottom: 1.25rem; }
        .tasks-stat-card { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; padding: 1rem; text-align: center; }
        .tasks-stat-value { font-size: 1.5rem; font-weight: 800; margin-bottom: .2rem; line-height: 1; }
        .tasks-stat-label { font-size: .65rem; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: .06em; }

        /* Toolbar */
        .tasks-toolbar { display: flex; gap: .75rem; margin-bottom: 1.25rem; flex-wrap: wrap; align-items: center; }
        .tasks-search-wrap { position: relative; flex: 1; min-width: 180px; max-width: 280px; }
        .tasks-search-icon { position: absolute; left: .75rem; top: 50%; transform: translateY(-50%); color: var(--color-text-muted); pointer-events: none; }
        .tasks-search { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 8px; padding: .5rem .875rem .5rem 2.25rem; color: var(--color-text-primary); font-size: .85rem; outline: none; width: 100%; box-sizing: border-box; transition: border .2s; }
        .tasks-search:focus { border-color: rgba(37,99,235,.4); }
        .tasks-priority-filter { display: flex; gap: .35rem; flex-wrap: wrap; }
        .priority-chip { background: transparent; border: 1px solid var(--color-border); border-radius: 100px; padding: .3rem .75rem; font-size: .75rem; font-weight: 500; color: var(--color-text-muted); cursor: pointer; transition: all .15s; }
        .priority-chip:hover { color: var(--color-text-primary); border-color: rgba(15, 23, 42, .2); }
        .priority-chip.active { border-color: rgba(37,99,235,.4); color: #2563EB; background: rgba(37,99,235,.08); }

        /* Main layout */
        .tasks-main { display: grid; grid-template-columns: 1fr; gap: 1.5rem; }
        .tasks-main.has-panel { grid-template-columns: 1fr 360px; }

        /* ─ Board ─ */
        .board { display: grid; grid-template-columns: repeat(4,1fr); gap: 1rem; min-height: 400px; }
        .board-col { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 14px; display: flex; flex-direction: column; overflow: hidden; }
        .board-col__head { display: flex; align-items: center; justify-content: space-between; padding: .875rem 1rem; border-bottom: 2px solid; }
        .board-col__label { font-size: .75rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; }
        .board-col__count { font-size: .7rem; font-weight: 700; color: var(--color-text-muted); background: rgba(15, 23, 42, .06); border-radius: 100px; padding: 1px 8px; }
        .board-col__cards { flex: 1; padding: .75rem; display: flex; flex-direction: column; gap: .5rem; overflow-y: auto; }
        .board-col__empty { text-align: center; color: var(--color-text-muted); font-size: .8rem; padding: 2rem .5rem; }
        .board-col__add { margin: .5rem; background: transparent; border: 1px dashed var(--color-border); border-radius: 8px; padding: .5rem; color: var(--color-text-muted); font-size: .78rem; cursor: pointer; transition: all .15s; }
        .board-col__add:hover { border-color: rgba(37,99,235,.4); color: #2563EB; }

        /* Task card */
        .task-card { background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 10px; padding: .875rem; cursor: pointer; transition: all .15s; display: flex; flex-direction: column; gap: .4rem; position: relative; }
        .task-card:hover { border-color: rgba(67,56,202,.35); box-shadow: 0 4px 16px rgba(0,0,0,.2); }
        .task-card.active { border-color: #2563EB; background: rgba(37,99,235,.04); }
        .task-card__top { display: flex; align-items: flex-start; gap: .5rem; }
        .task-priority-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; margin-top: 4px; }
        .task-card__title { font-size: .83rem; font-weight: 600; color: var(--color-text-primary); line-height: 1.4; }
        .task-card__meta { font-size: .72rem; color: var(--color-text-muted); padding-left: 1.25rem; }
        .task-card__due.overdue { color: #7C3AED; }
        .task-card__due.today   { color: #FFB800; }
        .task-card__arrows { display: flex; gap: .35rem; justify-content: flex-end; margin-top: .25rem; }
        .task-arrow { background: rgba(15, 23, 42, .05); border: 1px solid var(--color-border); border-radius: 6px; padding: 2px 8px; color: var(--color-text-muted); font-size: .75rem; cursor: pointer; transition: all .15s; line-height: 1.4; }
        .task-arrow:hover { background: rgba(15, 23, 42, .1); color: var(--color-text-primary); }
        .task-arrow--next:hover { border-color: rgba(37,99,235,.4); color: #2563EB; }
        .task-arrow--prev:hover { border-color: rgba(67,56,202,.4); color: #9B6FFF; }

        /* ─ List view ─ */
        .tasks-list { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 14px; overflow: hidden; }
        .tasks-list__head {
          display: grid; grid-template-columns: 100px 2fr 1fr 110px 90px 1fr;
          gap: .5rem; padding: .75rem 1.25rem;
          font-size: .68rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em;
          color: var(--color-text-muted); border-bottom: 1px solid var(--color-border);
        }
        .tasks-list__row {
          display: grid; grid-template-columns: 100px 2fr 1fr 110px 90px 1fr;
          gap: .5rem; padding: .875rem 1.25rem; align-items: center;
          border-bottom: 1px solid var(--color-border); cursor: pointer; transition: background .15s;
        }
        .tasks-list__row:last-child { border-bottom: none; }
        .tasks-list__row:hover { background: rgba(15, 23, 42, .03); }
        .tasks-list__row.active { background: rgba(37,99,235,.05); border-left: 3px solid #2563EB; padding-left: calc(1.25rem - 3px); }
        .tasks-list__title { font-size: .875rem; font-weight: 600; color: var(--color-text-primary); }
        .tasks-list__muted { font-size: .8rem; color: var(--color-text-muted); }
        .tasks-list__due { font-size: .8rem; color: var(--color-text-secondary); }
        .tasks-list__due.overdue { color: #7C3AED; font-weight: 600; }
        .tasks-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 1rem; text-align: center; }

        .status-pill { display: inline-flex; align-items: center; padding: 3px 10px; border-radius: 100px; font-size: .72rem; font-weight: 700; white-space: nowrap; }

        /* ─ Detail panel ─ */
        .task-panel { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 14px; display: flex; flex-direction: column; overflow: hidden; position: sticky; top: 80px; height: fit-content; max-height: calc(100vh - 120px); }
        .task-panel__head { display: flex; align-items: flex-start; justify-content: space-between; gap: .5rem; padding: 1.25rem; border-bottom: 1px solid var(--color-border); flex-shrink: 0; }
        .task-panel__title { font-size: .95rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.4; }
        .panel-icon-btn { background: transparent; border: none; color: var(--color-text-muted); cursor: pointer; font-size: .9rem; padding: .25rem .4rem; border-radius: 6px; display: flex; align-items: center; }
        .panel-icon-btn:hover { color: var(--color-text-primary); background: rgba(15, 23, 42, .06); }
        .task-panel__body { overflow-y: auto; padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem; flex: 1; }
        .task-panel__badges { display: flex; gap: .4rem; flex-wrap: wrap; }

        .task-panel__meta { display: flex; flex-direction: column; gap: .5rem; }
        .task-meta-row { display: flex; align-items: center; gap: .75rem; font-size: .82rem; color: var(--color-text-primary); }
        .task-meta-label { font-size: .65rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--color-text-muted); min-width: 64px; }

        .task-panel__desc-box { background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 8px; padding: .875rem; }
        .task-panel__desc-label { font-size: .65rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--color-text-muted); margin-bottom: .5rem; }
        .task-panel__desc-text  { font-size: .83rem; color: var(--color-text-secondary); line-height: 1.6; margin: 0; }

        .task-section-label { font-size: .65rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--color-text-muted); margin-bottom: .6rem; }
        .task-move-btns { display: flex; gap: .5rem; flex-wrap: wrap; }
        .task-move-btn { font-size: .75rem; font-weight: 600; padding: .4rem .75rem; border-radius: 8px; border: 1px solid; cursor: pointer; background: transparent; transition: all .15s; }
        .task-move-btn:hover { opacity: .8; filter: brightness(1.2); }

        .task-panel__danger { padding-top: .5rem; border-top: 1px solid var(--color-border); }
        .task-delete-btn { font-size: .78rem; font-weight: 600; padding: .4rem .875rem; border-radius: 8px; background: transparent; color: var(--color-text-muted); border: 1px solid var(--color-border); cursor: pointer; transition: all .15s; }
        .task-delete-btn:hover { color: #7C3AED; border-color: rgba(124,58,237,.3); }
        .prop-del-yes { font-size: .75rem; font-weight: 700; padding: .35rem .75rem; border-radius: 8px; background: rgba(124,58,237,.12); color: #7C3AED; border: 1px solid rgba(124,58,237,.3); cursor: pointer; transition: all .15s; }
        .prop-del-yes:hover { background: rgba(124,58,237,.2); }
        .prop-del-no  { font-size: .75rem; padding: .35rem .75rem; border-radius: 8px; background: transparent; color: var(--color-text-muted); border: 1px solid var(--color-border); cursor: pointer; transition: all .15s; }
        .prop-del-no:hover { color: var(--color-text-primary); }

        /* Edit form inside panel */
        .task-edit-form { display: flex; flex-direction: column; gap: .875rem; }

        /* Modal */
        .task-modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.7); backdrop-filter: blur(4px); z-index: 500; display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
        .task-modal { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 16px; width: 100%; max-width: 640px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 24px 80px rgba(0,0,0,.6); }
        .task-modal__head { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--color-border); flex-shrink: 0; }
        .task-modal__title { font-size: 1.1rem; font-weight: 700; color: var(--color-text-primary); margin: 0; }
        .task-modal__body { overflow-y: auto; padding: 1.5rem; display: flex; flex-direction: column; gap: 1.25rem; }
        .task-modal__footer { padding: 1rem 1.5rem; border-top: 1px solid var(--color-border); display: flex; align-items: center; justify-content: flex-end; gap: .75rem; flex-shrink: 0; }

        /* Form elements */
        .task-form-field { display: flex; flex-direction: column; gap: .4rem; }
        .task-form-field label { font-size: .78rem; font-weight: 600; color: var(--color-text-primary); }
        .task-input, .task-select, .task-textarea {
          background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 8px;
          padding: .65rem .875rem; color: var(--color-text-primary); font-size: .875rem;
          outline: none; transition: border .2s; width: 100%; box-sizing: border-box; font-family: inherit;
        }
        .task-input:focus, .task-select:focus, .task-textarea:focus { border-color: rgba(37,99,235,.5); }
        .task-textarea { resize: vertical; }
        .task-select { cursor: pointer; }
        .task-form-row--2 { display: grid; grid-template-columns: 1fr 1fr; gap: .875rem; }
        .task-form-row--3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: .875rem; }
        .task-btn { padding: .5rem .875rem; border-radius: 8px; font-size: .875rem; font-weight: 600; cursor: pointer; transition: all .15s; }
        .task-btn--ghost { background: transparent; border: 1px solid var(--color-border); color: var(--color-text-secondary); }
        .task-btn--ghost:hover { border-color: rgba(15, 23, 42, .2); color: var(--color-text-primary); }

        /* Responsive */
        @media(max-width: 1200px) { .tasks-stats { grid-template-columns: repeat(3,1fr); } }
        @media(max-width: 1100px) { .board { grid-template-columns: repeat(2,1fr); } .tasks-main.has-panel { grid-template-columns: 1fr 320px; } }
        @media(max-width: 960px) {
          .tasks-main.has-panel { grid-template-columns: 1fr; }
          .task-panel { position: fixed; inset: 0; top: 60px; border-radius: 0; z-index: 200; max-height: calc(100% - 60px); }
        }
        @media(max-width: 768px) {
          .board { grid-template-columns: 1fr; }
          .tasks-stats { grid-template-columns: repeat(2,1fr); }
          .tasks-list__head, .tasks-list__row { grid-template-columns: 90px 2fr 90px 80px; }
          .tasks-list__head span:nth-child(3), .tasks-list__row > div:nth-child(3),
          .tasks-list__head span:nth-child(6), .tasks-list__row > div:nth-child(6) { display: none; }
          .task-form-row--3 { grid-template-columns: 1fr 1fr; }
        }
        @media(max-width: 540px) {
          .tasks-stats { grid-template-columns: repeat(2,1fr); }
          .task-form-row--2, .task-form-row--3 { grid-template-columns: 1fr; }
        }
      `})]})}])}]);