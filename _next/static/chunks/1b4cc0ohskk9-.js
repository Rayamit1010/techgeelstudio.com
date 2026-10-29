(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,25110,e=>{var r=e.i(47167),t=e.i(43476),a=e.i(71645),o=e.i(22016),i=e.i(45025),s=e.i(25164),n=e.i(7361);let l={SEO:"#2563EB",PPC:"#4338CA","Social Media":"#7C3AED","Web Design":"#2563EB","Content Marketing":"#4338CA"},c=[{id:1,slug:"ai-seo-strategy-2025",title:"AI-Powered SEO Strategy for 2025: The Complete Playbook",excerpt:"How we use machine learning to identify ranking opportunities before competitors even know they exist — and how you can too.",featured_image:null,category:{name:"SEO",slug:"seo"},reading_time:8,published_at:"2025-01-15",author_name:"TechGeek Team"},{id:2,slug:"google-ads-roas-guide",title:"How to Hit 10x ROAS on Google Ads (Without Burning Budget)",excerpt:"The exact bidding framework, audience segmentation strategy, and creative rotation schedule we use to achieve double-digit ROAS.",featured_image:null,category:{name:"PPC",slug:"ppc"},reading_time:11,published_at:"2025-01-08",author_name:"TechGeek Team"},{id:3,slug:"content-marketing-2025",title:"Content Marketing in the AI Age: What Actually Works Now",excerpt:"Mass-produced AI content is dead. Here's the human-first content strategy that's driving real organic growth in 2025.",featured_image:null,category:{name:"Content Marketing",slug:"content-marketing"},reading_time:9,published_at:"2024-12-28",author_name:"TechGeek Team"}];e.s(["default",0,function({initialPosts:e=[]}){let d=(0,a.useRef)(null),[p,h]=(0,a.useState)(()=>e.slice(0,3)),[g,m]=(0,a.useState)(0===e.length);(0,a.useEffect)(()=>{let t=r.default.env.NEXT_PUBLIC_BACKEND_URL||"";fetch(`${t}/api/blogs?limit=3&status=published&fields=card`).then(e=>e.json()).then(r=>{let t=r?.data||r?.blogs||r;Array.isArray(t)&&t.length>0?h(t.slice(0,3)):e.length>0?h(e.slice(0,3)):h(c)}).catch(()=>h(e.length>0?e.slice(0,3):c)).finally(()=>m(!1))},[]);let x=g?[]:p;return(0,n.F)(()=>{n.e.from(".blog-header",{opacity:0,y:30,duration:.6,ease:"power3.out",scrollTrigger:{trigger:d.current,start:"top 80%",toggleActions:"play none none none"}});let e=d.current?.querySelectorAll(".blog-card");e&&e.length&&n.e.from(e,{opacity:0,y:50,duration:.55,ease:"power3.out",stagger:{amount:.35},scrollTrigger:{trigger:d.current,start:"top 72%",toggleActions:"play none none none"}})},d,[g]),(0,t.jsxs)("section",{className:"section-padding",ref:d,style:{background:"var(--color-bg-dark)"},children:[(0,t.jsxs)("div",{className:"container",children:[(0,t.jsxs)("div",{className:"blog-header",children:[(0,t.jsxs)("div",{children:[(0,t.jsx)("span",{className:"section-label",children:"From the Blog"}),(0,t.jsxs)("h2",{children:["Insights That ",(0,t.jsx)("span",{className:"gradient-text-violet",children:"Drive Rankings"})]}),(0,t.jsx)("p",{style:{color:"var(--color-text-secondary)",marginTop:"0.75rem"},children:"Strategy, tactics, and case studies from the trenches."})]}),(0,t.jsx)(o.default,{href:"/blog",className:"btn btn-outline",children:"View All Posts →"})]}),(0,t.jsx)("div",{className:"blog-grid",children:g?Array.from({length:3}).map((e,r)=>(0,t.jsxs)("div",{className:"blog-card-skeleton",children:[(0,t.jsx)("div",{className:"skeleton-img"}),(0,t.jsxs)("div",{className:"skeleton-body",children:[(0,t.jsx)("div",{className:"skeleton-line short"}),(0,t.jsx)("div",{className:"skeleton-line"}),(0,t.jsx)("div",{className:"skeleton-line medium"}),(0,t.jsx)("div",{className:"skeleton-line short"})]})]},r)):x.map(e=>{let r=e.category?.name||"Digital Marketing",a=l[r]||"#2563EB";return(0,t.jsx)("div",{children:(0,t.jsxs)(o.default,{href:`/blog/${e.slug}`,className:"blog-card",children:[(0,t.jsx)("div",{className:"blog-card__img",style:{background:`linear-gradient(135deg, ${a}20, var(--color-bg-card))`},children:e.featured_image?(0,t.jsx)(s.default,{src:e.featured_image,alt:e.title,width:400,height:225,sizes:"(max-width: 768px) 100vw, 33vw",style:{objectFit:"cover",width:"100%",height:"100%"},unoptimized:!0}):(0,t.jsx)("div",{className:"blog-card__img-placeholder",style:{color:a},children:(0,t.jsxs)("svg",{width:"40",height:"40",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",children:[(0,t.jsx)("path",{d:"M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"}),(0,t.jsx)("polyline",{points:"14 2 14 8 20 8"})]})})}),(0,t.jsxs)("div",{className:"blog-card__body",children:[(0,t.jsxs)("div",{className:"blog-card__meta",children:[(0,t.jsx)("span",{className:"blog-cat",style:{color:a,background:`${a}18`},children:r}),(0,t.jsxs)("span",{className:"blog-read",children:[e.reading_time," min read"]})]}),(0,t.jsx)("h3",{className:"blog-card__title",children:e.title}),(0,t.jsx)("p",{className:"blog-card__excerpt",children:(0,i.S)(e.excerpt)}),(0,t.jsxs)("div",{className:"blog-card__footer",children:[(0,t.jsx)("span",{className:"blog-date",children:function(e){if(!e)return"Recent";let r=new Date(e);return isNaN(r.getTime())?"Recent":r.toLocaleDateString("en-US",{timeZone:"Asia/Kolkata",year:"numeric",month:"short",day:"numeric"})}(e.published_at)}),(0,t.jsx)("span",{className:"blog-cta",style:{color:a},children:"Read More →"})]})]})]})},e.id)})})]}),(0,t.jsx)("style",{children:`
        .blog-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 3rem; gap: 2rem; flex-wrap: wrap; }
        .blog-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
        .blog-card { display: flex; flex-direction: column; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; text-decoration: none; transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s; }
        .blog-card:hover { border-color: var(--color-border-glow); transform: translateY(-6px); box-shadow: 0 6px 16px rgba(15,23,42,0.06), 0 18px 44px rgba(15,23,42,0.10); }
        .blog-card__img { height: 200px; overflow: hidden; position: relative; }
        .blog-card__img img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s; }
        .blog-card:hover .blog-card__img img { transform: scale(1.05); }
        .blog-card__img-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; opacity: 0.4; }
        .blog-card__body { display: flex; flex-direction: column; gap: 0.75rem; padding: 1.5rem; flex: 1; }
        .blog-card__meta { display: flex; align-items: center; gap: 0.75rem; }
        .blog-cat { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; padding: 0.2rem 0.6rem; border-radius: 100px; }
        .blog-read { font-size: 0.75rem; color: var(--color-text-muted); }
        .blog-card__title { font-size: 1rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.4; flex: 1; }
        .blog-card__excerpt { font-size: 0.8rem; color: var(--color-text-secondary); line-height: 1.6; }
        .blog-card__footer { display: flex; justify-content: space-between; align-items: center; padding-top: 0.75rem; border-top: 1px solid var(--color-border); }
        .blog-date { font-size: 0.75rem; color: var(--color-text-muted); }
        .blog-cta { font-size: 0.8rem; font-weight: 600; }
        .blog-card-skeleton { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; }
        .skeleton-img { height: 200px; background: var(--color-bg); animation: shimmer 1.5s infinite; }
        .skeleton-body { padding: 1.5rem; display: flex; flex-direction: column; gap: 0.75rem; }
        .skeleton-line { height: 12px; background: var(--color-bg); border-radius: 6px; animation: shimmer 1.5s infinite; }
        .skeleton-line.short { width: 40%; }
        .skeleton-line.medium { width: 70%; }
        @keyframes shimmer { 0%,100%{ opacity:0.4 } 50%{ opacity:0.8 } }
        @media(max-width: 900px) { .blog-grid { grid-template-columns: 1fr; } }
        @media(max-width: 600px) { .blog-header { flex-direction: column; align-items: flex-start; } }
      `})]})}])},3843,e=>{var r=e.i(47167),t=e.i(43476),a=e.i(71645);function o({rating:e,size:r=16}){return(0,t.jsx)("span",{className:"gr-stars","aria-label":`${e} out of 5`,children:[1,2,3,4,5].map(a=>(0,t.jsx)("svg",{width:r,height:r,viewBox:"0 0 24 24","aria-hidden":"true",fill:a<=Math.round(e)?"#FBBC04":"#DADCE0",children:(0,t.jsx)("path",{d:"M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"})},a))})}function i({size:e=20}){return(0,t.jsxs)("svg",{width:e,height:e,viewBox:"0 0 24 24",role:"img","aria-label":"Google",children:[(0,t.jsx)("path",{fill:"#4285F4",d:"M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"}),(0,t.jsx)("path",{fill:"#34A853",d:"M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"}),(0,t.jsx)("path",{fill:"#FBBC05",d:"M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84z"}),(0,t.jsx)("path",{fill:"#EA4335",d:"M12 4.75c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.46 14.97.5 12 .5A11 11 0 0 0 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.16 6.16-4.16z"})]})}function s({text:e}){let[r,o]=(0,a.useState)(!1);return e.length>220?(0,t.jsxs)("p",{className:"gr-text",children:[r?e:`${e.slice(0,220).trimEnd()}…`," ",(0,t.jsx)("button",{type:"button",className:"gr-more",onClick:()=>o(e=>!e),children:r?"Less":"More"})]}):(0,t.jsx)("p",{className:"gr-text",children:e})}e.s(["default",0,function(){let[e,n]=(0,a.useState)(null);if((0,a.useEffect)(()=>{let e=r.default.env.NEXT_PUBLIC_BACKEND_URL||"";fetch(`${e}/api/google-reviews`).then(e=>e.json()).then(e=>n(e)).catch(()=>n(null))},[]),!e?.configured||!e.reviews?.length)return null;let{rating:l,total:c,profile_url:d,reviews:p}=e;return(0,t.jsxs)("section",{className:"section-padding",style:{background:"var(--color-bg-dark)"},children:[(0,t.jsxs)("div",{className:"container",children:[(0,t.jsxs)("div",{className:"gr-head",children:[(0,t.jsx)("span",{className:"section-label",children:"Reviews"}),(0,t.jsxs)("h2",{children:["What clients say on ",(0,t.jsx)("span",{className:"gradient-text",children:"Google"})]})]}),(0,t.jsxs)("div",{className:"gr-widget",children:[(0,t.jsxs)("div",{className:"gr-summary",children:[(0,t.jsxs)("div",{className:"gr-summary-brand",children:[(0,t.jsx)(i,{size:22}),(0,t.jsx)("span",{className:"gr-summary-title",children:"Google Reviews"})]}),"number"==typeof l&&(0,t.jsxs)("div",{className:"gr-summary-score",children:[(0,t.jsx)("span",{className:"gr-score-num",children:l.toFixed(1)}),(0,t.jsxs)("span",{className:"gr-score-right",children:[(0,t.jsx)(o,{rating:l,size:18}),(0,t.jsxs)("span",{className:"gr-score-count",children:["Based on ",c," review",1===c?"":"s"]})]})]}),d&&(0,t.jsx)("a",{href:d,target:"_blank",rel:"noopener noreferrer",className:"gr-write",children:"Write a review"})]}),(0,t.jsx)("div",{className:"gr-grid",children:p.map((e,r)=>(0,t.jsxs)("article",{className:"gr-card",children:[(0,t.jsxs)("header",{className:"gr-card-top",children:[e.photo?(0,t.jsx)("img",{src:e.photo,alt:"",width:40,height:40,className:"gr-avatar",loading:"lazy",referrerPolicy:"no-referrer"}):(0,t.jsx)("div",{className:"gr-avatar gr-avatar-fallback","aria-hidden":"true",children:e.author.charAt(0).toUpperCase()}),(0,t.jsxs)("div",{className:"gr-meta",children:[e.author_url?(0,t.jsx)("a",{href:e.author_url,target:"_blank",rel:"noopener noreferrer nofollow",className:"gr-author",children:e.author}):(0,t.jsx)("span",{className:"gr-author",children:e.author}),(0,t.jsx)("span",{className:"gr-when",children:e.relative})]}),(0,t.jsx)(i,{size:18})]}),(0,t.jsx)(o,{rating:e.rating}),(0,t.jsx)(s,{text:e.text})]},r))}),d&&(0,t.jsx)("div",{className:"gr-foot",children:(0,t.jsxs)("a",{href:d,target:"_blank",rel:"noopener noreferrer",className:"gr-all",children:[(0,t.jsx)(i,{size:16})," Read all reviews on Google"]})})]})]}),(0,t.jsx)("style",{children:`
        .gr-head { text-align: center; margin-bottom: 2.25rem; }
        /* White Google surface deliberately contrasts the dark site — reads as
           authentic third-party content, not self-written copy. */
        .gr-widget { background: #fff; border-radius: 16px; padding: 1.75rem; box-shadow: 0 4px 12px rgba(15,23,42,0.05), 0 12px 32px rgba(15,23,42,0.09);
          font-family: Roboto, "Helvetica Neue", Arial, sans-serif; }
        .gr-summary { display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap; padding-bottom: 1.25rem; border-bottom: 1px solid #DADCE0; }
        .gr-summary-brand { display: flex; align-items: center; gap: 0.55rem; }
        .gr-summary-title { font-size: 1rem; font-weight: 500; color: #202124; }
        .gr-summary-score { display: flex; align-items: center; gap: 0.75rem; }
        .gr-score-num { font-size: 2.25rem; font-weight: 400; color: #202124; line-height: 1; }
        .gr-score-right { display: flex; flex-direction: column; gap: 0.15rem; }
        .gr-score-count { font-size: 0.78rem; color: #5F6368; }
        .gr-stars { display: inline-flex; gap: 1px; }
        .gr-write { margin-left: auto; background: #1a73e8; color: #fff; font-size: 0.82rem; font-weight: 500;
          padding: 0.5rem 1rem; border-radius: 100px; text-decoration: none; transition: background .2s; }
        .gr-write:hover { background: #1765cc; }
        .gr-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; padding: 1.5rem 0; }
        .gr-card { border: 1px solid #DADCE0; border-radius: 10px; padding: 1.1rem; background: #fff; }
        .gr-card-top { display: flex; align-items: center; gap: 0.7rem; margin-bottom: 0.6rem; }
        .gr-avatar { border-radius: 50%; object-fit: cover; flex-shrink: 0; }
        .gr-avatar-fallback { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;
          background: #1a73e8; color: #fff; font-weight: 500; font-size: 1rem; }
        .gr-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; }
        .gr-author { font-size: 0.88rem; font-weight: 500; color: #202124; text-decoration: none; }
        a.gr-author:hover { text-decoration: underline; }
        .gr-when { font-size: 0.73rem; color: #5F6368; }
        .gr-text { font-size: 0.85rem; line-height: 1.6; color: #3c4043; margin-top: 0.5rem; white-space: pre-line; }
        .gr-more { background: none; border: 0; padding: 0; color: #1a73e8; font-size: 0.85rem; cursor: pointer; font-family: inherit; }
        .gr-more:hover { text-decoration: underline; }
        .gr-foot { text-align: center; padding-top: 1.25rem; border-top: 1px solid #DADCE0; }
        .gr-all { display: inline-flex; align-items: center; gap: 0.5rem; color: #1a73e8; font-size: 0.88rem; font-weight: 500; text-decoration: none; }
        .gr-all:hover { text-decoration: underline; }
        @media (max-width: 600px) {
          .gr-widget { padding: 1.25rem; }
          .gr-summary { gap: 1rem; }
          .gr-write { margin-left: 0; }
        }
      `})]})}])},55415,e=>{var r=e.i(43476),t=e.i(71645),a=e.i(22016),o=e.i(7361),i=e.i(27977),s=e.i(58249);let n=[{value:"From ₹25,000",label:"Published monthly plans",color:"#2563EB",icon:(0,r.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:(0,r.jsx)("path",{d:"M6 3h12M6 8h12M9.5 13H6l7 8M6 8c6 0 6 5 0 5"})})},{value:"Selected work",label:"Websites you can inspect",color:"#4338CA",icon:(0,r.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,r.jsx)("circle",{cx:"12",cy:"12",r:"9"}),(0,r.jsx)("path",{d:"M3 12h18M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18z"})]})},{value:"Monthly plans",label:"Cancel with 15 days written notice",color:"#7C3AED",icon:(0,r.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,r.jsx)("rect",{x:"4",y:"11",width:"16",height:"10",rx:"2"}),(0,r.jsx)("path",{d:"M8 11V8a4 4 0 0 1 8 0"})]})},{value:"1 business day",label:"We reply to every enquiry",color:"#FFB800",icon:(0,r.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,r.jsx)("circle",{cx:"12",cy:"12",r:"9"}),(0,r.jsx)("path",{d:"M12 7v5l3 2"})]})}],l=["See which channel brings leads.","Stop paying for clicks that never convert.","Rank for what your buyers search.","Turn enquiries into customers."],c=[{label:"Search Audit",value:"SEO",sub:"Intent + technical gaps",color:"#2563EB",icon:"📈",cls:"hv-card--tl"},{label:"Content Review",value:"Briefs",sub:"Human-edited AI support",color:"#4338CA",icon:"🤖",cls:"hv-card--tr"},{label:"Ads Review",value:"PPC",sub:"Waste + tracking gaps",color:"#7C3AED",icon:"💰",cls:"hv-card--ml"},{label:"Lead Quality",value:"CRO",sub:"Forms + follow-up",color:"#2563EB",icon:"🎯",cls:"hv-card--mr"},{label:"Performance",value:"CWV",sub:"Core Web Vitals",color:"#4338CA",icon:"⚡",cls:"hv-card--bl"}];e.s(["default",0,function(){let e=(0,t.useRef)(null),d=(0,t.useRef)(null),p=(0,t.useRef)(null),h=(0,t.useRef)(null),g=(0,t.useRef)(null),m=(0,t.useRef)(null),x=(0,t.useRef)({x:0,y:0}),[u,f]=(0,t.useState)(""),[b,y]=(0,t.useState)(0),[v,w]=(0,t.useState)(""),[j,_]=(0,t.useState)(!0),k=(0,i.f)("hero_primary_cta",["control","v1"]),N=(0,i.f)("hero_headline",["control","v1"]);return(0,t.useEffect)(()=>{let e=l[b];if(j)if(v.length<e.length){let r=setTimeout(()=>w(e.slice(0,v.length+1)),55);return()=>clearTimeout(r)}else{let e=setTimeout(()=>_(!1),1800);return()=>clearTimeout(e)}if(v.length>0){let e=setTimeout(()=>w(v.slice(0,-1)),30);return()=>clearTimeout(e)}{let e=setTimeout(()=>{y(e=>(e+1)%l.length),_(!0)},0);return()=>clearTimeout(e)}},[v,j,b]),(0,o.F)(()=>{let e=d.current;o.e.timeline({defaults:{ease:"power3.out"}}).from(".hero__badge",{opacity:0,y:16,duration:.5},.15).from(".hero__title",{opacity:0,y:32,duration:.7,ease:"power4.out"},.3).from(".hero__typewriter",{opacity:0,duration:.4},.6).from(".hero__subtitle",{opacity:0,y:16,duration:.5},.75).from(".hero__ctas",{opacity:0,y:16,duration:.4},.9).from(".hero__trust",{opacity:0,duration:.4},1).from(".hero__answers",{opacity:0,duration:.4},1.05).from(".hero__diff",{opacity:0,y:12,duration:.4},1.15).from(".hero__stats",{opacity:0,y:16,duration:.4},1.2).from(".hero__mobile-cards",{opacity:0,y:20,duration:.4},1.3),o.e.from(".hv-card",{opacity:0,scale:.7,y:16,duration:.5,ease:"back.out(1.7)",stagger:{amount:.6,from:"center"},delay:.7}),e.querySelectorAll(".hv-card__floater").forEach((e,r)=>{o.e.to(e,{y:r%2==0?-7:-5,duration:3.5+.4*r,repeat:-1,yoyo:!0,ease:"sine.inOut",delay:.5*r+.7})}),[{el:h.current,y:-80},{el:g.current,y:-140},{el:m.current,y:-50}].forEach(({el:r,y:t})=>{r&&o.e.to(r,{y:t,scrollTrigger:{trigger:e,start:"top top",end:"bottom top",scrub:1}})});let r=e.querySelector(".hero__grid");r&&o.e.to(r,{opacity:0,y:-60,scrollTrigger:{trigger:e,start:"top top",end:"400px top",scrub:1}})},d,[]),(0,t.useEffect)(()=>{let e=p.current;if(!e)return;let r=!1,t=null;return(0,o.m)().then(()=>{if(r)return;let a=o.e.quickTo(e,"x",{duration:.4,ease:"power2.out"}),i=o.e.quickTo(e,"y",{duration:.4,ease:"power2.out"});t=e=>{let r=(e.clientX/window.innerWidth-.5)*2,t=(e.clientY/window.innerHeight-.5)*2;x.current={x:r,y:t},a(-6*r),i(-6*t)},window.addEventListener("mousemove",t)}).catch(()=>{}),()=>{r=!0,t&&window.removeEventListener("mousemove",t),o.e&&o.e.killTweensOf(e)}},[]),(0,t.useEffect)(()=>{let r,t=e.current;if(!t)return;let a=t.getContext("2d");if(!a)return;let o=window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(window.innerWidth<768||o)return;let i=()=>{t.width=window.innerWidth,t.height=window.innerHeight};i();let s=Array.from({length:45},()=>({x:Math.random()*t.width,y:Math.random()*t.height,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,r:1.5*Math.random()+.5,opacity:.5*Math.random()+.2})),n=()=>{a.clearRect(0,0,t.width,t.height);let e=(.5*x.current.x+.5)*t.width,o=(.5*x.current.y+.5)*t.height;for(let r of s){let i=r.x-e,s=r.y-o,n=Math.sqrt(i*i+s*s);n<150&&(r.vx+=i/n*.08,r.vy+=s/n*.08),r.vx*=.995,r.vy*=.995,r.x+=r.vx,r.y+=r.vy,r.x<0&&(r.x=t.width),r.x>t.width&&(r.x=0),r.y<0&&(r.y=t.height),r.y>t.height&&(r.y=0),a.beginPath(),a.arc(r.x,r.y,r.r,0,2*Math.PI),a.fillStyle=`rgba(37,99,235,${r.opacity})`,a.fill()}let i=0;e:for(let e=0;e<s.length;e++)for(let r=e+1;r<s.length;r++){let t=s[e].x-s[r].x,o=s[e].y-s[r].y,n=t*t+o*o;if(n<16900){let t=Math.sqrt(n);if(a.beginPath(),a.moveTo(s[e].x,s[e].y),a.lineTo(s[r].x,s[r].y),a.strokeStyle=`rgba(67,56,202,${(1-t/130)*.25})`,a.lineWidth=.6,a.stroke(),++i>=60)break e}}r=requestAnimationFrame(n)};return n(),window.addEventListener("resize",i),()=>{cancelAnimationFrame(r),window.removeEventListener("resize",i)}},[]),(0,r.jsxs)("section",{ref:d,className:"hero",id:"hero",children:[(0,r.jsx)("div",{className:"hero__bg-grid","aria-hidden":"true"}),(0,r.jsx)("canvas",{ref:e,className:"hero__canvas","aria-hidden":"true"}),(0,r.jsx)("div",{ref:h,className:"orb orb-violet",style:{width:700,height:700,top:"-15%",right:"-8%",opacity:.55}}),(0,r.jsx)("div",{ref:g,className:"orb orb-mint",style:{width:500,height:500,bottom:"5%",left:"-8%",opacity:.35}}),(0,r.jsx)("div",{ref:m,className:"orb",style:{width:300,height:300,top:"30%",left:"40%",background:"radial-gradient(circle, rgba(124,58,237,0.13), transparent)",borderRadius:"50%"}}),(0,r.jsxs)("div",{className:"container hero__grid",children:[(0,r.jsxs)("div",{className:"hero__left",children:[(0,r.jsx)("div",{children:(0,r.jsxs)("span",{className:"hero__badge",children:[(0,r.jsx)("span",{className:"hero__badge-dot"}),"Delhi-based · clients in India, the UK, Australia and the UAE"]})}),(0,r.jsx)("h1",{className:"hero__title",children:"v1"===N?(0,r.jsxs)(r.Fragment,{children:["Know Which Marketing"," ",(0,r.jsx)("span",{className:"hero__title-accent",children:"Actually Pays"}),(0,r.jsx)("span",{className:"hero__title-plain",children:" for Itself"})]}):(0,r.jsxs)(r.Fragment,{children:["More Customers"," ",(0,r.jsx)("span",{className:"hero__title-accent",children:"from Google & Ads"}),(0,r.jsx)("span",{className:"hero__title-plain",children:" for Your Business"})]})}),(0,r.jsxs)("div",{className:"hero__typewriter",children:[(0,r.jsx)("span",{className:"hero__typewriter-text",children:v}),(0,r.jsx)("span",{className:"hero__cursor"})]}),(0,r.jsx)("p",{className:"hero__subtitle",children:"SEO, Google Ads and websites for businesses that want enquiries, not dashboards — with every lead tracked back to the channel that produced it."}),(0,r.jsxs)("div",{className:"hero__ctas",children:[(0,r.jsxs)("form",{className:"hero__audit",onSubmit:e=>{e.preventDefault(),(0,s.N)("hero_primary_cta",k),(0,s.N)("hero_headline",N);let r=u.trim();window.location.href=r?`/free-website-audit/?url=${encodeURIComponent(r)}`:"/free-website-audit/"},children:[(0,r.jsx)("input",{type:"text",inputMode:"url",className:"hero__audit-input",placeholder:"yourwebsite.com","aria-label":"Your website address",value:u,onChange:e=>f(e.target.value)}),(0,r.jsxs)("button",{type:"submit",className:"hero__btn-primary",children:[(0,r.jsx)("span",{className:"hero__btn-shimmer"}),"v1"===k?"Claim My Free Audit":"Get Free Audit",(0,r.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"none",children:(0,r.jsx)("path",{d:"M3 8h10M9 4l4 4-4 4",stroke:"currentColor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round"})})]})]}),(0,r.jsxs)(a.default,{href:"/contact",className:"hero__btn-ghost",children:["Book Free Call",(0,r.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 16 16",fill:"none",children:(0,r.jsx)("path",{d:"M3 8h10M9 4l4 4-4 4",stroke:"currentColor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round"})})]}),(0,r.jsxs)("a",{href:"https://wa.me/919354223369?text=Hi%2C%20I%27d%20like%20a%20free%20growth%20audit%20for%20my%20business.",target:"_blank",rel:"noopener noreferrer",className:"hero__btn-whatsapp","aria-label":"Chat on WhatsApp",children:[(0,r.jsxs)("svg",{width:"17",height:"17",viewBox:"0 0 24 24",fill:"currentColor",children:[(0,r.jsx)("path",{d:"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"}),(0,r.jsx)("path",{d:"M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.122 1.528 5.855L.057 23.857a.5.5 0 0 0 .614.614l6.004-1.471A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.82 9.82 0 0 1-5.032-1.387l-.36-.214-3.733.914.933-3.636-.234-.374A9.818 9.818 0 0 1 2.182 12C2.182 6.57 6.57 2.182 12 2.182S21.818 6.57 21.818 12 17.43 21.818 12 21.818z"})]}),"WhatsApp"]})]}),(0,r.jsxs)("div",{className:"hero__trust",children:[(0,r.jsxs)("span",{className:"hero__trust-item",children:[(0,r.jsx)("svg",{width:"13",height:"13",viewBox:"0 0 16 16",fill:"none",children:(0,r.jsx)("path",{d:"M8 1l1.8 3.6L14 5.6l-3 2.9.7 4.1L8 10.5l-3.7 2.1.7-4.1-3-2.9 4.2-.6z",fill:"#FFB800"})}),"No lock-in contracts"]}),(0,r.jsx)("span",{className:"hero__trust-dot"}),(0,r.jsxs)("span",{className:"hero__trust-item",children:[(0,r.jsx)("svg",{width:"13",height:"13",viewBox:"0 0 16 16",fill:"none",children:(0,r.jsx)("path",{d:"M13 4L6 11 3 8",stroke:"#2563EB",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round"})}),"Free instant site audit"]}),(0,r.jsx)("span",{className:"hero__trust-dot"}),(0,r.jsxs)("span",{className:"hero__trust-item",children:[(0,r.jsxs)("svg",{width:"13",height:"13",viewBox:"0 0 16 16",fill:"none",children:[(0,r.jsx)("circle",{cx:"8",cy:"8",r:"6",stroke:"#4338CA",strokeWidth:"1.5"}),(0,r.jsx)("path",{d:"M8 5v3.5l2 1",stroke:"#4338CA",strokeWidth:"1.5",strokeLinecap:"round"})]}),"90-day plan, reporting by plan"]})]}),(0,r.jsxs)("div",{className:"hero__answers",children:[(0,r.jsxs)(a.default,{href:"/services",className:"hero__answer sheen",children:[(0,r.jsx)("span",{className:"hero__answer-k",children:"What we do"}),(0,r.jsx)("span",{className:"hero__answer-v",children:"SEO, Google Ads, websites"}),(0,r.jsx)("span",{className:"hero__answer-n",children:"and the tracking that ties them to leads"})]}),(0,r.jsxs)(a.default,{href:"/pricing",className:"hero__answer sheen",children:[(0,r.jsx)("span",{className:"hero__answer-k",children:"What it costs"}),(0,r.jsx)("span",{className:"hero__answer-v",children:"From ₹25,000/month"}),(0,r.jsx)("span",{className:"hero__answer-n",children:"published plans, no lock-in"})]}),(0,r.jsxs)(a.default,{href:"/portfolio",className:"hero__answer sheen",children:[(0,r.jsx)("span",{className:"hero__answer-k",children:"What proof"}),(0,r.jsx)("span",{className:"hero__answer-v",children:"Selected websites you can inspect"}),(0,r.jsx)("span",{className:"hero__answer-n",children:"open them and judge for yourself"})]})]}),(0,r.jsxs)("div",{className:"hero__diff",children:[(0,r.jsx)("span",{className:"hero__diff-lead",children:"Why us, not a bigger agency"}),(0,r.jsx)("span",{className:"hero__diff-item",children:"You work with the people doing the work"}),(0,r.jsx)("span",{className:"hero__diff-item",children:"Every lead traced to its channel"}),(0,r.jsx)("span",{className:"hero__diff-item",children:"Free tools with no signup required"})]}),(0,r.jsx)("div",{className:"hero__stats",children:n.map(e=>(0,r.jsxs)("div",{className:"hero-stat",style:{"--stat-color":e.color},children:[(0,r.jsx)("div",{className:"hero-stat__icon-wrap",children:e.icon}),(0,r.jsxs)("div",{className:"hero-stat__body",children:[(0,r.jsx)("span",{className:"hero-stat__value",children:e.value}),(0,r.jsx)("span",{className:"hero-stat__label",children:e.label})]})]},e.label))}),(0,r.jsxs)("div",{className:"hero__mobile-cards",children:[(0,r.jsx)("div",{className:"hero__mobile-cards-label",children:"What we audit"}),(0,r.jsx)("div",{className:"hero__mobile-cards-grid",children:c.map(e=>(0,r.jsxs)("div",{className:"hero__mc",style:{"--mc-color":e.color},children:[(0,r.jsx)("span",{className:"hero__mc-icon",children:e.icon}),(0,r.jsx)("span",{className:"hero__mc-value",children:e.value}),(0,r.jsx)("span",{className:"hero__mc-label",children:e.label})]},e.label))})]})]}),(0,r.jsx)("div",{className:"hero__right","aria-hidden":"true",children:(0,r.jsxs)("div",{ref:p,className:"hv-scene",children:[(0,r.jsxs)("div",{className:"hv-orb-wrap",children:[(0,r.jsx)("div",{className:"hv-glow--outer"}),(0,r.jsx)("div",{className:"hv-ring hv-ring--1",children:(0,r.jsx)("div",{className:"hv-ring-dot hv-ring-dot--1"})}),(0,r.jsx)("div",{className:"hv-ring hv-ring--2",children:(0,r.jsx)("div",{className:"hv-ring-dot hv-ring-dot--2"})}),(0,r.jsx)("div",{className:"hv-ring hv-ring--3",children:(0,r.jsx)("div",{className:"hv-ring-dot hv-ring-dot--3"})}),(0,r.jsx)("div",{className:"earth",children:(0,r.jsx)("div",{className:"earth-atmo"})})]}),c.map(e=>(0,r.jsx)("div",{className:`hv-card ${e.cls}`,children:(0,r.jsxs)("div",{className:"hv-card__floater",children:[(0,r.jsx)("div",{className:"hv-card__icon",children:e.icon}),(0,r.jsx)("div",{className:"hv-card__value",style:{color:e.color},children:e.value}),(0,r.jsx)("div",{className:"hv-card__label",children:e.label}),(0,r.jsx)("div",{className:"hv-card__sub",children:e.sub}),(0,r.jsx)("div",{className:"hv-card__glow",style:{background:`radial-gradient(circle at 30% 30%, ${e.color}20, transparent 60%)`}})]})},e.label)),(0,r.jsxs)("svg",{className:"hv-lines",viewBox:"0 0 500 500",fill:"none",children:[(0,r.jsxs)("defs",{children:[(0,r.jsxs)("linearGradient",{id:"lg1",x1:"0%",y1:"0%",x2:"100%",y2:"100%",children:[(0,r.jsx)("stop",{offset:"0%",stopColor:"#2563EB",stopOpacity:"0.6"}),(0,r.jsx)("stop",{offset:"100%",stopColor:"#2563EB",stopOpacity:"0"})]}),(0,r.jsxs)("linearGradient",{id:"lg2",x1:"100%",y1:"0%",x2:"0%",y2:"100%",children:[(0,r.jsx)("stop",{offset:"0%",stopColor:"#4338CA",stopOpacity:"0.5"}),(0,r.jsx)("stop",{offset:"100%",stopColor:"#4338CA",stopOpacity:"0"})]}),(0,r.jsxs)("linearGradient",{id:"lg3",x1:"0%",y1:"50%",x2:"100%",y2:"50%",children:[" ",(0,r.jsx)("stop",{offset:"0%",stopColor:"#7C3AED",stopOpacity:"0.5"}),(0,r.jsx)("stop",{offset:"100%",stopColor:"#7C3AED",stopOpacity:"0"})]})]}),(0,r.jsx)("line",{x1:"250",y1:"250",x2:"90",y2:"95",stroke:"url(#lg1)",strokeWidth:"1",strokeDasharray:"4 6",className:"hv-line"}),(0,r.jsx)("line",{x1:"250",y1:"250",x2:"410",y2:"95",stroke:"url(#lg2)",strokeWidth:"1",strokeDasharray:"4 6",className:"hv-line hv-line--2"}),(0,r.jsx)("line",{x1:"250",y1:"250",x2:"60",y2:"265",stroke:"url(#lg3)",strokeWidth:"1",strokeDasharray:"4 6",className:"hv-line hv-line--3"}),(0,r.jsx)("line",{x1:"250",y1:"250",x2:"430",y2:"260",stroke:"url(#lg1)",strokeWidth:"1",strokeDasharray:"4 6",className:"hv-line hv-line--4"}),(0,r.jsx)("line",{x1:"250",y1:"250",x2:"100",y2:"400",stroke:"url(#lg2)",strokeWidth:"1",strokeDasharray:"4 6",className:"hv-line hv-line--5"})]})]})})]}),(0,r.jsxs)("div",{className:"hero__scroll-hint","aria-hidden":"true",children:[(0,r.jsx)("span",{children:"Scroll"}),(0,r.jsx)("div",{className:"hero__scroll-line"})]}),(0,r.jsx)("style",{children:`
        /* ── Base ── */
        .hero {
          position: relative;
          min-height: 100svh;
          display: flex;
          align-items: center;
          background: var(--gradient-hero);
          overflow: hidden;
          padding-top: 90px;
          padding-bottom: 48px;
        }

        /* Dot-grid overlay */
        .hero__bg-grid {
          position: absolute; inset: 0; pointer-events: none; z-index: 0;
          background-image:
            radial-gradient(circle, rgba(37,99,235,0.12) 1px, transparent 1px);
          background-size: 44px 44px;
          mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 75%);
          -webkit-mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 75%);
        }

        .hero__canvas { position: absolute; inset: 0; pointer-events: none; opacity: 0.4; z-index: 0; }
        /* Perf: the particle canvas is desktop-only (see the guarded effect). */
        @media (max-width: 767px) { .hero__canvas { display: none; } }
        @media (prefers-reduced-motion: reduce) { .hero__canvas { display: none; } }
        .orb { position: absolute; border-radius: 50%; filter: blur(80px); pointer-events: none; z-index: 0; }
        .orb-violet { background: radial-gradient(circle, rgba(67,56,202,0.5), transparent 70%); }
        .orb-mint   { background: radial-gradient(circle, rgba(37,99,235,0.35), transparent 70%); }

        /* ── Layout Grid ── */
        .hero__grid {
          position: relative; z-index: 2;
          display: grid;
          grid-template-columns: minmax(0,1.05fr) minmax(0,0.95fr);
          gap: 3rem;
          align-items: center;
          width: 100%; max-width: 1300px;
        }
        .hero__left { display: flex; flex-direction: column; gap: 0; min-width: 0; }

        /* ── Badge ── */
        .hero__badge {
          display: inline-flex; align-items: center; gap: 8px;
          margin-bottom: 1.5rem;
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase;
          color: #2563EB;
          background: rgba(37,99,235,0.08);
          border: 1px solid rgba(37,99,235,0.25);
          border-radius: 100px; padding: 6px 14px;
          position: relative; overflow: hidden;
        }
        .hero__badge::after {
          content: ""; position: absolute; inset: 0;
          background: linear-gradient(90deg, transparent 0%, rgba(37,99,235,0.15) 50%, transparent 100%);
          animation: badge-shimmer 3s ease-in-out infinite;
          transform: translateX(-100%);
        }
        @keyframes badge-shimmer { 0%{transform:translateX(-100%)} 60%,100%{transform:translateX(100%)} }
        .hero__badge-dot {
          width: 6px; height: 6px; border-radius: 50%; background: #2563EB; flex-shrink: 0;
          animation: badge-pulse 2s ease-in-out infinite;
          box-shadow: 0 0 6px #2563EB;
        }
        @keyframes badge-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(1.5)} }

        /* ── Title ── */
        .hero__title {
          font-size: clamp(2.5rem, 4.2vw, 4.6rem);
          font-weight: 700;
          line-height: 1.05;
          letter-spacing: -0.04em;
          margin-bottom: 0.85rem;
          font-family: var(--font-display);
        }
        .hero__title-accent {
          background: linear-gradient(135deg, #2563EB 0%, #4338CA 50%, #7C3AED 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: title-gradient-shift 5s ease-in-out infinite alternate;
        }
        @keyframes title-gradient-shift {
          0%   { background-position: 0%   50%; }
          100% { background-position: 100% 50%; }
        }
        .hero__title-plain { color: var(--color-text-primary); }
        .hero__title-break { display: none; }

        /* ── Typewriter ── */
        .hero__typewriter {
          font-size: clamp(1rem, 1.7vw, 1.22rem);
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: 0.9rem;
          min-height: 1.6em;
          font-family: var(--font-display);
          letter-spacing: -0.01em;
        }
        .hero__typewriter-text { color: #2563EB; }
        .hero__cursor {
          display: inline-block; width: 2px; height: 1.1em;
          background: #2563EB; margin-left: 2px; vertical-align: middle;
          animation: blink 1s step-end infinite;
          box-shadow: 0 0 8px #2563EB;
        }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }

        /* ── Subtitle ── */
        .hero__subtitle {
          font-size: clamp(0.9rem, 1.4vw, 1.05rem);
          color: var(--color-text-secondary);
          line-height: 1.7; max-width: 560px;
          margin-bottom: 1.4rem; font-weight: 400;
        }

        /* ── CTA Buttons ── */
        .hero__ctas { display: flex; gap: 0.875rem; flex-wrap: wrap; margin-bottom: 1rem; align-items: center; }

        .hero__audit { display: flex; align-items: stretch; gap: 0.5rem; flex-wrap: wrap; flex: 0 1 auto; }
        .hero__audit-input {
          width: 190px; min-width: 0; flex: 0 1 190px;
          padding: 0.85rem 1rem;
          font-size: 0.95rem; font-family: inherit;
          color: var(--color-text-primary);
          background: #fff;
          border: 1px solid rgba(15,23,42,0.18);
          border-radius: 12px;
          transition: border-color .2s, box-shadow .2s;
        }
        .hero__audit-input::placeholder { color: rgba(15,23,42,0.4); }
        .hero__audit-input:focus {
          outline: none; border-color: #2563EB;
          box-shadow: 0 0 0 3px rgba(37,99,235,0.16);
        }
        @media (max-width: 600px) { .hero__audit { width: 100%; } .hero__audit-input { min-width: 0; width: 100%; flex: 1 1 100%; } }

        .hero__btn-primary {
          position: relative; overflow: hidden;
          display: inline-flex; align-items: center; gap: 10px;
          padding: 0.85rem 1.75rem;
          background: linear-gradient(135deg, #2563EB, #00d480);
          color: #000; font-weight: 800; font-size: 0.95rem;
          border: none; border-radius: 12px; cursor: pointer;
          box-shadow: 0 0 0 0 rgba(37,99,235,0.4), 0 4px 24px rgba(37,99,235,0.3);
          animation: cta-pulse 2.5s ease-out infinite;
          transition: transform 0.2s, box-shadow 0.2s;
          font-family: var(--font-display);
          letter-spacing: -0.01em;
        }
        .hero__btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(37,99,235,0.45); }
        .hero__btn-shimmer {
          position: absolute; inset: 0;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent);
          transform: translateX(-100%);
          animation: btn-shimmer 2.5s ease-in-out infinite;
        }
        @keyframes btn-shimmer { 0%{transform:translateX(-100%)} 50%,100%{transform:translateX(100%)} }
        @keyframes cta-pulse {
          0%,100% { box-shadow: 0 4px 24px rgba(67,56,202,0.35); }
          50%      { box-shadow: 0 4px 36px rgba(37,99,235,0.45), 0 0 0 6px rgba(37,99,235,0.08); }
        }

        .hero__btn-ghost {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 0.85rem 1.5rem;
          background: rgba(15, 23, 42, 0.05);
          border: 1px solid rgba(15, 23, 42, 0.15);
          color: var(--color-text-primary);
          font-weight: 600; font-size: 0.9rem;
          border-radius: 12px; text-decoration: none;
          transition: all 0.2s; backdrop-filter: blur(8px);
          font-family: var(--font-display);
        }
        .hero__btn-ghost:hover { border-color: rgba(15, 23, 42, 0.35); background: rgba(15, 23, 42, 0.09); transform: translateY(-1px); }

        .hero__btn-whatsapp {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 0.85rem 1.25rem;
          background: rgba(37,211,102,0.12);
          border: 1px solid rgba(37,211,102,0.35);
          color: #25D366;
          font-weight: 700; font-size: 0.9rem;
          border-radius: 12px; text-decoration: none;
          transition: all 0.2s; backdrop-filter: blur(8px);
          font-family: var(--font-display);
          letter-spacing: -0.01em; white-space: nowrap;
        }
        .hero__btn-whatsapp:hover { background: rgba(37,211,102,0.2); border-color: rgba(37,211,102,0.6); transform: translateY(-1px); color: #25D366; }

        /* ── Trust micro-copy ── */
        .hero__trust {
          display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;
          margin-bottom: 1rem;
        }
        .hero__trust-item { display: flex; align-items: center; gap: 4px; font-size: 0.73rem; color: var(--color-text-secondary); font-weight: 500; }
        .hero__trust-dot { width: 3px; height: 3px; border-radius: 50%; background: rgba(15, 23, 42, 0.2); flex-shrink: 0; }

        /* ── Social proof ── */
        .hero__answers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 1rem; max-width: 640px; }
        .hero__answer { display: flex; flex-direction: column; gap: 1px; padding: 12px 14px; border: 1px solid var(--color-border); border-radius: 12px; background: var(--color-bg-card); text-decoration: none; transition: border-color .2s, transform .2s; }
        .hero__answer:hover, .hero__answer:focus-visible { border-color: #2563EB; transform: translateY(-2px); }
        .hero__answer-k { font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-text-muted, var(--color-text-secondary)); font-weight: 700; }
        .hero__answer-v { font-size: 0.95rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.3; }
        .hero__answer-n { font-size: 0.75rem; color: var(--color-text-secondary); line-height: 1.45; }
        @media (max-width: 640px) { .hero__answers { grid-template-columns: 1fr; } }
        @media (prefers-reduced-motion: reduce) { .hero__answer { transition: none; } .hero__answer:hover { transform: none; } }
        .hero__proof { display: flex; align-items: center; gap: 12px; margin-bottom: 1.75rem; flex-wrap: wrap; }
        .hero__proof-avatars { display: flex; }
        .hero__avatar { width: 32px; height: 32px; border-radius: 50%; border: 2px solid var(--color-bg-dark); display: flex; align-items: center; justify-content: center; font-size: 0.65rem; font-weight: 700; color: #000; margin-left: -8px; }
        .hero__proof-avatars .hero__avatar:first-child { margin-left: 0; }
        .hero__proof-stars { color: #FFB800; font-size: 0.75rem; margin-bottom: 2px; }
        .hero__proof-text { font-size: 0.78rem; color: var(--color-text-secondary); }

        /* ── Differentiator strip ── */
        .hero__diff {
          display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;
          margin-bottom: 1rem;
        }
        .hero__diff-lead {
          font-size: 0.62rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
          color: #7C3AED;
        }
        .hero__diff-item {
          font-size: 0.72rem; font-weight: 600; color: var(--color-text-secondary);
          background: rgba(37,99,235,0.06);
          border: 1px solid rgba(37,99,235,0.16);
          border-radius: 100px; padding: 4px 11px;
          transition: border-color .2s, transform .2s;
        }
        .hero__diff-item:hover { border-color: rgba(37,99,235,0.4); transform: translateY(-1px); }
        @media (prefers-reduced-motion: reduce) { .hero__diff-item { transition: none; } .hero__diff-item:hover { transform: none; } }
        @media (max-width: 600px) { .hero__diff-lead { display: none; } .hero__diff-item { font-size: 0.68rem; } }

        /* ── Stats bar ── */
        .hero__stats {
          display: grid; grid-template-columns: repeat(4, 1fr);
          padding: 0;
          background: rgba(15, 23, 42, 0.03);
          border: 1px solid rgba(15, 23, 42, 0.09);
          border-radius: 18px;
          backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
          position: relative; overflow: hidden;
        }
        .hero__stats::before {
          content:""; position:absolute; inset:0; border-radius:18px;
          background: linear-gradient(135deg, rgba(37,99,235,0.06) 0%, rgba(67,56,202,0.04) 50%, rgba(124,58,237,0.03) 100%);
          pointer-events: none;
        }
        .hero-stat {
          display: flex; align-items: center; gap: 0.7rem;
          padding: 1rem 1rem;
          border-right: 1px solid rgba(15, 23, 42, 0.07);
          position: relative; cursor: default;
          transition: background 0.2s ease;
        }
        .hero-stat:last-child { border-right: none; }
        .hero-stat:hover { background: rgba(15,23,42,0.03); }
        .hero-stat:hover .hero-stat__icon-wrap {
          transform: scale(1.1);
          box-shadow: 0 0 14px color-mix(in srgb, var(--stat-color) 40%, transparent);
        }
        .hero-stat__icon-wrap {
          width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          background: color-mix(in srgb, var(--stat-color) 14%, transparent);
          color: var(--stat-color);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .hero-stat__body { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
        .hero-stat__value {
          font-size: 0.95rem; font-weight: 800;
          color: var(--stat-color);
          font-family: var(--font-display); letter-spacing: -0.02em;
          line-height: 1.15; white-space: nowrap;
        }
        .hero-stat__label {
          font-size: 0.62rem; color: rgba(15, 23, 42, 0.38);
          font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }

        /* ── Mobile metric cards (only on mobile) ── */
        .hero__mobile-cards { display: none; margin-top: 1.75rem; }
        .hero__mobile-cards-label { font-size: 0.62rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--color-text-muted, rgba(15, 23, 42, 0.35)); margin-bottom: 0.75rem; }
        .hero__mobile-cards-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.6rem; }
        .hero__mc {
          display: flex; flex-direction: column; align-items: center; gap: 4px;
          padding: 0.85rem 0.5rem;
          background: rgba(15,23,42,0.03);
          border: 1px solid rgba(var(--mc-color, 255,255,255), 0.12);
          border-radius: 12px;
          border-color: color-mix(in srgb, var(--mc-color) 20%, transparent);
          backdrop-filter: blur(12px); text-align: center;
        }
        .hero__mc-icon  { font-size: 1.2rem; line-height: 1; }
        .hero__mc-value { font-size: 1rem; font-weight: 800; color: var(--mc-color); font-family: var(--font-display); letter-spacing: -0.02em; line-height: 1.1; }
        .hero__mc-label { font-size: 0.58rem; color: var(--color-text-secondary); font-weight: 600; }

        /* ── RIGHT scene ── */
        .hero__right { position: relative; height: 580px; }
        .hv-scene { position: relative; width: 100%; height: 100%; }

        /* Central orb */
        .hv-orb-wrap { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); width: 210px; height: 210px; }
        .hv-glow--outer { position: absolute; inset: -90px; border-radius: 50%; background: radial-gradient(circle, rgba(30,100,200,0.28) 0%, rgba(37,99,235,0.06) 50%, transparent 70%); animation: orb-breathe 5s ease-in-out infinite; pointer-events: none; }
        @keyframes orb-breathe { 0%,100%{transform:scale(1);opacity:0.7} 50%{transform:scale(1.12);opacity:1} }

        /* Orbital rings */
        .hv-ring { position: absolute; inset: -40px; border-radius: 50%; border: 1.5px dashed rgba(37,99,235,0.22); animation: ring-spin 12s linear infinite; }
        .hv-ring--2 { inset: -72px; border-color: rgba(67,56,202,0.18); animation-duration: 18s; animation-direction: reverse; }
        .hv-ring--3 { inset: -106px; border-color: rgba(124,58,237,0.13); animation-duration: 24s; }
        @keyframes ring-spin { to { transform: rotate(360deg); } }
        .hv-ring-dot { position: absolute; border-radius: 50%; top: -4px; left: 50%; margin-left: -4px; width: 8px; height: 8px; }
        .hv-ring-dot--1 { background: #2563EB; box-shadow: 0 0 10px #2563EB, 0 0 20px rgba(37,99,235,0.5); }
        .hv-ring-dot--2 { width: 6px; height: 6px; top: -3px; margin-left: -3px; background: #4338CA; box-shadow: 0 0 10px #4338CA, 0 0 20px rgba(67,56,202,0.5); }
        .hv-ring-dot--3 { width: 5px; height: 5px; top: -2.5px; margin-left: -2.5px; background: #7C3AED; box-shadow: 0 0 8px #7C3AED, 0 0 16px rgba(124,58,237,0.4); }

        /* Earth — Three.js WebGL canvas */
        .earth { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; box-shadow: 0 0 50px rgba(20,80,200,0.60), 0 0 100px rgba(30,90,200,0.22), 0 0 180px rgba(15,60,180,0.10); border: 1px solid rgba(90,160,255,0.32); }
        .earth canvas { display: block; }

        /* Atmosphere — glowing blue rim outside the sphere */
        .earth-atmo {
          position: absolute; inset: -10px; border-radius: 50%; pointer-events: none;
          background: radial-gradient(ellipse at 50% 50%,
            transparent 52%,
            rgba(60,140,255,0.06) 68%,
            rgba(50,120,255,0.14) 80%,
            rgba(40,100,240,0.22) 88%,
            rgba(30,80,220,0.12) 94%,
            transparent 100%
          );
          box-shadow:
            0 0 10px 4px rgba(100,190,255,0.70),
            0 0 28px 10px rgba(50,130,255,0.42),
            0 0 55px 22px rgba(25,90,220,0.20),
            0 0 90px 36px rgba(15,60,200,0.08),
            inset 0 0 28px rgba(70,150,255,0.12);
        }

        /* Metric cards */
        .hv-card {
          position: absolute; z-index: 10;
          background: rgba(10,10,28,0.85);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 14px; padding: 14px 16px;
          backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
          box-shadow: 0 16px 48px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255, 255, 255, 0.06);
          min-width: 128px; overflow: hidden;
          transition: transform 0.25s, box-shadow 0.25s;
        }
        .hv-card:hover { transform: translateY(-4px) scale(1.03); box-shadow: 0 20px 60px rgba(0,0,0,0.6); }
        .hv-card--tl  { top:  5%; left:  2%; }
        .hv-card--tr  { top:  5%; right: 1%; }
        .hv-card--ml  { top: 42%; left:  0; }
        .hv-card--mr  { top: 40%; right: 1%; }
        .hv-card--bl  { bottom: 7%; left: 7%; }
        .hv-card__floater { position: relative; }
        .hv-card__icon  { font-size: 1.3rem; margin-bottom: 6px; }
        .hv-card__value { font-size: 1.4rem; font-weight: 800; font-family: var(--font-display); letter-spacing: -0.03em; line-height: 1; }
        .hv-card__label { font-size: 0.65rem; font-weight: 600; color: #F0F0FF; margin-top: 4px; }
        .hv-card__sub   { font-size: 0.58rem; color: rgba(255, 255, 255, 0.6); margin-top: 2px; }
        .hv-card__glow  { position: absolute; inset: 0; pointer-events: none; }

        /* Connection lines */
        .hv-lines { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 5; }
        .hv-line { animation: line-flow 3s linear infinite; }
        .hv-line--2 { animation-delay: -1s; }
        .hv-line--3 { animation-delay: -0.5s; }
        .hv-line--4 { animation-delay: -2s; }
        .hv-line--5 { animation-delay: -1.5s; }
        @keyframes line-flow { from{stroke-dashoffset:0} to{stroke-dashoffset:-100} }

        /* Scroll hint */
        .hero__scroll-hint { position: absolute; bottom: 28px; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 6px; color: var(--color-text-secondary); font-size: 0.62rem; letter-spacing: 0.12em; text-transform: uppercase; font-weight: 500; z-index: 3; }
        .hero__scroll-line { width: 1.5px; height: 36px; background: linear-gradient(to bottom, #2563EB, transparent); animation: scroll-bounce 2s ease-in-out infinite; }
        @keyframes scroll-bounce { 0%,100%{transform:scaleY(1);opacity:1} 50%{transform:scaleY(0.4);opacity:0.2} }

        /* ══ RESPONSIVE ══ */

        @media (max-width: 1100px) {
          .hero__grid { grid-template-columns: minmax(0,1.1fr) minmax(0,0.9fr); gap: 2rem; }
          .hero__right { height: 500px; }
          .hv-card { min-width: 110px; padding: 10px 12px; }
          .hv-card__value { font-size: 1.2rem; }
        }

        @media (max-width: 960px) {
          .hero__grid { grid-template-columns: 1fr; gap: 0; }
          .hero__right { display: none; }
          .hero__mobile-cards { display: block; }
          .hero__subtitle { max-width: 100%; }
          .hero__title { font-size: clamp(2.2rem, 7vw, 3.4rem); }
        }

        @media (max-width: 600px) {
          .hero { padding-top: 76px; padding-bottom: 2.5rem; }
          .hero__title { font-size: clamp(2rem, 9vw, 3rem); letter-spacing: -0.035em; }
          .hero__title-break { display: inline; }
          .hero__ctas { flex-direction: column; align-items: stretch; }
          .hero__btn-primary,
          .hero__btn-ghost,
          .hero__btn-whatsapp { justify-content: center; width: 100%; }
          .hero__stats { grid-template-columns: repeat(2,1fr); }
          .hero-stat:nth-child(2) { border-right: none; }
          .hero-stat:nth-child(3) { border-top: 1px solid rgba(15, 23, 42, 0.07); }
          .hero-stat:nth-child(4) { border-top: 1px solid rgba(15, 23, 42, 0.07); border-right: none; }
          .hero-stat { padding: 0.75rem 0.85rem; gap: 0.6rem; }
          .hero-stat__icon-wrap { width: 32px; height: 32px; border-radius: 8px; }
          .hero-stat__value { font-size: 0.88rem; }
          .hero-stat__label { font-size: 0.6rem; }
          .hero__proof { flex-wrap: wrap; }
          .hero__badge { font-size: 0.65rem; white-space: normal; }
          .hero__mobile-cards-grid { grid-template-columns: repeat(3,1fr); }
          .hero__trust { gap: 0.4rem; }
        }

        @media (max-width: 400px) {
          .hero__title { font-size: clamp(1.8rem, 8.5vw, 2.4rem); }
          .hero__subtitle { font-size: 0.87rem; }
          .hero__typewriter { font-size: 0.92rem; }
          .hero__mobile-cards-grid { grid-template-columns: repeat(3,1fr); gap: 0.4rem; }
          .hero__mc { padding: 0.7rem 0.35rem; }
          .hero__mc-value { font-size: 0.9rem; }
          .hero__btn-primary,
          .hero__btn-ghost { font-size: 0.87rem; padding: 0.75rem 1.25rem; }
        }
      `})]})}])},23723,e=>{var r=e.i(43476),t=e.i(22016);e.s(["default",0,function({heading:e,sub:a,primaryLabel:o,primaryHref:i,waText:s}){let n=s?`https://wa.me/919354223369?text=${encodeURIComponent(s)}`:`https://wa.me/919354223369?text=${encodeURIComponent("Hi Amit, I want to grow my business with digital marketing.")}`;return(0,r.jsx)("section",{style:{background:"linear-gradient(135deg, rgba(37,99,235,0.06) 0%, rgba(67,56,202,0.06) 100%)",borderTop:"1px solid rgba(37,99,235,0.12)",borderBottom:"1px solid rgba(37,99,235,0.12)",padding:"48px 24px",textAlign:"center"},children:(0,r.jsxs)("div",{style:{maxWidth:"640px",margin:"0 auto"},children:[(0,r.jsx)("h2",{style:{fontSize:"clamp(1.25rem,3vw,1.75rem)",fontWeight:700,color:"#0F172A",marginBottom:"10px"},children:e}),(0,r.jsx)("p",{style:{color:"rgba(15, 23, 42, 0.6)",marginBottom:"24px",fontSize:"1rem"},children:a}),(0,r.jsxs)("div",{style:{display:"flex",gap:"12px",justifyContent:"center",flexWrap:"wrap"},children:[(0,r.jsx)(t.default,{href:i,style:{display:"inline-flex",alignItems:"center",gap:"8px",background:"linear-gradient(135deg,#2563EB,#4338CA)",color:"#F8F9FA",padding:"13px 28px",borderRadius:"8px",textDecoration:"none",fontWeight:700,fontSize:"0.95rem"},children:o}),(0,r.jsxs)("a",{href:n,target:"_blank",rel:"noopener noreferrer",style:{display:"inline-flex",alignItems:"center",gap:"8px",background:"#15803D",color:"#fff",padding:"13px 22px",borderRadius:"8px",textDecoration:"none",fontWeight:600,fontSize:"0.9rem"},children:[(0,r.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"currentColor",children:(0,r.jsx)("path",{d:"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"})}),"WhatsApp Now"]})]}),(0,r.jsx)("p",{style:{fontSize:"0.78rem",color:"rgba(15, 23, 42, 0.35)",marginTop:"14px"},children:"No lock-in contracts · Free audit included · Response within one business day"})]})})}])},95926,e=>{var r=e.i(47167),t=e.i(43476),a=e.i(71645);e.s(["default",0,function(){let[e,o]=(0,a.useState)(""),[i,s]=(0,a.useState)("idle"),n=async t=>{if(t.preventDefault(),e.includes("@")){s("loading");try{let t=await fetch(`${r.default.env.NEXT_PUBLIC_BACKEND_URL||""}/api/subscribe`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:e})});s(t.ok?"success":"error")}catch{s("error")}}};return(0,t.jsxs)("section",{className:"nl-section",children:[(0,t.jsx)("div",{className:"container",children:(0,t.jsxs)("div",{className:"nl-card",children:[(0,t.jsxs)("div",{className:"nl-content",children:[(0,t.jsx)("span",{className:"nl-badge",children:"📧 Free Insights"}),(0,t.jsxs)("h2",{children:["Get ",(0,t.jsx)("span",{className:"gradient-text-mint",children:"Growth Strategies"})," Every Week"]}),(0,t.jsx)("p",{children:"Get our digest of AI marketing tactics, SEO insights, and growth experiments — no fluff."}),(0,t.jsxs)("ul",{className:"nl-points",children:[(0,t.jsx)("li",{children:"🤖 AI marketing tactics that actually work"}),(0,t.jsx)("li",{children:"📊 SEO & PPC case studies with real numbers"}),(0,t.jsx)("li",{children:"🎯 Growth frameworks you can implement today"})]})]}),(0,t.jsxs)("div",{className:"nl-form-wrap",children:["success"===i?(0,t.jsxs)("div",{className:"nl-success",children:[(0,t.jsx)("span",{className:"nl-success__icon",children:"✅"}),(0,t.jsx)("h3",{children:"You're in!"}),(0,t.jsxs)("p",{children:["First email lands in your inbox this Friday. Whitelist ",(0,t.jsx)("strong",{children:"hello@techgeekstudio.com"})," to make sure it doesn't go to spam."]})]}):(0,t.jsxs)("form",{onSubmit:n,className:"nl-form",children:[(0,t.jsxs)("div",{className:"nl-form__inner",children:[(0,t.jsx)("input",{type:"email",placeholder:"your@email.com",value:e,onChange:e=>o(e.target.value),required:!0,className:"nl-input"}),(0,t.jsx)("button",{type:"submit",className:"btn btn-primary nl-btn",disabled:"loading"===i,children:"loading"===i?"Subscribing...":"Subscribe Free →"})]}),"error"===i&&(0,t.jsx)("p",{className:"nl-error",children:"Something went wrong. Try again or email us directly."}),(0,t.jsx)("p",{className:"nl-privacy",children:"🔒 No spam, ever. Unsubscribe in one click."})]}),(0,t.jsxs)("div",{className:"nl-social-proof",children:[(0,t.jsx)("div",{className:"nl-avatars",children:["RK","PS","AM","VR","SK"].map(e=>(0,t.jsx)("div",{className:"nl-avatar",children:e},e))}),(0,t.jsx)("span",{children:"Marketing insights delivered to your inbox"})]})]})]})}),(0,t.jsx)("style",{children:`
        .nl-section { padding: clamp(56px, 8vw, 96px) 0; }
        .nl-card {
          display: grid; grid-template-columns: 1fr 1fr; gap: 4rem;
          align-items: center;
          background: linear-gradient(135deg, rgba(67,56,202,0.08) 0%, rgba(37,99,235,0.05) 100%);
          border: 1px solid rgba(67,56,202,0.2);
          border-radius: 28px; padding: 3rem 3.5rem;
        }
        @media (max-width: 860px) { .nl-card { grid-template-columns: 1fr; gap: 2.5rem; padding: 2.5rem 2rem; } }
        .nl-badge { display: inline-block; background: rgba(37,99,235,0.1); color: #2563EB; border: 1px solid rgba(37,99,235,0.25); border-radius: 20px; padding: 4px 14px; font-size: 0.75rem; font-weight: 700; margin-bottom: 1rem; }
        .nl-content h2 { font-size: clamp(1.6rem, 2.5vw, 2.2rem); margin-bottom: 0.75rem; line-height: 1.25; }
        .nl-content p { color: var(--color-text-secondary); line-height: 1.7; font-size: 0.95rem; margin-bottom: 1.5rem; }
        .nl-points { list-style: none; display: flex; flex-direction: column; gap: 8px; }
        .nl-points li { font-size: 0.88rem; color: var(--color-text-secondary); }
        .nl-form-wrap { display: flex; flex-direction: column; gap: 1.5rem; }
        .nl-form { display: flex; flex-direction: column; gap: 0.75rem; }
        .nl-form__inner { display: flex; gap: 0.75rem; flex-wrap: wrap; }
        .nl-input {
          flex: 1; min-width: 200px;
          background: rgba(15, 23, 42, 0.06);
          border: 1px solid rgba(15, 23, 42, 0.12);
          border-radius: 12px; padding: 12px 16px;
          color: var(--color-text-primary); font-size: 0.95rem;
          outline: none; transition: border-color 0.2s;
        }
        .nl-input:focus { border-color: #4338CA; }
        .nl-btn { padding: 12px 24px; white-space: nowrap; flex-shrink: 0; }
        .nl-error { color: #7C3AED; font-size: 0.8rem; margin: 0; }
        .nl-privacy { font-size: 0.75rem; color: var(--color-text-secondary); margin: 0; }
        .nl-success { text-align: center; padding: 1rem; }
        .nl-success__icon { font-size: 2.5rem; display: block; margin-bottom: 0.75rem; }
        .nl-success h3 { font-size: 1.4rem; color: #2563EB; margin-bottom: 0.5rem; }
        .nl-success p { font-size: 0.88rem; color: var(--color-text-secondary); line-height: 1.6; margin: 0; }
        .nl-social-proof { display: flex; align-items: center; gap: 12px; }
        .nl-avatars { display: flex; }
        .nl-avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #4338CA, #2563EB); display: flex; align-items: center; justify-content: center; font-size: 0.65rem; font-weight: 800; color: #000; border: 2px solid var(--color-bg); margin-left: -8px; }
        .nl-avatar:first-child { margin-left: 0; }
        .nl-social-proof span { font-size: 0.78rem; color: var(--color-text-secondary); }
      `})]})}])},16055,e=>{var r=e.i(43476),t=e.i(71645),a=e.i(22016),o=e.i(7361);let i=[{name:"Opulent Echoes",sector:"Jewellery / D2C",service:"Shopify + SEO",accent:"#2563EB",href:"https://opulentechoes.com",stack:"Shopify / Luxury Commerce",summary:"A premium Shopify storefront for handcrafted jewellery — themed collections, occasion-based navigation, and conversion-focused product flows.",proof:"Luxury positioning, occasion-based collection architecture, and a checkout path built to convert high-intent buyers."},{name:"Monk & Mei",sector:"Fashion / Luxury",service:"Shopify + Performance Marketing",accent:"#4338CA",href:"https://monkandmei.com",stack:"Shopify / Luxury Ethnic Wear",summary:"Women's luxury ethnic wear with worldwide 48-hour delivery — a Shopify build combining brand storytelling with global fulfilment trust signals.",proof:"Wedding and occasion positioning, worldwide shipping confidence, and a premium product discovery flow built for high-AOV transactions."},{name:"Let's Blujam",sector:"Hospitality",service:"Web Design + SEO",accent:"#7C3AED",href:"https://letsblujam.com",stack:"WordPress / Villa Rentals",summary:"Curated luxury holiday villa rentals in Goa — photography-driven layout built to convert direct bookings and reduce OTA commission dependency.",proof:"Premium villa presentation, direct booking optimization, and pricing clarity that competes with Airbnb listing pages."}];e.s(["default",0,function(){let e=(0,t.useRef)(null);return(0,o.F)(()=>{o.e.from(".portfolio-header",{opacity:0,y:30,duration:.6,ease:"power3.out",scrollTrigger:{trigger:e.current,start:"top 80%",toggleActions:"play none none none"}}),o.e.from(".case-study-card",{opacity:0,y:50,duration:.55,ease:"power3.out",stagger:{amount:.35},scrollTrigger:{trigger:e.current,start:"top 72%",toggleActions:"play none none none"}})},e,[]),(0,r.jsxs)("section",{className:"section-padding",ref:e,style:{background:"var(--color-bg-dark)"},children:[(0,r.jsxs)("div",{className:"container",children:[(0,r.jsxs)("div",{className:"portfolio-header",children:[(0,r.jsxs)("div",{children:[(0,r.jsx)("span",{className:"section-label",children:"Selected Work"}),(0,r.jsxs)("h2",{children:["Websites we ",(0,r.jsx)("span",{className:"gradient-text-pink",children:"built and run"})]}),(0,r.jsx)("p",{style:{color:"var(--color-text-secondary)",marginTop:"0.75rem",maxWidth:500},children:"A few real websites from sectors we actively work in, shown without inflated metrics or manufactured claims."})]}),(0,r.jsx)(a.default,{href:"/portfolio",className:"btn btn-outline",children:"Explore Portfolio →"})]}),(0,r.jsx)("div",{className:"portfolio-grid",children:i.map(e=>(0,r.jsx)("div",{children:(0,r.jsxs)("a",{href:e.href,target:"_blank",rel:"noreferrer",className:"case-study-card lift",children:[(0,r.jsx)("div",{className:"case-study-bg",style:{background:`linear-gradient(135deg, ${e.accent}20 0%, transparent 60%)`}}),(0,r.jsxs)("div",{className:"case-study-top",children:[(0,r.jsx)("span",{className:"case-tag",style:{color:e.accent,background:`${e.accent}18`},children:e.service}),(0,r.jsx)("span",{className:"case-industry",children:e.sector})]}),(0,r.jsx)("h3",{className:"case-title",children:e.name}),(0,r.jsx)("p",{className:"case-summary",children:e.summary}),(0,r.jsxs)("div",{className:"case-proof",children:[(0,r.jsx)("div",{className:"case-proof__stack",style:{color:e.accent},children:e.stack}),(0,r.jsx)("div",{className:"case-proof__text",children:e.proof})]}),(0,r.jsx)("span",{className:"case-cta",style:{color:e.accent},children:"Visit Live Site →"})]})},e.name))})]}),(0,r.jsx)("style",{children:`
        .portfolio-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 3rem;
          gap: 2rem;
          flex-wrap: wrap;
        }
        .portfolio-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
        }
        .case-study-card {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          padding: 2rem;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          text-decoration: none;
          overflow: hidden;
          transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s;
        }
        .case-study-card:hover {
          border-color: var(--color-border-glow);
          transform: translateY(-6px);
          box-shadow: 0 8px 20px rgba(15,23,42,0.07), 0 22px 52px rgba(15,23,42,0.12);
        }
        .case-study-bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .case-study-top {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          position: relative;
        }
        .case-tag {
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          padding: 0.25rem 0.6rem;
          border-radius: 100px;
        }
        .case-industry {
          font-size: 0.75rem;
          color: var(--color-text-muted);
        }
        .case-title {
          font-size: 1rem;
          font-weight: 700;
          color: var(--color-text-primary);
          line-height: 1.4;
          position: relative;
        }
        .case-summary {
          font-size: 0.85rem;
          line-height: 1.65;
          color: var(--color-text-secondary);
          position: relative;
        }
        .case-proof {
          position: relative;
          padding-top: 1rem;
          border-top: 1px solid var(--color-border);
        }
        .case-proof__stack {
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          margin-bottom: 0.5rem;
        }
        .case-proof__text {
          font-size: 0.8rem;
          color: var(--color-text-muted);
          line-height: 1.6;
        }
        .case-cta {
          font-size: 0.8rem;
          font-weight: 600;
          position: relative;
        }
        @media(max-width: 900px) { .portfolio-grid { grid-template-columns: 1fr; } }
        @media(max-width: 600px) {
          .portfolio-header { flex-direction: column; align-items: flex-start; }
          .case-study-card { padding: 1.5rem; }
        }
        @media(max-width: 480px) {
          .case-study-card { padding: 1.25rem; gap: 1rem; }
        }
      `})]})}],16055)},75576,e=>{var r=e.i(43476),t=e.i(71645),a=e.i(22016),o=e.i(7361);let i=[{name:"Starter",price:"₹25,000",period:"/month",tagline:"For startups getting off the ground",highlight:!1,accent:"#2563EB",features:["SEO (10 keywords)","Google Ads (up to ₹30K ad spend)","Social media (2 platforms)","Monthly report + account manager"],cta:"Get Started",href:"/pricing"},{name:"Growth",price:"₹55,000",period:"/month",tagline:"Most popular for scaling brands",highlight:!0,accent:"#4338CA",features:["SEO + Google & Meta Ads","Social media (3 platforms, 20 posts)","4 content blogs/month","Bi-weekly strategy calls","Live performance dashboard","Priority WhatsApp support"],cta:"Scale My Business",href:"/pricing"},{name:"Scale",price:"₹1.2L",period:"/month",tagline:"Full-stack growth across every channel",highlight:!1,accent:"#7C3AED",features:["Full SEO suite","All paid platforms","AI SEO Autopilot","12 content blogs/month","Web design updates included","Weekly executive reviews"],cta:"Go Full-Stack",href:"/pricing"}];e.s(["default",0,function(){let e=(0,t.useRef)(null);return(0,o.F)(()=>{o.e.from(".pt-header",{opacity:0,y:30,duration:.6,ease:"power3.out",scrollTrigger:{trigger:e.current,start:"top 80%",toggleActions:"play none none none"}}),o.e.from(".pt-card",{opacity:0,y:30,duration:.5,ease:"power3.out",stagger:{amount:.3},scrollTrigger:{trigger:e.current,start:"top 75%",toggleActions:"play none none none"}}),o.e.from(".pt-footnote",{opacity:0,duration:.4,ease:"power2.out",delay:.5,scrollTrigger:{trigger:e.current,start:"top 70%",toggleActions:"play none none none"}})},e,[]),(0,r.jsxs)("section",{className:"section-padding pt-teaser",ref:e,style:{background:"linear-gradient(180deg, var(--color-bg-dark) 0%, rgba(255,255,255,0.8) 100%)"},children:[(0,r.jsxs)("div",{className:"container",children:[(0,r.jsxs)("div",{className:"pt-header",children:[(0,r.jsx)("span",{className:"section-label",children:"Transparent Pricing"}),(0,r.jsxs)("h2",{children:["Plans That ",(0,r.jsx)("span",{className:"gradient-text-mint",children:"Grow With You"})]}),(0,r.jsx)("p",{className:"pt-subtitle",children:"Monthly plans have no setup fee. Prices exclude GST and ad spend. Reporting follows your selected plan."})]}),(0,r.jsx)("div",{className:"pt-grid",children:i.map(e=>(0,r.jsxs)("div",{className:`pt-card ${e.highlight?"pt-card--featured":""}`,style:e.highlight?{borderColor:e.accent,"--pt-glow":e.accent}:{},children:[e.highlight&&(0,r.jsx)("div",{className:"pt-badge-popular",children:"Most Popular"}),(0,r.jsx)("div",{className:"pt-plan-name",style:{color:e.accent},children:e.name}),(0,r.jsx)("div",{className:"pt-plan-tagline",children:e.tagline}),(0,r.jsxs)("div",{className:"pt-price-row",children:[(0,r.jsx)("span",{className:"pt-price",children:e.price}),(0,r.jsx)("span",{className:"pt-period",children:e.period})]}),(0,r.jsx)("ul",{className:"pt-features",children:e.features.map(t=>(0,r.jsxs)("li",{className:"pt-feature",children:[(0,r.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 16 16",fill:"none",style:{color:e.accent,flexShrink:0},children:(0,r.jsx)("path",{d:"M3 8l4 4 6-8",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round"})}),t]},t))}),(0,r.jsxs)(a.default,{href:e.href,className:`pt-cta ${e.highlight?"pt-cta--primary":"pt-cta--ghost"}`,style:e.highlight?{}:{borderColor:`${e.accent}40`,color:e.accent},children:[e.cta,(0,r.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 16 16",fill:"none",children:(0,r.jsx)("path",{d:"M3 8h10M9 4l4 4-4 4",stroke:"currentColor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round"})})]})]},e.name))}),(0,r.jsxs)("p",{className:"pt-footnote",children:["All plans include a free onboarding audit."," ",(0,r.jsx)(a.default,{href:"/pricing",style:{color:"var(--color-mint)",fontWeight:600},children:"Compare all features →"})]})]}),(0,r.jsx)("style",{children:`
        .pt-teaser { position: relative; }
        .pt-header { text-align: center; margin-bottom: 3rem; }
        .pt-subtitle {
          color: var(--color-text-secondary); font-size: 0.95rem;
          max-width: 560px; margin: 0.9rem auto 0; line-height: 1.7;
        }

        .pt-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.25rem;
          align-items: stretch;
        }

        .pt-card {
          position: relative;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          padding: 2rem 1.75rem;
          display: flex;
          flex-direction: column;
          gap: 0;
          transition: transform 0.25s, box-shadow 0.25s;
        }
        .pt-card:hover { transform: translateY(-4px); }
        .pt-card--featured {
          background: linear-gradient(135deg, rgba(37,99,235,0.06) 0%, rgba(67,56,202,0.04) 100%);
          box-shadow: 0 0 0 1px var(--pt-glow, #2563EB), 0 16px 48px rgba(37,99,235,0.12);
        }

        .pt-badge-popular {
          position: absolute; top: -12px; left: 50%; transform: translateX(-50%);
          background: linear-gradient(90deg, #2563EB, #4338CA);
          color: #F8F9FA; font-size: 0.65rem; font-weight: 800;
          letter-spacing: 0.07em; text-transform: uppercase;
          padding: 4px 14px; border-radius: 100px;
          white-space: nowrap;
        }

        .pt-plan-name { font-size: 0.75rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 4px; }
        .pt-plan-tagline { font-size: 0.82rem; color: var(--color-text-secondary); margin-bottom: 1.5rem; }

        .pt-price-row { display: flex; align-items: baseline; gap: 4px; margin-bottom: 1.5rem; }
        .pt-price { font-size: 2.2rem; font-weight: 800; color: var(--color-text-primary); font-family: var(--font-display); letter-spacing: -0.04em; line-height: 1; }
        .pt-period { font-size: 0.85rem; color: var(--color-text-secondary); }

        .pt-features { list-style: none; display: flex; flex-direction: column; gap: 0.65rem; margin-bottom: 2rem; flex: 1; }
        .pt-feature { display: flex; align-items: flex-start; gap: 8px; font-size: 0.85rem; color: var(--color-text-secondary); line-height: 1.5; }

        .pt-cta {
          display: flex; align-items: center; justify-content: center; gap: 8px;
          padding: 0.8rem 1.25rem; border-radius: var(--radius-md);
          font-weight: 700; font-size: 0.875rem; text-decoration: none;
          transition: all 0.2s; margin-top: auto; width: 100%;
          font-family: var(--font-display); letter-spacing: -0.01em;
        }
        .pt-cta--primary {
          background: linear-gradient(135deg, #2563EB, #4338CA);
          color: #F8F9FA;
        }
        .pt-cta--primary:hover { box-shadow: 0 0 24px rgba(37,99,235,0.3); transform: translateY(-1px); }
        .pt-cta--ghost {
          background: transparent;
          border: 1px solid;
        }
        .pt-cta--ghost:hover { background: rgba(15,23,42,0.03); }

        .pt-footnote { text-align: center; color: var(--color-text-muted); font-size: 0.82rem; margin-top: 1.75rem; }

        @media (max-width: 900px) {
          .pt-grid { grid-template-columns: 1fr; max-width: 440px; margin: 0 auto; }
        }
        @media (max-width: 480px) {
          .pt-card { padding: 1.5rem 1.25rem; }
          .pt-price { font-size: 1.9rem; }
        }
      `})]})}])},25066,e=>{var r=e.i(43476),t=e.i(71645),a=e.i(7361);let o=[{num:"01",color:"#2563EB",title:"Discovery & Audit",duration:"Week 1",desc:"Deep-dive audit of your current digital presence. Competitor analysis, keyword gap identification, technical SEO audit, ad account analysis, and audience research.",deliverables:["Full SEO audit report","Competitor matrix","Keyword opportunity list","Ad account health score"],icon:"🔍"},{num:"02",color:"#4338CA",title:"Strategy Blueprint",duration:"Week 1–2",desc:"We build your 90-day growth blueprint using AI modeling to predict which channels will deliver the highest ROI for your specific business and audience.",deliverables:["90-day growth roadmap","Channel prioritization","Budget allocation model","KPI targets + benchmarks"],icon:"🗺️"},{num:"03",color:"#7C3AED",title:"Launch & Execute",duration:"Week 2–4",desc:"Campaigns go live. Content calendar activates. Technical fixes deploy. Every channel fires in coordination for maximum compounding effect from day one.",deliverables:["Campaigns live","Content pipeline active","Technical fixes deployed","Tracking & analytics set up"],icon:"🚀"},{num:"04",color:"#2563EB",title:"Optimize & Scale",duration:"Ongoing",desc:"AI continuously monitors performance. We A/B test, reallocate budget, refresh content, and expand winning strategies. Every week is better than the last.",deliverables:["Weekly optimization report","Monthly strategy review","Quarterly scaling plan","Real-time dashboard access"],icon:"📈"}];e.s(["default",0,function(){let e=(0,t.useRef)(null);return(0,a.F)(()=>{if(!e.current)return;let r=e.current.querySelector(".process-heading");if(r){let e=new a.k(r,{type:"lines,words"});e.lines.forEach(e=>{e.style.overflow="hidden"}),a.e.fromTo(e.words,{yPercent:120,opacity:0},{yPercent:0,opacity:1,stagger:.035,duration:.7,ease:"power3.out",scrollTrigger:{trigger:r,start:"top 88%",toggleActions:"play none none none"}})}a.e.fromTo([e.current.querySelector(".process-label"),e.current.querySelector(".process-subhead")],{opacity:0,y:20},{opacity:1,y:0,stagger:.1,duration:.6,ease:"power2.out",scrollTrigger:{trigger:e.current,start:"top 85%",toggleActions:"play none none none"}}),e.current.querySelectorAll(".ps-card").forEach((e,r)=>{a.e.fromTo(e,{opacity:0,x:r%2==0?-60:60,rotateY:r%2==0?-10:10},{opacity:1,x:0,rotateY:0,duration:.75,ease:"power3.out",scrollTrigger:{trigger:e,start:"top 80%",toggleActions:"play none none none"}});let t=e.querySelectorAll(".ps-deliverable");a.e.fromTo(t,{opacity:0,x:-12},{opacity:1,x:0,stagger:.06,duration:.45,ease:"power2.out",scrollTrigger:{trigger:e,start:"top 72%",toggleActions:"play none none none"}})}),e.current.querySelectorAll(".ps-step-num").forEach((e,r)=>{a.e.fromTo(e,{opacity:0,scale:.5,rotateY:90},{opacity:1,scale:1,rotateY:0,duration:.7,ease:"back.out(1.7)",delay:.1*r,scrollTrigger:{trigger:e,start:"top 85%",toggleActions:"play none none none"}})}),e.current.querySelectorAll(".ps-connector-line").forEach(e=>{a.e.fromTo(e,{scaleY:0,transformOrigin:"top center"},{scaleY:1,ease:"none",scrollTrigger:{trigger:e,start:"top 80%",end:"bottom 20%",scrub:.8}})}),a.e.to(e.current.querySelector(".process-orb"),{y:-80,ease:"none",scrollTrigger:{trigger:e.current,start:"top bottom",end:"bottom top",scrub:!0}})},e,[]),(0,r.jsxs)("section",{className:"process-section-v2 section-padding",ref:e,children:[(0,r.jsx)("div",{className:"process-orb","aria-hidden":"true"}),(0,r.jsxs)("div",{className:"container",style:{position:"relative",zIndex:1},children:[(0,r.jsxs)("div",{className:"section-center-header",children:[(0,r.jsx)("span",{className:"section-label process-label",children:"How We Work"}),(0,r.jsxs)("h2",{className:"process-heading",children:["From Zero to ",(0,r.jsx)("span",{className:"gradient-text-mint",children:"Measurable Growth"})]}),(0,r.jsx)("p",{className:"section-subtitle process-subhead",children:"A proven 4-step process that turns your marketing budget into compounding returns."})]}),(0,r.jsx)("div",{className:"ps-timeline",children:o.map((e,t)=>(0,r.jsxs)("div",{className:"ps-row",style:{"--step-color":e.color},children:[(0,r.jsxs)("div",{className:"ps-connector",children:[(0,r.jsxs)("div",{className:"ps-step-num",style:{color:e.color,borderColor:`${e.color}50`,background:`${e.color}12`,boxShadow:`0 0 0 0 ${e.color}40`},children:[(0,r.jsx)("span",{className:"ps-step-icon",children:e.icon}),(0,r.jsx)("span",{className:"ps-step-label",children:e.num})]}),t<o.length-1&&(0,r.jsxs)("div",{className:"ps-connector-line-wrap",children:[(0,r.jsx)("div",{className:"ps-connector-line-bg",style:{background:`linear-gradient(180deg, ${e.color}20, ${o[t+1].color}20)`}}),(0,r.jsx)("div",{className:"ps-connector-line",style:{background:`linear-gradient(180deg, ${e.color}, ${o[t+1].color})`}})]})]}),(0,r.jsx)("div",{className:"ps-card",children:(0,r.jsxs)("div",{className:"ps-card-inner",children:[(0,r.jsxs)("div",{className:"ps-card-head",children:[(0,r.jsx)("h3",{className:"ps-title",children:e.title}),(0,r.jsx)("span",{className:"ps-duration",style:{color:e.color,background:`${e.color}15`,borderColor:`${e.color}30`},children:e.duration})]}),(0,r.jsx)("p",{className:"ps-desc",children:e.desc}),(0,r.jsx)("div",{className:"ps-deliverables",children:e.deliverables.map(t=>(0,r.jsxs)("div",{className:"ps-deliverable",children:[(0,r.jsx)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:e.color,strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round",children:(0,r.jsx)("polyline",{points:"20 6 9 17 4 12"})}),(0,r.jsx)("span",{children:t})]},t))}),(0,r.jsx)("div",{className:"ps-card-accent",style:{background:`linear-gradient(90deg, ${e.color}, transparent 80%)`}})]})})]},e.num))})]}),(0,r.jsx)("style",{children:`
        .process-section-v2 {
          background: var(--color-bg);
          overflow: hidden;
          position: relative;
        }
        .process-orb {
          position: absolute; width: 700px; height: 700px;
          top: 50%; left: 50%; transform: translate(-50%, -50%);
          border-radius: 50%; filter: blur(120px); pointer-events: none;
          background: radial-gradient(circle, rgba(67,56,202,0.07) 0%, rgba(37,99,235,0.03) 50%, transparent 70%);
        }

        /* ── Header ──────────────────────────────────────────────── */
        .section-center-header { text-align: center; margin-bottom: clamp(3rem, 5vw, 5rem); }
        .section-subtitle { color: var(--color-text-secondary); max-width: 500px; margin: 1rem auto 0; }
        .process-heading {
          font-size: clamp(1.9rem, 3.2vw, 2.75rem);
          font-weight: 700; letter-spacing: -0.03em; line-height: 1.15;
          font-family: var(--font-display);
        }

        /* ── Timeline ────────────────────────────────────────────── */
        .ps-timeline { display: flex; flex-direction: column; gap: 0; }
        .ps-row {
          display: grid;
          grid-template-columns: 80px 1fr;
          gap: 1.75rem;
          position: relative;
        }

        /* ── Connector ────────────────────────────────────────────── */
        .ps-connector {
          display: flex; flex-direction: column; align-items: center; gap: 0;
        }
        .ps-step-num {
          width: 64px; height: 64px; border-radius: 50%; border: 2px solid;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          flex-shrink: 0; z-index: 2; position: relative; cursor: default;
          transform-style: preserve-3d;
          transition: box-shadow 0.3s ease, transform 0.3s ease;
        }
        .ps-step-num:hover {
          transform: scale(1.1) rotateY(12deg);
          box-shadow: 0 0 28px var(--step-color, #2563EB);
        }
        .ps-step-icon { font-size: 1.3rem; line-height: 1; }
        .ps-step-label {
          font-size: 0.55rem; font-weight: 700; letter-spacing: 0.06em;
          color: inherit; font-family: var(--font-display);
        }

        /* Connector line */
        .ps-connector-line-wrap {
          position: relative; width: 2px; flex: 1; min-height: 60px;
        }
        .ps-connector-line-bg,
        .ps-connector-line {
          position: absolute; inset: 0; width: 2px; border-radius: 2px;
        }
        .ps-connector-line { transform-origin: top center; }

        /* ── Card ─────────────────────────────────────────────────── */
        .ps-card { padding-bottom: 3.5rem; }
        .ps-row:last-child .ps-card { padding-bottom: 0; }
        .ps-card-inner {
          position: relative;
          background: var(--color-bg-card);
          border: 1px solid rgba(15, 23, 42, 0.07);
          border-radius: 20px;
          padding: 1.75rem 2rem;
          overflow: hidden;
          transition: border-color 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease;
        }
        .ps-card-inner:hover {
          border-color: color-mix(in srgb, var(--step-color) 25%, transparent);
          transform: translateX(6px);
          box-shadow: 0 4px 12px rgba(15,23,42,0.06), 0 14px 36px rgba(15,23,42,0.10);
        }
        .ps-card-accent {
          position: absolute; top: 0; left: 0; right: 0; height: 2px; border-radius: 2px 2px 0 0;
          opacity: 0; transition: opacity 0.3s ease;
        }
        .ps-card-inner:hover .ps-card-accent { opacity: 1; }

        .ps-card-head {
          display: flex; align-items: center; gap: 0.875rem;
          margin-bottom: 0.875rem; flex-wrap: wrap;
        }
        .ps-title { font-size: 1.2rem; font-weight: 800; color: var(--color-text-primary); }
        .ps-duration {
          font-size: 0.72rem; font-weight: 600; letter-spacing: 0.04em;
          padding: 0.25rem 0.75rem; border-radius: 100px; border: 1px solid;
        }
        .ps-desc {
          color: var(--color-text-secondary); line-height: 1.7; font-size: 0.925rem;
          margin-bottom: 1.5rem; max-width: 620px;
        }
        .ps-deliverables {
          display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem;
        }
        .ps-deliverable {
          display: flex; align-items: center; gap: 0.5rem;
          font-size: 0.78rem; color: var(--color-text-secondary);
        }

        /* ── Responsive ──────────────────────────────────────────── */
        @media (max-width: 600px) {
          .ps-row { grid-template-columns: 52px 1fr; gap: 1rem; }
          .ps-step-num { width: 46px; height: 46px; }
          .ps-step-icon { font-size: 1rem; }
          .ps-step-label { font-size: 0.5rem; }
          .ps-deliverables { grid-template-columns: 1fr; }
          .ps-card { padding-bottom: 2.5rem; }
          .ps-card-inner { padding: 1.25rem 1.25rem; }
          .ps-title { font-size: 1rem; }
          .ps-desc { font-size: 0.875rem; }
        }
        @media (max-width: 480px) {
          .ps-row { grid-template-columns: 44px 1fr; gap: 0.75rem; }
        }
      `})]})}])},1893,e=>{var r=e.i(43476),t=e.i(71645),a=e.i(22016),o=e.i(7361);let i=[{href:"/services/seo",title:"SEO Services",desc:"Improve qualified search visibility with technical SEO, content strategy, and authority building.",color:"#2563EB",num:"01"},{href:"/services/ppc",title:"PPC & Google Ads",desc:"Data-driven paid campaigns with AI bid optimization for maximum ROAS across Google and Meta.",color:"#4338CA",num:"02"},{href:"/services/social-media",title:"Social Media Marketing",desc:"Build audience, drive engagement, and convert followers into customers across all platforms.",color:"#7C3AED",num:"03"},{href:"/services/web-design",title:"Web Design & Dev",desc:"High-converting websites and landing pages built for speed, SEO, and beautiful UX.",color:"#2563EB",num:"04"},{href:"/services/content-marketing",title:"Content Marketing",desc:"AI-written, human-refined content that ranks, educates, and drives qualified traffic.",color:"#4338CA",num:"05"},{href:"/services",title:"Analytics & Reporting",desc:"Real-time dashboards, weekly reports, and AI-powered insights that actually make sense.",color:"#7C3AED",num:"06"}],s=[(0,r.jsxs)("svg",{width:"30",height:"30",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,r.jsx)("circle",{cx:"11",cy:"11",r:"8"}),(0,r.jsx)("path",{d:"m21 21-4.35-4.35"})]},"seo"),(0,r.jsxs)("svg",{width:"30",height:"30",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,r.jsx)("polyline",{points:"22,7 13.5,15.5 8.5,10.5 2,17"}),(0,r.jsx)("polyline",{points:"16,7 22,7 22,13"})]},"ppc"),(0,r.jsx)("svg",{width:"30",height:"30",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:(0,r.jsx)("path",{d:"M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"})},"social"),(0,r.jsxs)("svg",{width:"30",height:"30",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,r.jsx)("polyline",{points:"16 18 22 12 16 6"}),(0,r.jsx)("polyline",{points:"8 6 2 12 8 18"})]},"web"),(0,r.jsxs)("svg",{width:"30",height:"30",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,r.jsx)("path",{d:"M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"}),(0,r.jsx)("polyline",{points:"14 2 14 8 20 8"})]},"content"),(0,r.jsxs)("svg",{width:"30",height:"30",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,r.jsx)("line",{x1:"18",y1:"20",x2:"18",y2:"10"}),(0,r.jsx)("line",{x1:"12",y1:"20",x2:"12",y2:"4"}),(0,r.jsx)("line",{x1:"6",y1:"20",x2:"6",y2:"14"}),(0,r.jsx)("line",{x1:"2",y1:"20",x2:"22",y2:"20"})]},"analytics")];function n({children:e,color:a}){let i=(0,t.useRef)(null),s=(0,t.useRef)(null);return(0,t.useEffect)(()=>{let e=i.current,r=s.current;if(!e||!r)return;let t=t=>{if(!o.e)return;let{left:a,top:i,width:s,height:n}=e.getBoundingClientRect(),l=((t.clientX-a)/s-.5)*2,c=((t.clientY-i)/n-.5)*2;o.e.to(r,{x:16*l,y:10*c,rotateY:10*l,rotateX:-(6*c),duration:.25,ease:"power2.out",overwrite:"auto"})},a=()=>{o.e&&o.e.to(r,{x:0,y:0,rotateY:0,rotateX:0,duration:.55,ease:"elastic.out(1, 0.5)",overwrite:"auto"})};return e.addEventListener("mousemove",t),e.addEventListener("mouseleave",a),()=>{e.removeEventListener("mousemove",t),e.removeEventListener("mouseleave",a)}},[]),(0,r.jsx)("div",{ref:i,className:"sg-wrap",style:{"--service-color":a},children:t.default.cloneElement(e,{ref:s})})}e.s(["default",0,function(){let e=(0,t.useRef)(null);return(0,o.F)(()=>{if(!e.current)return;let r=e.current.querySelector(".sg-heading");if(r){let e=new o.k(r,{type:"lines,words"});e.lines.forEach(e=>{e.style.overflow="hidden"}),o.e.fromTo(e.words,{yPercent:120,opacity:0},{yPercent:0,opacity:1,stagger:.04,duration:.7,ease:"power3.out",scrollTrigger:{trigger:r,start:"top 88%",toggleActions:"play none none none"}})}let t=e.current.querySelectorAll(".sg-wrap");o.e.fromTo(t,{opacity:0,y:60,scale:.92},{opacity:1,y:0,scale:1,stagger:{amount:.45,grid:"auto",from:"start"},duration:.65,ease:"power3.out",scrollTrigger:{trigger:t[0],start:"top 80%",toggleActions:"play none none none"}}),o.e.fromTo([e.current.querySelector(".sg-label"),e.current.querySelector(".section-subtitle")],{opacity:0,y:20},{opacity:1,y:0,stagger:.1,duration:.55,ease:"power2.out",scrollTrigger:{trigger:e.current,start:"top 85%",toggleActions:"play none none none"}})},e,[]),(0,r.jsxs)("section",{className:"sg-section section-padding",ref:e,style:{background:"var(--color-bg-dark)"},children:[(0,r.jsxs)("div",{className:"container",children:[(0,r.jsxs)("div",{className:"section-center-header",children:[(0,r.jsx)("span",{className:"section-label sg-label",children:"What We Do"}),(0,r.jsxs)("h2",{className:"sg-heading",children:["What We Do ",(0,r.jsx)("span",{className:"gradient-text-mint",children:"Best"})]}),(0,r.jsx)("p",{className:"section-subtitle",children:"Six core disciplines. One integrated strategy. Measurable results."})]}),(0,r.jsx)("div",{className:"sg-grid",children:i.map((e,t)=>(0,r.jsx)(n,{color:e.color,index:t,children:(0,r.jsxs)(a.default,{href:e.href,className:"sg-card sheen lift",children:[(0,r.jsx)("span",{className:"sg-card-num",style:{color:e.color},children:e.num}),(0,r.jsxs)("div",{className:"sg-card-top",children:[(0,r.jsx)("div",{className:"sg-icon",style:{color:e.color,background:`${e.color}14`},children:s[t]}),(0,r.jsx)("svg",{className:"sg-arrow",width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:(0,r.jsx)("path",{d:"M7 17L17 7M17 7H7M17 7v10"})})]}),(0,r.jsx)("h3",{className:"sg-title",children:e.title}),(0,r.jsx)("p",{className:"sg-desc",children:e.desc}),(0,r.jsxs)("span",{className:"sg-cta",style:{color:e.color},children:["Explore Service",(0,r.jsx)("svg",{width:"12",height:"12",viewBox:"0 0 16 16",fill:"none",children:(0,r.jsx)("path",{d:"M3 8h10M9 4l4 4-4 4",stroke:"currentColor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round"})})]}),(0,r.jsx)("div",{className:"sg-card-glow",style:{background:`radial-gradient(circle at 30% 30%, ${e.color}18, transparent 60%)`}}),(0,r.jsx)("div",{className:"sg-card-border-top",style:{background:`linear-gradient(90deg, ${e.color}90, transparent)`}})]})},e.title))}),(0,r.jsx)("div",{className:"sg-footer",children:(0,r.jsxs)(a.default,{href:"/services",className:"sg-all-link",children:["View All 14 Services",(0,r.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:(0,r.jsx)("path",{d:"M5 12h14M12 5l7 7-7 7"})})]})})]}),(0,r.jsx)("style",{children:`
        /* ── Section ─────────────────────────────────────────────── */
        .sg-section { overflow: hidden; }
        .section-center-header { text-align: center; margin-bottom: 3.5rem; }
        .section-subtitle { color: var(--color-text-secondary); max-width: 500px; margin: 1rem auto 0; }

        /* ── Heading ─────────────────────────────────────────────── */
        .sg-heading {
          font-size: clamp(1.9rem, 3.2vw, 2.75rem);
          font-weight: 700; letter-spacing: -0.03em; line-height: 1.15;
          font-family: var(--font-display);
        }

        /* ── Grid ────────────────────────────────────────────────── */
        .sg-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.25rem;
        }

        /* ── Wrap (magnetic host) ─────────────────────────────────── */
        .sg-wrap {
          position: relative;
          border-radius: 20px;
          perspective: 900px;
        }

        /* ── Card ────────────────────────────────────────────────── */
        .sg-card {
          position: relative;
          display: flex; flex-direction: column; gap: 0.875rem;
          padding: 1.875rem 1.875rem 1.625rem;
          background: var(--color-bg-card);
          border: 1px solid rgba(15, 23, 42, 0.07);
          border-radius: 20px;
          text-decoration: none; overflow: hidden;
          transform-style: preserve-3d;
          transition: border-color 0.3s ease;
          will-change: transform;
        }
        .sg-wrap:hover .sg-card {
          border-color: color-mix(in srgb, var(--service-color) 28%, transparent);
        }
        .sg-wrap:hover .sg-card-border-top { opacity: 1; }
        .sg-wrap:hover .sg-card-glow { opacity: 1; }
        .sg-wrap:hover .sg-arrow {
          opacity: 1;
          transform: translateX(3px) translateY(-3px);
        }
        .sg-wrap:hover .sg-icon {
          transform: translateZ(20px) scale(1.08);
        }

        /* Card decorative elements */
        .sg-card-glow {
          position: absolute; inset: 0; pointer-events: none;
          opacity: 0; transition: opacity 0.3s ease;
        }
        .sg-card-border-top {
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          border-radius: 2px 2px 0 0;
          opacity: 0; transition: opacity 0.3s ease;
        }

        /* Card number */
        .sg-card-num {
          font-size: 0.65rem; font-weight: 700; letter-spacing: 0.08em;
          font-family: var(--font-mono); opacity: 0.6;
        }

        /* Top row */
        .sg-card-top {
          display: flex; align-items: flex-start; justify-content: space-between;
        }
        .sg-icon {
          width: 56px; height: 56px;
          display: flex; align-items: center; justify-content: center;
          border-radius: 14px;
          transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
          transform-style: preserve-3d;
        }
        .sg-arrow {
          color: rgba(15, 23, 42, 0.4);
          opacity: 0;
          transition: opacity 0.25s ease, transform 0.25s ease;
          flex-shrink: 0;
        }

        .sg-title {
          font-size: 1.08rem; font-weight: 800;
          color: var(--color-text-primary);
          font-family: var(--font-display); letter-spacing: -0.01em;
        }
        .sg-desc {
          font-size: 0.83rem; color: var(--color-text-secondary);
          line-height: 1.65; flex: 1;
        }
        .sg-cta {
          display: flex; align-items: center; gap: 5px;
          font-size: 0.78rem; font-weight: 700;
          font-family: var(--font-display); letter-spacing: -0.01em;
          transition: gap 0.2s ease;
        }
        .sg-wrap:hover .sg-cta { gap: 8px; }

        /* ── Footer ──────────────────────────────────────────────── */
        .sg-footer { display: flex; justify-content: center; margin-top: 2.5rem; }
        .sg-all-link {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 0.75rem 1.75rem;
          background: rgba(15, 23, 42, 0.05);
          border: 1px solid rgba(15, 23, 42, 0.12);
          border-radius: 100px;
          color: var(--color-text-secondary);
          font-size: 0.875rem; font-weight: 600;
          text-decoration: none;
          transition: all 0.25s ease;
          font-family: var(--font-display);
        }
        .sg-all-link:hover {
          background: rgba(15, 23, 42, 0.08);
          border-color: rgba(37,99,235,0.3);
          color: #2563EB;
          gap: 12px;
        }

        /* ── Responsive ──────────────────────────────────────────── */
        @media (max-width: 900px) {
          .sg-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 600px) {
          .sg-grid { grid-template-columns: 1fr; gap: 1rem; }
          .section-center-header { margin-bottom: 2.5rem; }
          .sg-card { padding: 1.5rem; }
        }
        @media (max-width: 480px) {
          .sg-card { padding: 1.25rem; gap: 0.75rem; }
        }
      `})]})}])},72379,e=>{var r=e.i(43476),t=e.i(71645),a=e.i(7361);let o=[{value:90,suffix:" Days",prefix:"",label:"Planning Horizon",color:"#2563EB",icon:"🚀",desc:"Priorities for the next quarter",gradient:"linear-gradient(135deg, rgba(37,99,235,0.18) 0%, rgba(37,99,235,0.04) 100%)",glowColor:"rgba(37,99,235,0.25)"},{value:14,suffix:"+",prefix:"",label:"Services Offered",color:"#4338CA",icon:"⚙️",desc:"SEO, Ads, Web, AI & more",gradient:"linear-gradient(135deg, rgba(67,56,202,0.18) 0%, rgba(67,56,202,0.04) 100%)",glowColor:"rgba(67,56,202,0.25)"},{value:0,suffix:"Delhi",prefix:"",label:"Based in India",color:"#7C3AED",icon:"📍",desc:"See our work and contact details",gradient:"linear-gradient(135deg, rgba(124,58,237,0.18) 0%, rgba(124,58,237,0.04) 100%)",glowColor:"rgba(124,58,237,0.25)"},{value:0,suffix:" Lock-in",prefix:"No",label:"Monthly Plans",color:"#2563EB",icon:"🔓",desc:"Month-to-month contracts",gradient:"linear-gradient(135deg, rgba(37,99,235,0.18) 0%, rgba(37,99,235,0.04) 100%)",glowColor:"rgba(37,99,235,0.25)"},{value:0,suffix:"Guides",prefix:"",label:"Practical Reading",color:"#4338CA",icon:"📝",desc:"SEO & marketing content",gradient:"linear-gradient(135deg, rgba(67,56,202,0.18) 0%, rgba(67,56,202,0.04) 100%)",glowColor:"rgba(67,56,202,0.25)"},{value:1,suffix:" day",prefix:"",label:"Response Time",color:"#7C3AED",icon:"⚡",desc:"Business-day response target",gradient:"linear-gradient(135deg, rgba(124,58,237,0.18) 0%, rgba(124,58,237,0.04) 100%)",glowColor:"rgba(124,58,237,0.25)"}];e.s(["default",0,function(){let e=(0,t.useRef)(null);return(0,a.F)(()=>{if(!e.current)return;let r=e.current.querySelector(".stats-heading");if(r){let e=new a.k(r,{type:"lines,words"});a.e.fromTo(e.words,{opacity:0,yPercent:110,rotateX:-30},{opacity:1,yPercent:0,rotateX:0,stagger:.04,duration:.75,ease:"power3.out",scrollTrigger:{trigger:r,start:"top 85%",toggleActions:"play none none none"}})}a.e.fromTo(e.current.querySelector(".stats-section-label"),{opacity:0,y:16},{opacity:1,y:0,duration:.6,ease:"power2.out",scrollTrigger:{trigger:e.current,start:"top 85%"}});let t=e.current.querySelectorAll(".stat-card-v2");a.e.fromTo(t,{opacity:0,y:50,scale:.92},{opacity:1,y:0,scale:1,stagger:{amount:.45,from:"start"},duration:.65,ease:"power3.out",scrollTrigger:{trigger:t[0],start:"top 82%",toggleActions:"play none none none"}});let o=e.current.querySelector(".stats-bg-orb");o&&a.e.to(o,{y:-60,ease:"none",scrollTrigger:{trigger:e.current,start:"top bottom",end:"bottom top",scrub:!0}})},e,[]),(0,r.jsxs)("section",{className:"stats-section-v2",ref:e,children:[(0,r.jsx)("div",{className:"stats-bg-orb","aria-hidden":"true"}),(0,r.jsx)("div",{className:"stats-grid-bg","aria-hidden":"true"}),(0,r.jsxs)("div",{className:"container",children:[(0,r.jsxs)("div",{className:"stats-header-v2",children:[(0,r.jsx)("span",{className:"section-label stats-section-label",children:"Our Approach"}),(0,r.jsxs)("h2",{className:"stats-heading",children:["How we ",(0,r.jsx)("span",{className:"gradient-text-mint",children:"work"})]}),(0,r.jsx)("p",{className:"stats-subhead",children:"Explore our services, read our guides and review the work we share."})]}),(0,r.jsx)("div",{className:"stats-grid-v2",children:o.map(e=>(0,r.jsxs)("div",{className:"stat-card-v2",style:{background:e.gradient,"--glow":e.glowColor,"--accent":e.color},children:[(0,r.jsxs)("div",{className:"sc-top",children:[(0,r.jsx)("span",{className:"sc-icon",children:e.icon}),(0,r.jsx)("span",{className:"sc-tag",style:{color:e.color,borderColor:`${e.color}30`,background:`${e.color}0F`},children:e.desc})]}),(0,r.jsx)("div",{className:"sc-number-wrap",children:(0,r.jsx)("span",{className:"stat-num",style:{color:e.color},children:e.value>0?`${e.prefix}${e.value}${e.suffix}`:`${e.prefix}${e.suffix}`})}),(0,r.jsx)("div",{className:"sc-label",children:e.label}),(0,r.jsx)("div",{className:"sc-glow-border"})]},e.label))}),(0,r.jsxs)("div",{className:"stats-cta-strip",children:[(0,r.jsx)("span",{className:"stats-cta-text",children:"Join growth-focused brands scaling with AI-powered digital marketing"}),(0,r.jsx)("a",{href:"/contact",className:"btn btn-primary",children:"Start Your Growth Audit →"})]})]}),(0,r.jsx)("style",{children:`
        /* ── Section base ─────────────────────────────────────────── */
        .stats-section-v2 {
          position: relative;
          padding: clamp(80px, 10vw, 140px) 0;
          background: var(--color-bg-dark);
          overflow: hidden;
        }

        /* Faint dot grid */
        .stats-grid-bg {
          position: absolute; inset: 0; pointer-events: none;
          background-image: radial-gradient(circle, rgba(67,56,202,0.08) 1px, transparent 1px);
          background-size: 40px 40px;
          mask-image: radial-gradient(ellipse 70% 80% at 50% 50%, black 10%, transparent 70%);
          -webkit-mask-image: radial-gradient(ellipse 70% 80% at 50% 50%, black 10%, transparent 70%);
        }

        .stats-bg-orb {
          position: absolute; pointer-events: none;
          width: 800px; height: 800px;
          top: 50%; left: 50%; transform: translate(-50%, -50%);
          border-radius: 50%; filter: blur(120px);
          background: radial-gradient(circle, rgba(67,56,202,0.09) 0%, rgba(37,99,235,0.04) 50%, transparent 70%);
        }

        /* ── Header ───────────────────────────────────────────────── */
        .stats-header-v2 {
          text-align: center;
          margin-bottom: clamp(2.5rem, 5vw, 4.5rem);
        }
        .stats-section-label { display: block; margin-bottom: 1rem; }
        .stats-heading {
          font-size: clamp(1.9rem, 3.2vw, 2.8rem);
          font-weight: 700;
          letter-spacing: -0.03em;
          line-height: 1.15;
          font-family: var(--font-display);
          overflow: hidden; /* clips SplitText lines */
        }
        .stats-subhead {
          margin-top: 0.875rem;
          color: var(--color-text-secondary);
          font-size: 1rem;
        }

        /* ── Cards grid ───────────────────────────────────────────── */
        .stats-grid-v2 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.25rem;
        }

        /* ── Card ─────────────────────────────────────────────────── */
        .stat-card-v2 {
          position: relative;
          padding: 1.75rem 1.75rem 1.5rem;
          border-radius: 20px;
          border: 1px solid rgba(15, 23, 42, 0.07);
          overflow: hidden;
          cursor: default;
          transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1),
                      border-color 0.3s ease;
        }
        .stat-card-v2::after {
          content: '';
          position: absolute; inset: 0; border-radius: inherit;
          box-shadow: 0 0 0 1px var(--glow, transparent);
          opacity: 0; transition: opacity 0.3s ease;
          pointer-events: none;
        }
        .stat-card-v2:hover {
          transform: translateY(-6px);
          border-color: color-mix(in srgb, var(--accent) 30%, transparent);
        }
        .stat-card-v2:hover::after { opacity: 1; }
        .stat-card-v2:hover .sc-glow-border { opacity: 1; }

        /* Glow border top */
        .sc-glow-border {
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: var(--accent, #2563EB);
          border-radius: 2px 2px 0 0;
          opacity: 0; transition: opacity 0.3s ease;
        }

        /* ── Top row ──────────────────────────────────────────────── */
        .sc-top {
          display: flex; align-items: center;
          justify-content: space-between; gap: 0.75rem;
          margin-bottom: 1.25rem;
          flex-wrap: wrap;
        }
        .sc-icon { font-size: 1.75rem; line-height: 1; flex-shrink: 0; }
        .sc-tag {
          font-size: 0.62rem; font-weight: 600; letter-spacing: 0.06em;
          padding: 3px 10px; border-radius: 100px; border: 1px solid;
          white-space: nowrap;
        }

        /* ── Number ───────────────────────────────────────────────── */
        .sc-number-wrap { margin-bottom: 0.375rem; }
        .stat-num {
          font-family: var(--font-display);
          font-size: clamp(2rem, 3.5vw, 3rem);
          font-weight: 700;
          letter-spacing: -0.04em;
          line-height: 1;
          display: block;
        }

        /* ── Label ────────────────────────────────────────────────── */
        .sc-label {
          font-size: 0.85rem; font-weight: 700;
          color: var(--color-text-primary);
          margin-bottom: 1.25rem;
        }

        /* ── Bottom CTA strip ─────────────────────────────────────── */
        .stats-cta-strip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
          margin-top: clamp(2.5rem, 4vw, 4rem);
          padding: 1.5rem 2rem;
          background: rgba(15, 23, 42, 0.03);
          border: 1px solid rgba(15, 23, 42, 0.08);
          border-radius: 16px;
          flex-wrap: wrap;
        }
        .stats-cta-text {
          font-size: 0.95rem;
          color: var(--color-text-secondary);
          max-width: 480px;
          line-height: 1.5;
        }

        /* ── Responsive ───────────────────────────────────────────── */
        @media (max-width: 1024px) {
          .stats-grid-v2 { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 640px) {
          .stats-grid-v2 { grid-template-columns: 1fr; }
          .stat-card-v2 { padding: 1.5rem; }
          .stats-cta-strip { flex-direction: column; text-align: center; }
          .stats-cta-strip .btn { width: 100%; justify-content: center; }
        }
      `})]})}])},52221,e=>{var r=e.i(43476),t=e.i(71645),a=e.i(22016),o=e.i(25164),i=e.i(7361);let s=[{slug:"smartworld-india",name:"Smartworld India",url:"https://smartworldindia.com",category:"Real Estate"},{slug:"m3m-antalya-hills",name:"M3M Antalya Hills",url:"https://m3mantalyahills.in",category:"Real Estate"},{slug:"opulent-echoes",name:"Opulent Echoes",url:"https://opulentechoes.com",category:"Fashion"},{slug:"monk-mei",name:"Monk & Mei",url:"https://monkandmei.com",category:"Fashion"},{slug:"fine-silver-jewels",name:"Fine Silver Jewels",url:"https://finesilverjewels.com",category:"Jewelry"},{slug:"label-iris",name:"Label Iris",url:"https://labeliris.com",category:"Fashion"},{slug:"autonexus",name:"AutoNexus",url:"https://autonexus.in",category:"Automotive"},{slug:"detailing-bull",name:"Detailing Bull",url:"https://detailingbull.com",category:"Automotive"},{slug:"let-s-blujam",name:"Let's Blujam",url:"https://letsblujam.com",category:"Hospitality"},{slug:"shiftkey-labs",name:"ShiftKey Labs",url:"https://shiftkeylabs.ca",category:"IT Services"},{slug:"skillzrevo",name:"SkillzRevo",url:"https://skillzrevo.com",category:"Ed-Tech"},{slug:"verma-driving-school",name:"Verma Driving School",url:"https://vermadrivingschool.com.au",category:"Driving"},{slug:"craze-neurons",name:"Craze Neurons",url:"https://crazeneurons.com",category:"Education"},{slug:"fin-trench",name:"Fin-Trench",url:"https://fin-trench.com",category:"Finance"},{slug:"ledgerprime",name:"LedgerPrime",url:"https://ledgerprime.in",category:"Accounting"},{slug:"dollars-accounting",name:"Dollars Accounting",url:"https://dollarsaccounting.com",category:"Accounting"}],n=[...s,...s];e.s(["default",0,function(){let e=(0,t.useRef)(null),l=(0,t.useRef)(null);return(0,i.F)(()=>{if(!l.current)return;let r=l.current.scrollWidth/2;i.e.to(l.current,{x:-r,duration:38,ease:"none",repeat:-1,modifiers:{x:i.e.utils.unitize(e=>parseFloat(e)%r)}});let t=e.current?.querySelector(".trusted-header");t&&i.e.fromTo(t,{opacity:0,y:24},{opacity:1,y:0,duration:.7,ease:"power2.out",scrollTrigger:{trigger:e.current,start:"top 85%"}})},e,[]),(0,r.jsxs)("section",{className:"trusted-by-v2",ref:e,children:[(0,r.jsxs)("div",{className:"container trusted-header",children:[(0,r.jsxs)("div",{className:"tb-left",children:[(0,r.jsx)("p",{className:"tb-eyebrow",children:"Trusted by growth-focused brands"}),(0,r.jsx)("p",{className:"tb-sub",children:"Selected websites · India and international markets"}),(0,r.jsx)(a.default,{href:"/portfolio",style:{display:"inline-block",marginTop:"0.6rem",color:"#2563EB",fontSize:"0.85rem",fontWeight:600,textDecoration:"none"},children:"See the real client sites we've built →"})]}),(0,r.jsx)("div",{className:"tb-stats",children:[{label:"Websites",value:"Selected"},{label:"Markets",value:"India + global"},{label:"Proof",value:"Open links"}].map(({label:e,value:t})=>(0,r.jsxs)("div",{className:"tb-stat",children:[(0,r.jsx)("span",{className:"tb-stat-num",children:t}),(0,r.jsx)("span",{className:"tb-stat-label",children:e})]},e))})]}),(0,r.jsx)("div",{className:"tb-marquee-wrap",onMouseEnter:()=>{i.e.globalTimeline.getChildren(!0,!1,!0).forEach(e=>{e.targets&&e.targets().includes(l.current)&&e.pause()})},onMouseLeave:()=>{i.e.globalTimeline.getChildren(!0,!1,!0).forEach(e=>{e.targets&&e.targets().includes(l.current)&&e.resume()})},children:(0,r.jsx)("div",{className:"tb-track",children:(0,r.jsx)("div",{ref:l,className:"tb-row",children:n.map((e,t)=>(0,r.jsxs)("a",{href:e.url,target:"_blank",rel:"noopener noreferrer",className:"tb-shot","aria-hidden":t>=s.length||void 0,tabIndex:t>=s.length?-1:void 0,children:[(0,r.jsxs)("span",{className:"tb-shot-frame",children:[(0,r.jsx)(o.default,{src:`/clients/${e.slug}.webp`,alt:`${e.name} website built by TechGeekStudio`,width:640,height:400,loading:"lazy"}),(0,r.jsx)("span",{className:"tb-shot-open",children:"Open site ↗"})]}),(0,r.jsxs)("span",{className:"tb-shot-meta",children:[(0,r.jsx)("span",{className:"tb-shot-name",children:e.name}),(0,r.jsx)("span",{className:"tb-shot-cat",children:e.category})]})]},`${e.slug}-${t}`))})})}),(0,r.jsx)("style",{children:`
        .trusted-by-v2 {
          padding: clamp(40px, 6vw, 64px) 0;
          background: var(--color-bg-card);
          border-top:    1px solid rgba(15,23,42,0.03);
          border-bottom: 1px solid rgba(15,23,42,0.03);
          overflow: hidden;
        }

        /* ── Header ─────────────────────────────────────────────── */
        .trusted-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
          margin-bottom: 2rem;
          flex-wrap: wrap;
        }
        .tb-left { display: flex; flex-direction: column; gap: 0.25rem; }
        .tb-eyebrow {
          font-size: 0.72rem; letter-spacing: 0.12em;
          text-transform: uppercase; color: var(--color-text-secondary);
          font-family: var(--font-mono);
        }
        .tb-sub { font-size: 0.75rem; color: var(--color-text-muted); }

        .tb-stats {
          display: flex; gap: 2rem; align-items: center; flex-wrap: wrap;
        }
        .tb-stat { display: flex; flex-direction: column; align-items: center; gap: 2px; }
        .tb-stat-num {
          font-family: var(--font-display);
          font-size: 1.35rem; font-weight: 700;
          color: #2563EB; line-height: 1; letter-spacing: -0.03em;
        }
        .tb-stat-label { font-size: 0.65rem; color: var(--color-text-muted); font-weight: 600; }

        /* ── Screenshot cards ────────────────────────────────────── */
        .tb-shot { display: flex; flex-direction: column; gap: 8px; width: 260px; flex-shrink: 0; text-decoration: none; }
        .tb-shot-frame {
          position: relative; display: block; overflow: hidden;
          border-radius: 14px; border: 1px solid var(--color-border);
          background: #fff; aspect-ratio: 16 / 10;
          box-shadow: 0 6px 20px rgba(15,23,42,0.07);
          transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease;
        }
        .tb-shot-frame img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
        .tb-shot-open {
          position: absolute; inset: auto 0 0 0; padding: 7px 10px;
          font-size: 0.72rem; font-weight: 700; color: #fff;
          background: linear-gradient(to top, rgba(15,23,42,0.82), rgba(15,23,42,0));
          opacity: 0; transition: opacity .25s ease;
        }
        .tb-shot:hover .tb-shot-frame, .tb-shot:focus-visible .tb-shot-frame {
          transform: translateY(-4px); border-color: #2563EB;
          box-shadow: 0 14px 34px rgba(37,99,235,0.18);
        }
        .tb-shot:hover .tb-shot-open, .tb-shot:focus-visible .tb-shot-open { opacity: 1; }
        .tb-shot-meta { display: flex; align-items: baseline; gap: 8px; padding-left: 2px; }
        .tb-shot-name { font-size: 0.85rem; font-weight: 700; color: var(--color-text-primary); }
        .tb-shot-cat { font-size: 0.7rem; color: var(--color-text-secondary); }
        @media (max-width: 600px) { .tb-shot { width: 210px; } }
        @media (prefers-reduced-motion: reduce) { .tb-shot-frame { transition: none; } }

        /* ── Marquee wrapper ─────────────────────────────────────── */
        .tb-marquee-wrap {
          display: flex; flex-direction: column; gap: 0.75rem;
          cursor: default;
        }
        .tb-track {
          position: relative; overflow: hidden;
          mask-image: linear-gradient(90deg, transparent, black 6%, black 94%, transparent);
          -webkit-mask-image: linear-gradient(90deg, transparent, black 6%, black 94%, transparent);
        }
        .tb-row {
          display: flex; gap: 0.75rem;
          will-change: transform;
          white-space: nowrap;
          width: max-content;
        }

        /* ── Chips ───────────────────────────────────────────────── */
        .tb-chip {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 0.65rem 1.25rem;
          background: rgba(15,23,42,0.03);
          border: 1px solid rgba(15, 23, 42, 0.08);
          border-radius: 100px;
          flex-shrink: 0;
          transition: border-color 0.25s, background 0.25s;
        }
        .tb-chip:hover {
          background: rgba(15, 23, 42, 0.07);
          border-color: color-mix(in srgb, var(--chip-color) 30%, transparent);
        }
        .tb-chip--alt {
          background: rgba(15, 23, 42, 0.025);
          border-color: rgba(15, 23, 42, 0.05);
        }
        .tb-chip-dot {
          width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; opacity: 0.8;
        }
        .tb-chip-name {
          font-size: 0.875rem; font-weight: 700;
          color: var(--color-text-primary);
          letter-spacing: -0.01em;
        }
        .tb-chip-cat {
          font-size: 0.65rem; color: var(--color-text-secondary);
          background: rgba(15, 23, 42, 0.06);
          border-radius: 20px; padding: 2px 8px;
        }

        /* ── Responsive ──────────────────────────────────────────── */
        @media (max-width: 640px) {
          .tb-stats { gap: 1.25rem; }
          .tb-stat-num { font-size: 1.1rem; }
          .trusted-header { flex-direction: column; align-items: flex-start; }
        }
      `})]})}])},16156,e=>{var r=e.i(43476),t=e.i(71645),a=e.i(7361);let o=[{icon:(0,r.jsxs)("svg",{width:"26",height:"26",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,r.jsx)("path",{d:"M12 2L2 7l10 5 10-5-10-5z"}),(0,r.jsx)("path",{d:"M2 17l10 5 10-5"}),(0,r.jsx)("path",{d:"M2 12l10 5 10-5"})]}),color:"#2563EB",title:"AI-First Methodology",desc:"Every strategy, campaign, and content piece starts with AI-powered analysis and is refined by human expertise — not bolted on as an afterthought."},{icon:(0,r.jsxs)("svg",{width:"26",height:"26",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,r.jsx)("circle",{cx:"12",cy:"12",r:"10"}),(0,r.jsx)("polyline",{points:"12 6 12 12 16 14"})]}),color:"#4338CA",title:"Fast, Structured Onboarding",desc:"We start with access, measurement, and priority mapping so the first sprint focuses on the work most likely to move pipeline."},{icon:(0,r.jsxs)("svg",{width:"26",height:"26",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,r.jsx)("line",{x1:"18",y1:"20",x2:"18",y2:"10"}),(0,r.jsx)("line",{x1:"12",y1:"20",x2:"12",y2:"4"}),(0,r.jsx)("line",{x1:"6",y1:"20",x2:"6",y2:"14"}),(0,r.jsx)("line",{x1:"2",y1:"20",x2:"22",y2:"20"})]}),color:"#7C3AED",title:"Transparent ROI Reporting",desc:"Real-time dashboards. Weekly reports showing exactly what's working and what isn't. No vanity metrics — only revenue, leads, and conversions."},{icon:(0,r.jsxs)("svg",{width:"26",height:"26",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,r.jsx)("path",{d:"M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"}),(0,r.jsx)("circle",{cx:"9",cy:"7",r:"4"}),(0,r.jsx)("path",{d:"M23 21v-2a4 4 0 0 0-3-3.87"}),(0,r.jsx)("path",{d:"M16 3.13a4 4 0 0 1 0 7.75"})]}),color:"#2563EB",title:"Experienced Specialists",desc:"Bring the right mix of strategy, SEO, paid media, content, and conversion skills to the priorities agreed for your engagement."},{icon:(0,r.jsx)("svg",{width:"26",height:"26",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:(0,r.jsx)("path",{d:"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"})}),color:"#4338CA",title:"No Lock-in Contracts",desc:"Flexible engagements. We earn your business through clarity, useful delivery, and transparent reporting — not lock-ins."},{icon:(0,r.jsx)("svg",{width:"26",height:"26",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:(0,r.jsx)("polygon",{points:"13 2 3 14 12 14 11 22 21 10 12 10 13 2"})}),color:"#7C3AED",title:"Measurable Growth Roadmaps",desc:"Every engagement is tied to a 90-day roadmap, baseline metrics, experiments, and clear next actions so progress is visible early."}];e.s(["default",0,function(){let e=(0,t.useRef)(null);return(0,a.F)(()=>{if(!e.current)return;let r=e.current.querySelector(".why-heading");if(r){let e=new a.k(r,{type:"lines,words"});e.lines.forEach(e=>{e.style.overflow="hidden"}),a.e.fromTo(e.words,{yPercent:120,opacity:0},{yPercent:0,opacity:1,stagger:.04,duration:.75,ease:"power3.out",scrollTrigger:{trigger:r,start:"top 85%",toggleActions:"play none none none"}})}a.e.fromTo([e.current.querySelector(".why-label"),e.current.querySelector(".why-body")],{opacity:0,x:-40},{opacity:1,x:0,stagger:.08,duration:.7,ease:"power2.out",scrollTrigger:{trigger:e.current,start:"top 80%",toggleActions:"play none none none"}});let t=e.current.querySelector(".why-stat-card");if(t){a.e.fromTo(t,{opacity:0,y:40,rotateX:20},{opacity:1,y:0,rotateX:0,duration:.8,ease:"power3.out",delay:.2,scrollTrigger:{trigger:t,start:"top 85%",toggleActions:"play none none none"}});let e=t.querySelector(".why-stat-num");if(e){let r={val:0};a.e.to(r,{val:90,duration:2,ease:"power2.out",scrollTrigger:{trigger:t,start:"top 85%",toggleActions:"play none none none"},onUpdate(){e.textContent=Math.round(r.val).toString()},onComplete(){e.textContent="90"}})}}let o=e.current.querySelectorAll(".why-card");a.e.fromTo(o,{opacity:0,y:40,scale:.96},{opacity:1,y:0,scale:1,stagger:{amount:.4,from:"start"},duration:.6,ease:"power3.out",scrollTrigger:{trigger:o[0],start:"top 80%",toggleActions:"play none none none"}}),a.e.to(e.current.querySelector(".why-orb-1"),{y:-60,ease:"none",scrollTrigger:{trigger:e.current,start:"top bottom",end:"bottom top",scrub:!0}}),a.e.to(e.current.querySelector(".why-orb-2"),{y:80,ease:"none",scrollTrigger:{trigger:e.current,start:"top bottom",end:"bottom top",scrub:!0}})},e,[]),(0,r.jsxs)("section",{className:"why-us-v2 section-padding",ref:e,children:[(0,r.jsx)("div",{className:"why-orb-1","aria-hidden":"true"}),(0,r.jsx)("div",{className:"why-orb-2","aria-hidden":"true"}),(0,r.jsxs)("div",{className:"container why-inner",children:[(0,r.jsxs)("div",{className:"why-left",children:[(0,r.jsx)("span",{className:"section-label why-label",children:"Why TechGeekStudio"}),(0,r.jsxs)("h2",{className:"why-heading",children:["Why hire us",(0,r.jsx)("br",{}),(0,r.jsx)("span",{className:"gradient-text-violet",children:"instead of a bigger"}),(0,r.jsx)("br",{}),"agency."]}),(0,r.jsx)("p",{className:"why-body",children:"Most agencies sell you a package. We build a system around your search demand, paid-media waste, landing-page friction, and follow-up gaps."}),(0,r.jsxs)("div",{className:"why-stat-card",style:{perspective:"900px",transformStyle:"preserve-3d"},children:[(0,r.jsx)("div",{className:"why-stat-glow"}),(0,r.jsxs)("div",{className:"why-stat-num-wrap",children:[(0,r.jsx)("span",{className:"why-stat-num",children:"0"}),(0,r.jsx)("span",{className:"why-stat-days",children:"Days"})]}),(0,r.jsx)("div",{className:"why-stat-label",children:"Growth Roadmap — priorities agreed for the first 30 days"}),(0,r.jsx)("div",{className:"why-stat-badges",children:["SEO","PPC","Content","CRO"].map(e=>(0,r.jsx)("span",{className:"why-stat-badge",children:e},e))})]})]}),(0,r.jsx)("div",{className:"why-grid",children:o.map(e=>(0,r.jsxs)("div",{className:"why-card",style:{"--card-accent":e.color},children:[(0,r.jsx)("div",{className:"why-card-icon",style:{color:e.color,background:`${e.color}15`},children:e.icon}),(0,r.jsxs)("div",{className:"why-card-content",children:[(0,r.jsx)("h3",{className:"why-card-title",children:e.title}),(0,r.jsx)("p",{className:"why-card-desc",children:e.desc})]}),(0,r.jsx)("div",{className:"why-card-accent",style:{background:e.color}})]},e.title))})]}),(0,r.jsx)("style",{children:`
        .why-us-v2 {
          position: relative;
          background: linear-gradient(180deg, var(--color-bg-dark) 0%, var(--color-bg) 100%);
          overflow: hidden;
        }

        /* Orbs */
        .why-orb-1, .why-orb-2 {
          position: absolute; border-radius: 50%; pointer-events: none; filter: blur(90px);
        }
        .why-orb-1 {
          width: 550px; height: 550px; top: -120px; left: -160px;
          background: radial-gradient(circle, rgba(67,56,202,0.13), transparent 70%);
        }
        .why-orb-2 {
          width: 420px; height: 420px; bottom: 0; right: -120px;
          background: radial-gradient(circle, rgba(37,99,235,0.09), transparent 70%);
        }

        /* ── Layout ──────────────────────────────────────────────── */
        .why-inner {
          display: grid;
          grid-template-columns: 1fr 1.45fr;
          gap: 5rem;
          align-items: start;
          position: relative; z-index: 1;
        }
        .why-left {
          position: sticky; top: 120px;
          display: flex; flex-direction: column; gap: 1.75rem;
        }
        .why-heading {
          font-size: clamp(1.75rem, 2.8vw, 2.5rem);
          font-weight: 700; line-height: 1.15; letter-spacing: -0.03em;
          font-family: var(--font-display);
        }
        .why-body {
          color: var(--color-text-secondary); line-height: 1.75; font-size: 0.975rem;
        }

        /* ── Stat card ───────────────────────────────────────────── */
        .why-stat-card {
          position: relative;
          padding: 1.75rem 2rem;
          background: var(--color-bg-card);
          border: 1px solid rgba(15, 23, 42, 0.08);
          border-radius: 20px;
          overflow: hidden;
          cursor: default;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .why-stat-card:hover {
          transform: translateY(-4px) rotateY(3deg);
          box-shadow: 0 20px 60px rgba(37,99,235,0.12);
        }
        .why-stat-glow {
          position: absolute; inset: 0;
          background: radial-gradient(ellipse at 20% 40%, rgba(37,99,235,0.07), transparent 60%);
          animation: stat-breathe 4s ease-in-out infinite;
        }
        @keyframes stat-breathe {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.05); }
        }
        .why-stat-num-wrap {
          display: flex; align-items: baseline; gap: 0.5rem; margin-bottom: 0.5rem;
          position: relative; z-index: 1;
        }
        .why-stat-num {
          font-family: var(--font-display); font-size: 3.5rem;
          font-weight: 700; letter-spacing: -0.04em; line-height: 1;
          background: linear-gradient(135deg, #2563EB, #4338CA);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .why-stat-days {
          font-size: 1.1rem; font-weight: 700; color: var(--color-text-secondary);
          font-family: var(--font-display);
        }
        .why-stat-label {
          font-size: 0.8rem; color: var(--color-text-secondary);
          line-height: 1.5; margin-bottom: 1rem;
          position: relative; z-index: 1;
        }
        .why-stat-badges {
          display: flex; gap: 0.5rem; flex-wrap: wrap;
          position: relative; z-index: 1;
        }
        .why-stat-badge {
          font-size: 0.62rem; font-weight: 700; letter-spacing: 0.06em;
          padding: 3px 10px; border-radius: 100px;
          background: rgba(37,99,235,0.1); color: #2563EB;
          border: 1px solid rgba(37,99,235,0.25);
        }

        /* ── Cards grid ──────────────────────────────────────────── */
        .why-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }
        .why-card {
          display: flex; gap: 1rem;
          padding: 1.5rem 1.5rem 1.5rem 1.75rem;
          background: var(--color-bg-card);
          border: 1px solid rgba(15, 23, 42, 0.07);
          border-radius: 18px;
          position: relative; overflow: hidden;
          cursor: default;
          transition: border-color 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease;
        }
        .why-card:hover {
          border-color: color-mix(in srgb, var(--card-accent) 28%, transparent);
          transform: translateY(-4px);
          box-shadow: 0 4px 12px rgba(15,23,42,0.06), 0 14px 34px rgba(15,23,42,0.10);
        }
        .why-card:hover .why-card-accent { opacity: 1; }

        .why-card-accent {
          position: absolute; left: 0; top: 15%; bottom: 15%;
          width: 3px; border-radius: 0 3px 3px 0;
          opacity: 0; transition: opacity 0.3s ease;
        }
        .why-card-icon {
          width: 50px; height: 50px; min-width: 50px;
          display: flex; align-items: center; justify-content: center;
          border-radius: 14px; flex-shrink: 0;
          transition: transform 0.3s ease;
        }
        .why-card:hover .why-card-icon { transform: scale(1.08) rotate(3deg); }
        .why-card-title {
          font-size: 0.92rem; font-weight: 800;
          color: var(--color-text-primary); margin-bottom: 0.4rem;
        }
        .why-card-desc {
          font-size: 0.78rem; color: var(--color-text-secondary); line-height: 1.65;
        }

        /* ── Responsive ──────────────────────────────────────────── */
        @media (max-width: 1024px) {
          .why-inner { grid-template-columns: 1fr; gap: 3rem; }
          .why-left { position: static; }
        }
        @media (max-width: 600px) {
          .why-grid { grid-template-columns: 1fr; }
          .why-card { padding: 1.25rem 1.25rem 1.25rem 1.5rem; }
          .why-stat-card { padding: 1.5rem; }
          .why-stat-num { font-size: 2.75rem; }
        }
      `})]})}])}])})();