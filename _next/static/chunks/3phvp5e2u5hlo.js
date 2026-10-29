(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,23426,e=>{"use strict";e.i(47167);var r=e.i(43476),o=e.i(71645),t=e.i(22016),n=e.i(18566),a=e.i(83642);e.s(["default",0,function(){let{login:e,isAuthenticated:i,loading:l}=(0,a.useAuth)(),s=(0,n.useRouter)(),[c,d]=(0,o.useState)(""),[m,g]=(0,o.useState)(""),[u,f]=(0,o.useState)(""),[p,b]=(0,o.useState)(!1),[h,x]=(0,o.useState)("checking"),v=(0,o.useCallback)(async()=>{try{let e=await fetch("/api/ping",{cache:"no-store"});x(e.ok?"online":"offline")}catch{x("offline")}},[]);(0,o.useEffect)(()=>{v();let e=setInterval(v,3e4);return()=>clearInterval(e)},[v]),(0,o.useEffect)(()=>{!l&&i&&s.push("/dashboard")},[i,l,s]);let y=async r=>{r.preventDefault(),f(""),b(!0);try{await e(c,m),s.push("/dashboard")}catch(r){let e=r instanceof Error?r.message:"";e.toLowerCase().includes("failed to fetch")||e.toLowerCase().includes("network")||e.toLowerCase().includes("fetch")?(f("Unable to reach the server. Please try again in a moment."),x("offline")):f("Invalid email or password. Please try again.")}finally{b(!1)}};if(l)return null;let j="online"===h?"#2563EB":"offline"===h?"#ff4444":"#ffaa00";return(0,r.jsxs)("div",{className:"login-page",children:[(0,r.jsxs)("div",{className:"login-card",children:[(0,r.jsxs)("div",{className:"login-logo",children:[(0,r.jsx)("span",{className:"gradient-text-mint",style:{fontFamily:"var(--font-display)",fontWeight:800,fontSize:"1.5rem"},children:"TechGeekStudio"}),(0,r.jsx)("span",{style:{fontSize:"0.75rem",color:"var(--color-text-muted)",display:"block",marginTop:"0.25rem"},children:"Admin Dashboard"})]}),(0,r.jsxs)("div",{className:"backend-status",children:[(0,r.jsx)("span",{className:"status-dot",style:{background:j}}),(0,r.jsx)("span",{className:"status-label",style:{color:j},children:"online"===h?"Server online":"offline"===h?"Server offline":"Checking…"}),"offline"===h&&(0,r.jsx)("button",{className:"retry-btn",onClick:v,title:"Retry connection",children:"↻"})]}),(0,r.jsx)("h1",{className:"login-title",children:"Welcome Back"}),(0,r.jsx)("p",{className:"login-subtitle",children:"Sign in to your admin panel"}),(0,r.jsxs)("form",{onSubmit:y,className:"login-form",children:[(0,r.jsxs)("div",{className:"form-group",children:[(0,r.jsx)("label",{children:"Email Address"}),(0,r.jsx)("input",{type:"email",value:c,onChange:e=>d(e.target.value),placeholder:"admin@techgeekstudio.com",required:!0,autoFocus:!0})]}),(0,r.jsxs)("div",{className:"form-group",children:[(0,r.jsx)("label",{children:"Password"}),(0,r.jsx)("input",{type:"password",value:m,onChange:e=>g(e.target.value),placeholder:"••••••••••",required:!0})]}),u&&(0,r.jsx)("div",{className:"login-error",children:u}),(0,r.jsx)("div",{style:{textAlign:"right",marginTop:"-0.5rem"},children:(0,r.jsx)(t.default,{href:"/forgot-password",style:{fontSize:"0.78rem",color:"var(--color-mint)",fontWeight:600},children:"Forgot password?"})}),(0,r.jsx)("button",{type:"submit",className:"btn btn-primary login-btn",disabled:p,children:p?"Signing in…":"Sign In →"})]}),!1]}),(0,r.jsx)("style",{children:`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-bg-dark);
          padding: 2rem;
        }
        .login-card {
          width: 100%;
          max-width: 420px;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          padding: 3rem 2.5rem;
        }
        .login-logo { text-align: center; margin-bottom: 1.25rem; }
        .login-title { font-size: 1.5rem; font-weight: 700; text-align: center; }
        .login-subtitle { font-size: 0.875rem; color: var(--color-text-secondary); text-align: center; margin-bottom: 2rem; }
        .login-form { display: flex; flex-direction: column; gap: 1.25rem; }
        .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
        .form-group label { font-size: 0.8rem; font-weight: 600; color: var(--color-text-secondary); }
        .form-group input { padding: 0.75rem 1rem; background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius-md); color: var(--color-text-primary); font-size: 0.9rem; outline: none; transition: border-color 0.2s; }
        .form-group input:focus { border-color: var(--color-mint); }
        .login-error { background: rgba(255,60,60,0.1); border: 1px solid rgba(255,60,60,0.3); padding: 0.75rem 1rem; border-radius: var(--radius-md); font-size: 0.875rem; color: #ff6060; }
        .login-btn { width: 100%; margin-top: 0.5rem; }
        .login-btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .login-hint { margin-top: 1.5rem; font-size: 0.75rem; color: var(--color-text-muted); text-align: center; display: flex; align-items: center; justify-content: center; gap: 0.5rem; flex-wrap: wrap; }
        .login-hint code { background: var(--color-bg); padding: 0.1em 0.4em; border-radius: 4px; font-family: var(--font-mono); }
        /* backend status */
        .backend-status { display: flex; align-items: center; justify-content: center; gap: 0.4rem; margin-bottom: 1rem; font-size: 0.75rem; }
        .status-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
        .status-label { font-weight: 600; }
        .retry-btn { background: none; border: none; cursor: pointer; color: var(--color-text-muted); font-size: 1rem; padding: 0 0.25rem; line-height: 1; transition: color 0.2s; }
        .retry-btn:hover { color: var(--color-mint); }
        .fill-btn { background: rgba(37,99,235,0.1); border: 1px solid rgba(37,99,235,0.3); color: var(--color-mint); font-size: 0.7rem; padding: 0.2em 0.6em; border-radius: 4px; cursor: pointer; transition: background 0.2s; }
        .fill-btn:hover { background: rgba(37,99,235,0.2); }
      `})]})}])}]);