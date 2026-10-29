(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,98168,e=>{"use strict";var t=e.i(43476),i=e.i(71645),r=e.i(18566);e.s(["default",0,function({children:n}){let a=(0,r.usePathname)(),s=(0,i.useRef)(null),o=(0,i.useRef)(null),l=(0,i.useRef)(!0);return(0,i.useEffect)(()=>{let t;if(l.current){l.current=!1;return}let i=s.current,r=o.current;if(!i||!r||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;let n=!1;return e.A(16495).then(({default:e})=>{n||(t=e.context(()=>{let t=e.timeline({defaults:{ease:"power3.inOut"}});t.set(i,{clipPath:"inset(0 100% 0 0)",opacity:1}).set(r,{opacity:0,y:20}),t.to(i,{clipPath:"inset(0 0% 0 0)",duration:.35}),t.set(r,{y:0},"<0.25"),t.to(i,{clipPath:"inset(0 0 0 100%)",duration:.35},">"),t.to(r,{opacity:1,duration:.3},"<0.15"),t.set(r,{clearProps:"opacity,transform"})}))}).catch(()=>{r&&(r.style.opacity="1")}),()=>{n=!0,t?.revert()}},[a]),(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("div",{ref:s,className:"page-wipe-overlay","aria-hidden":"true"}),(0,t.jsx)("div",{ref:o,children:n}),(0,t.jsx)("style",{children:`
        .page-wipe-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          pointer-events: none;
          background: linear-gradient(135deg, #2563EB 0%, #4338CA 50%, #7C3AED 100%);
          will-change: clip-path;
          /* Clipped away by default. Without this the overlay covers the whole
             viewport in the server-rendered HTML, so the page renders as a
             blank gradient until JS arrives to hide it. GSAP re-opens it for
             route transitions. */
          clip-path: inset(0 100% 0 0);
        }
      `})]})}])}]);