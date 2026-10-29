(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,30517,e=>{"use strict";var r=e.i(47167),a=e.i(43476),t=e.i(71645),i=e.i(18566),o=e.i(83642),s=e.i(12242);e.s(["default",0,function(){let{id:e}=(0,i.useParams)(),{token:n}=(0,o.useAuth)(),[l,d]=(0,t.useState)(null),[c,m]=(0,t.useState)(!1);return((0,t.useEffect)(()=>{if(!n||!e)return;let a=r.default.env.NEXT_PUBLIC_BACKEND_URL||"";fetch(`${a}/api/dashboard/blogs/${e}`,{headers:{Authorization:`Bearer ${n}`}}).then(e=>e.json()).then(e=>d(e?.data||e)).catch(()=>m(!0))},[n,e]),e)?c?(0,a.jsx)("div",{className:"dash-loading",children:"Unable to load this blog right now."}):n&&l?(0,a.jsx)(s.f,{mode:"edit",initialData:l,onSuccess:()=>{}}):(0,a.jsx)("div",{className:"dash-loading",children:(0,a.jsx)("div",{className:"spinner"})}):(0,a.jsx)("div",{className:"dash-loading",children:"No blog ID provided."})}])},12242,e=>{"use strict";var r=e.i(47167),a=e.i(43476),t=e.i(71645),i=e.i(25164),o=e.i(83642);let s=(0,t.lazy)(()=>e.A(69843));function n({value:e,onChange:r,token:o,BACKEND:s,blogId:l}){let d=(0,t.useRef)(null),[c,m]=(0,t.useState)(!1),[p,g]=(0,t.useState)(!1),[u,b]=(0,t.useState)(""),[h,f]=(0,t.useState)(!1),[x,v]=(0,t.useState)(""),w=async e=>{if(!e.type.startsWith("image/"))return void b("Please upload an image file.");if(e.size>5242880)return void b("Image must be under 5MB.");b(""),m(!0);try{let a=new FormData;a.append("file",e);let t=await fetch(`${s}/api/dashboard/upload`,{method:"POST",headers:{Authorization:`Bearer ${o}`},body:a}),i=await t.json(),n=i?.url||i?.data?.url||i?.path;n?r(n.startsWith("http")?n:`${s}${n}`):b("Upload failed — no URL returned.")}catch{b("Upload failed. Check your connection.")}finally{m(!1)}},j=async e=>{if(e?.stopPropagation(),!l)return void v("⚠️ Save as draft first, then generate image.");f(!0),v("🤖 Generating AI image… this may take 15–30s"),b("");try{let e=await fetch(`${s}/api/dashboard/blogs/${l}/generate-image`,{method:"POST",headers:{Authorization:`Bearer ${o}`}}),a=await e.json();e.ok&&a.featured_image?(r(a.featured_image),v("✅ Image generated successfully!")):v(a.message||"❌ Generation failed. Add OPENAI, UNSPLASH or PEXELS key in Settings.")}catch{v("❌ Network error. Please try again.")}finally{f(!1)}};return(0,a.jsxs)("div",{className:"fi-wrap",children:[e?(0,a.jsxs)("div",{className:"fi-preview",children:[(0,a.jsx)(i.default,{src:e,alt:"Featured",className:"fi-preview-img",width:1200,height:675,unoptimized:!0}),(0,a.jsxs)("div",{className:"fi-preview-overlay",children:[(0,a.jsx)("button",{className:"fi-change-btn",onClick:()=>d.current?.click(),children:c?"Uploading…":"Change Image"}),(0,a.jsx)("button",{className:"fi-ai-btn fi-ai-btn--overlay",onClick:e=>j(e),disabled:h,type:"button",children:h?"Generating…":"🤖 AI Regenerate"}),(0,a.jsx)("button",{className:"fi-remove-btn",onClick:()=>r(""),children:"Remove"})]})]}):(0,a.jsx)("div",{className:`fi-dropzone ${p?"fi-dropzone--active":""} ${c?"fi-dropzone--uploading":""}`,onDragOver:e=>{e.preventDefault(),g(!0)},onDragLeave:()=>g(!1),onDrop:e=>{e.preventDefault(),g(!1);let r=e.dataTransfer.files[0];r&&w(r)},onClick:()=>d.current?.click(),children:c?(0,a.jsx)("div",{className:"fi-spinner"}):(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("div",{className:"fi-upload-icon",children:"🖼️"}),(0,a.jsxs)("p",{className:"fi-upload-text",children:["Drop image here or ",(0,a.jsx)("span",{children:"click to upload"})]}),(0,a.jsx)("p",{className:"fi-upload-hint",children:"PNG, JPG, WebP · Max 5MB · Recommended: 1200×630"}),(0,a.jsx)("button",{className:"fi-ai-btn",onClick:e=>j(e),disabled:h,type:"button",children:h?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("span",{className:"fi-spinner fi-spinner--sm"}),"  Generating…"]}):"🤖 Generate with AI"})]})}),(0,a.jsx)("input",{ref:d,type:"file",accept:"image/*",style:{display:"none"},onChange:e=>{let r=e.target.files?.[0];r&&w(r)}}),(0,a.jsx)("div",{className:"fi-url-row",children:(0,a.jsx)("input",{placeholder:"Or paste image URL…",value:e,onChange:e=>r(e.target.value),className:"fi-url-input"})}),x&&(0,a.jsx)("p",{className:"fi-gen-status",children:x}),u&&(0,a.jsx)("p",{className:"fi-error",children:u})]})}function l({title:e,description:r,slug:t}){let i=`techgeekstudio.com/blog/${t||"your-post-slug"}`;return(0,a.jsxs)("div",{className:"seo-preview",children:[(0,a.jsx)("p",{className:"seo-preview__label",children:"Google Preview"}),(0,a.jsx)("div",{className:"seo-preview__url",children:i}),(0,a.jsx)("div",{className:"seo-preview__title",children:(e||"Your Blog Post Title").slice(0,60)}),(0,a.jsx)("div",{className:"seo-preview__desc",children:(r||"Your meta description will appear here. Keep it between 120-160 characters for best results.").slice(0,160)})]})}e.s(["f",0,function({mode:e,initialData:d,onSuccess:c}){let{token:m}=(0,o.useAuth)(),p=r.default.env.NEXT_PUBLIC_BACKEND_URL||"",[g,u]=(0,t.useState)("write"),[b,h]=(0,t.useState)({title:"",slug:"",excerpt:"",content:"",status:"draft",category_id:"",tags:"",meta_title:"",meta_description:"",target_keyword:"",featured_image:"",scheduled_at:""}),[f,x]=(0,t.useState)([]),[v,w]=(0,t.useState)(!1),[j,y]=(0,t.useState)(!1),[_,N]=(0,t.useState)(""),[k,S]=(0,t.useState)(""),[z,C]=(0,t.useState)(""),[A,P]=(0,t.useState)(""),[E,$]=(0,t.useState)(null),B="edit"===e?Number(d?.id)||null:E,D=b.content.replace(/<[^>]*>/g,"").split(/\s+/).filter(Boolean).length,T=Math.max(1,Math.ceil(D/200));(0,t.useEffect)(()=>{fetch(`${p}/api/blogs/categories`).then(e=>e.json()).then(e=>x(e?.data||e||[]))},[p]),(0,t.useEffect)(()=>{d&&"edit"===e&&h({title:d.title||"",slug:d.slug||"",excerpt:d.excerpt||"",content:d.content||"",status:d.status||"draft",category_id:String(d.category_id||""),tags:Array.isArray(d.tags)?d.tags.join(", "):d.tags||"",meta_title:d.seo_title||d.meta_title||"",meta_description:d.seo_description||d.meta_description||"",target_keyword:d.target_keyword||"",featured_image:d.featured_image||"",scheduled_at:d.scheduled_at||""})},[d,e]);let I=r=>{let{name:a,value:t}=r.target;h(r=>({...r,[a]:t,..."title"===a&&"create"===e?{slug:t.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"")}:{},..."title"===a&&!r.meta_title?{meta_title:t}:{}}))},O=async()=>{if(!_.trim())return void alert("Enter a topic for AI to write about.");y(!0),C("🤖 Generating content + featured image…");try{let e=await fetch(`${p}/api/dashboard/blogs/generate`,{method:"POST",headers:{Authorization:`Bearer ${m}`,"Content-Type":"application/json"},body:JSON.stringify({topic:_,keyword:k})}),r=await e.json(),a=r.generated||r,t=r.blog||{};if(a.title||t.title){let e=a.title||t.title||"";h(r=>({...r,title:e,slug:e?e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,""):r.slug,excerpt:a.meta_description||t.excerpt||r.excerpt,content:a.content||t.content||r.content,meta_title:a.meta_title||t.seo_title||r.meta_title,meta_description:a.meta_description||t.seo_description||r.meta_description,tags:Array.isArray(a.tags)?a.tags.join(", "):a.tags||r.tags,target_keyword:a.target_keyword||t.target_keyword||k||r.target_keyword,featured_image:t.featured_image||r.featured_image})),t.id&&$(t.id),C(`✅ Generated! AI Tone Score: ${a.ai_tone_score||"N/A"}%${t.featured_image?" · Image auto-generated ✨":""}`)}else C("❌ Generation failed. Please try again.")}catch{C("❌ Generation failed. Check AI API key in Settings.")}finally{y(!1)}},G=async(r=!1)=>{w(!0),P("");try{let a={title:b.title,slug:b.slug,excerpt:b.excerpt,content:b.content,status:r?"published":b.status,category_id:b.category_id||null,target_keyword:b.target_keyword,seo_title:b.meta_title,seo_description:b.meta_description,featured_image:b.featured_image,scheduled_at:b.scheduled_at||null,tags:b.tags.split(",").map(e=>e.trim()).filter(Boolean)},t="create"===e?`${p}/api/dashboard/blogs`:`${p}/api/dashboard/blogs/${d?.id}`,i=await fetch(t,{method:"create"===e?"POST":"PUT",headers:{Authorization:`Bearer ${m}`,"Content-Type":"application/json"},body:JSON.stringify(a)}),o=await i.json();if(i.ok){P("saved");let e=o?.data?.id||o?.id||d?.id;e&&c(e)}else P("error")}catch{P("error")}finally{w(!1)}};return(0,a.jsxs)("div",{className:"blog-editor",children:[(0,a.jsxs)("div",{className:"be-header",children:[(0,a.jsxs)("div",{className:"be-header-left",children:[(0,a.jsx)("h1",{className:"be-page-title",children:"create"===e?"New Blog Post":"Edit Blog Post"}),"saved"===A&&(0,a.jsx)("span",{className:"save-pill save-pill--ok",children:"✓ Saved"}),"error"===A&&(0,a.jsx)("span",{className:"save-pill save-pill--err",children:"✗ Failed"})]}),(0,a.jsxs)("div",{className:"be-header-actions",children:[(0,a.jsxs)("div",{className:"be-tab-toggle",children:[(0,a.jsx)("button",{className:`be-tab ${"write"===g?"be-tab--active":""}`,onClick:()=>u("write"),children:"✏️ Write"}),(0,a.jsx)("button",{className:`be-tab ${"preview"===g?"be-tab--active":""}`,onClick:()=>u("preview"),children:"👁️ Preview"})]}),(0,a.jsx)("button",{className:"btn btn-outline",onClick:()=>G(!1),disabled:v,children:v?"Saving…":"Save Draft"}),(0,a.jsx)("button",{className:"btn btn-primary",onClick:()=>G(!0),disabled:v,children:v?"Publishing…":"🚀 Publish"})]})]}),"preview"===g&&(0,a.jsxs)("div",{className:"be-preview-wrap card",children:[(0,a.jsx)("div",{className:"be-preview-badge",children:"Preview Mode"}),b.featured_image&&(0,a.jsx)("div",{className:"be-preview-hero-img",children:(0,a.jsx)(i.default,{src:b.featured_image,alt:b.title||"Featured",width:1600,height:840,unoptimized:!0})}),(0,a.jsx)("h1",{className:"be-preview-title",children:b.title||"Untitled Post"}),(0,a.jsx)("p",{className:"be-preview-excerpt",children:b.excerpt}),(0,a.jsxs)("div",{className:"be-preview-stats",children:[(0,a.jsxs)("span",{children:[D," words"]}),(0,a.jsx)("span",{children:"·"}),(0,a.jsxs)("span",{children:[T," min read"]}),(0,a.jsx)("span",{children:"·"}),(0,a.jsx)("span",{children:b.status})]}),(0,a.jsx)("div",{className:"blog-post-content be-preview-content",dangerouslySetInnerHTML:{__html:b.content||"<p><em>No content yet…</em></p>"}})]}),"write"===g&&(0,a.jsxs)("div",{className:"be-layout",children:[(0,a.jsxs)("div",{className:"be-main",children:[(0,a.jsxs)("div",{className:"ai-generator card",children:[(0,a.jsxs)("div",{className:"ai-gen-header",children:[(0,a.jsx)("span",{className:"ai-badge",children:"🤖 AI Content Generator"}),(0,a.jsx)("span",{className:"ai-model-badge",children:"Claude / OpenAI"})]}),(0,a.jsxs)("div",{className:"ai-gen-inputs",children:[(0,a.jsx)("input",{placeholder:"Blog topic (e.g. 'How to increase ROAS on Google Ads')",value:_,onChange:e=>N(e.target.value),className:"ai-input",onKeyDown:e=>"Enter"===e.key&&O()}),(0,a.jsx)("input",{placeholder:"Target keyword (optional)",value:k,onChange:e=>S(e.target.value),className:"ai-input ai-input--sm"}),(0,a.jsx)("button",{className:"btn btn-primary",onClick:O,disabled:j,style:{whiteSpace:"nowrap"},children:j?"Generating…":"⚡ Generate"})]}),z&&(0,a.jsx)("div",{className:"ai-status",children:z})]}),(0,a.jsxs)("div",{className:"form-group",children:[(0,a.jsxs)("label",{children:["Post Title ",(0,a.jsx)("span",{className:"req",children:"*"})]}),(0,a.jsx)("input",{name:"title",value:b.title,onChange:I,placeholder:"Enter a compelling blog post title…",className:"be-title-input"})]}),(0,a.jsxs)("div",{className:"form-group",children:[(0,a.jsx)("label",{children:"URL Slug"}),(0,a.jsxs)("div",{className:"slug-input-wrap",children:[(0,a.jsx)("span",{className:"slug-prefix",children:"/blog/"}),(0,a.jsx)("input",{name:"slug",value:b.slug,onChange:I,placeholder:"post-url-slug"})]})]}),(0,a.jsxs)("div",{className:"form-group",children:[(0,a.jsx)("label",{children:"Featured Image"}),(0,a.jsx)(n,{value:b.featured_image,onChange:e=>h(r=>({...r,featured_image:e})),token:m,BACKEND:p,blogId:B})]}),(0,a.jsxs)("div",{className:"form-group",children:[(0,a.jsxs)("label",{children:["Excerpt ",(0,a.jsx)("span",{className:"form-hint",children:"— displayed in blog listings and used as fallback meta description"})]}),(0,a.jsx)("textarea",{name:"excerpt",value:b.excerpt,onChange:I,rows:3,placeholder:"Brief 1-2 sentence summary of the post…"})]}),(0,a.jsxs)("div",{className:"form-group",children:[(0,a.jsxs)("div",{className:"content-label-row",children:[(0,a.jsx)("label",{children:"Content"}),(0,a.jsxs)("div",{className:"content-stats",children:[(0,a.jsxs)("span",{children:[D," words"]}),(0,a.jsx)("span",{children:"·"}),(0,a.jsxs)("span",{children:[T," min read"]})]})]}),(0,a.jsx)(t.Suspense,{fallback:(0,a.jsx)("div",{className:"tte-loading",children:(0,a.jsx)("div",{className:"spinner"})}),children:(0,a.jsx)(s,{content:b.content,onChange:e=>h(r=>({...r,content:e})),placeholder:"Start writing your blog content…"})})]})]}),(0,a.jsxs)("aside",{className:"be-sidebar",children:[(0,a.jsxs)("div",{className:"card be-sidebar-card",children:[(0,a.jsx)("h4",{children:"📋 Publish Settings"}),(0,a.jsxs)("div",{className:"form-group",children:[(0,a.jsx)("label",{children:"Status"}),(0,a.jsxs)("select",{name:"status",value:b.status,onChange:I,children:[(0,a.jsx)("option",{value:"draft",children:"📝 Draft"}),(0,a.jsx)("option",{value:"published",children:"✅ Published"}),(0,a.jsx)("option",{value:"scheduled",children:"🕐 Scheduled"}),(0,a.jsx)("option",{value:"archived",children:"📦 Archived"})]})]}),"scheduled"===b.status&&(0,a.jsxs)("div",{className:"form-group",children:[(0,a.jsx)("label",{children:"Publish Date & Time"}),(0,a.jsx)("input",{name:"scheduled_at",type:"datetime-local",value:b.scheduled_at,onChange:I})]}),(0,a.jsxs)("div",{className:"form-group",children:[(0,a.jsx)("label",{children:"Category"}),(0,a.jsxs)("select",{name:"category_id",value:b.category_id,onChange:I,children:[(0,a.jsx)("option",{value:"",children:"Select category"}),f.map(e=>(0,a.jsx)("option",{value:e.id,children:e.name},e.id))]})]}),(0,a.jsxs)("div",{className:"form-group",children:[(0,a.jsxs)("label",{children:["Tags ",(0,a.jsx)("span",{className:"form-hint",children:"comma-separated"})]}),(0,a.jsx)("input",{name:"tags",value:b.tags,onChange:I,placeholder:"SEO, Marketing, AI"})]}),(0,a.jsxs)("div",{className:"be-publish-actions",children:[(0,a.jsx)("button",{className:"btn btn-outline be-btn-full",onClick:()=>G(!1),disabled:v,children:v?"Saving…":"Save Draft"}),(0,a.jsx)("button",{className:"btn btn-primary be-btn-full",onClick:()=>G(!0),disabled:v,children:v?"Publishing…":"🚀 Publish Now"})]})]}),(0,a.jsxs)("div",{className:"card be-sidebar-card",children:[(0,a.jsx)("h4",{children:"🔍 SEO Settings"}),(0,a.jsxs)("div",{className:"form-group",children:[(0,a.jsx)("label",{children:"Target Keyword"}),(0,a.jsx)("input",{name:"target_keyword",value:b.target_keyword,onChange:I,placeholder:"Primary keyword"})]}),(0,a.jsxs)("div",{className:"form-group",children:[(0,a.jsxs)("label",{children:["Meta Title",(0,a.jsxs)("span",{className:"char-count-inline",style:{color:b.meta_title.length>60?"#7C3AED":void 0},children:[b.meta_title.length,"/60"]})]}),(0,a.jsx)("input",{name:"meta_title",value:b.meta_title,onChange:I,placeholder:"SEO title (max 60 chars)"})]}),(0,a.jsxs)("div",{className:"form-group",children:[(0,a.jsxs)("label",{children:["Meta Description",(0,a.jsxs)("span",{className:"char-count-inline",style:{color:b.meta_description.length>160?"#7C3AED":void 0},children:[b.meta_description.length,"/160"]})]}),(0,a.jsx)("textarea",{name:"meta_description",value:b.meta_description,onChange:I,rows:3,placeholder:"SEO description (max 160 chars)"})]}),(0,a.jsx)(l,{title:b.meta_title||b.title,description:b.meta_description||b.excerpt,slug:b.slug})]}),(0,a.jsxs)("div",{className:"card be-sidebar-card be-stats-card",children:[(0,a.jsx)("h4",{children:"📊 Content Stats"}),(0,a.jsxs)("div",{className:"be-stats-grid",children:[(0,a.jsxs)("div",{className:"be-stat",children:[(0,a.jsx)("span",{className:"be-stat__val",children:D}),(0,a.jsx)("span",{className:"be-stat__label",children:"Words"})]}),(0,a.jsxs)("div",{className:"be-stat",children:[(0,a.jsxs)("span",{className:"be-stat__val",children:[T,"m"]}),(0,a.jsx)("span",{className:"be-stat__label",children:"Read Time"})]}),(0,a.jsxs)("div",{className:"be-stat",children:[(0,a.jsx)("span",{className:"be-stat__val",children:b.content.length}),(0,a.jsx)("span",{className:"be-stat__label",children:"Characters"})]}),(0,a.jsxs)("div",{className:"be-stat",children:[(0,a.jsx)("span",{className:"be-stat__val",style:{color:D>=800?"#2563EB":"#7C3AED"},children:D>=800?"✓":`${800-D}`}),(0,a.jsx)("span",{className:"be-stat__label",children:D>=800?"SEO Ready":"More for SEO"})]})]})]})]})]}),(0,a.jsx)("style",{children:`
        /* ── Layout ── */
        .blog-editor { display:flex; flex-direction:column; gap:1.5rem; }
        .be-header {
          display:flex; justify-content:space-between; align-items:center; gap:1rem; flex-wrap:wrap;
          padding-bottom: 1.25rem; border-bottom: 1px solid var(--color-border);
        }
        .be-header-left { display:flex; align-items:center; gap:0.875rem; }
        .be-page-title { font-size:1.4rem; font-weight:800; margin:0; }
        .save-pill { font-size:0.75rem; font-weight:700; padding:0.2rem 0.6rem; border-radius:100px; }
        .save-pill--ok { background:rgba(37,99,235,0.15); color:#2563EB; }
        .save-pill--err { background:rgba(124,58,237,0.15); color:#7C3AED; }
        .be-header-actions { display:flex; align-items:center; gap:0.625rem; flex-wrap:wrap; }
        .be-tab-toggle {
          display:flex; background:var(--color-bg-card); border:1px solid var(--color-border);
          border-radius:var(--radius-md); overflow:hidden; padding:2px; gap:2px;
        }
        .be-tab { padding:0.35rem 0.875rem; font-size:0.8rem; font-weight:600; border:none; background:transparent; color:var(--color-text-muted); cursor:pointer; border-radius:var(--radius-sm); transition:all 0.15s; }
        .be-tab--active { background:var(--color-bg); color:var(--color-text-primary); box-shadow:0 1px 3px rgba(0,0,0,0.2); }

        /* ── Preview ── */
        .be-preview-wrap { padding:3rem; max-width:860px; margin:0 auto; }
        .be-preview-badge { display:inline-block; font-size:0.7rem; font-weight:700; color:var(--color-mint); background:rgba(37,99,235,0.1); border:1px solid rgba(37,99,235,0.25); border-radius:100px; padding:0.2rem 0.6rem; margin-bottom:1.5rem; }
        .be-preview-hero-img { border-radius:var(--radius-xl); overflow:hidden; margin-bottom:2rem; max-height:400px; }
        .be-preview-hero-img img { width:100%; height:100%; object-fit:cover; }
        .be-preview-title { font-size:clamp(1.5rem,3vw,2.5rem); font-weight:800; margin-bottom:1rem; }
        .be-preview-excerpt { color:var(--color-text-secondary); font-size:1.05rem; line-height:1.7; margin-bottom:0.75rem; }
        .be-preview-stats { display:flex; gap:0.5rem; font-size:0.8rem; color:var(--color-text-muted); margin-bottom:2rem; align-items:center; }
        .be-preview-content { margin-top:1.5rem; padding-top:1.5rem; border-top:1px solid var(--color-border); }
        .blog-post-content { line-height:1.9; color:var(--color-text-secondary); }
        .blog-post-content h2 { font-size:1.5rem; font-weight:700; color:var(--color-text-primary); margin:2.5rem 0 1rem; }
        .blog-post-content h3 { font-size:1.2rem; font-weight:700; color:var(--color-text-primary); margin:2rem 0 0.75rem; }
        .blog-post-content p { margin-bottom:1.5rem; }
        .blog-post-content ul, .blog-post-content ol { padding-left:1.5rem; margin-bottom:1.5rem; }
        .blog-post-content blockquote { border-left:3px solid var(--color-mint); padding:1rem 1.5rem; margin:2rem 0; background:rgba(37,99,235,0.05); border-radius:0 var(--radius-md) var(--radius-md) 0; }
        .blog-post-content code { background:var(--color-bg-card); padding:0.2em 0.4em; border-radius:4px; font-family:var(--font-mono); font-size:0.875em; }
        .blog-post-content pre { background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-md); padding:1.5rem; overflow-x:auto; margin:1.5rem 0; }

        /* ── Write layout ── */
        .be-layout { display:grid; grid-template-columns:1fr 300px; gap:1.5rem; align-items:start; }
        .be-main { display:flex; flex-direction:column; gap:1.25rem; min-width:0; }

        /* ── Featured image ── */
        .fi-wrap { display:flex; flex-direction:column; gap:0.5rem; }
        .fi-dropzone {
          border:2px dashed var(--color-border); border-radius:var(--radius-xl);
          padding:2.5rem 2rem; text-align:center; cursor:pointer;
          transition:border-color 0.2s, background 0.2s; display:flex; flex-direction:column; align-items:center; gap:0.5rem;
        }
        .fi-dropzone:hover, .fi-dropzone--active { border-color:var(--color-mint); background:rgba(37,99,235,0.04); }
        .fi-dropzone--uploading { pointer-events:none; opacity:0.7; }
        .fi-upload-icon { font-size:2rem; }
        .fi-upload-text { font-size:0.875rem; color:var(--color-text-secondary); margin:0; }
        .fi-upload-text span { color:var(--color-mint); font-weight:600; }
        .fi-upload-hint { font-size:0.75rem; color:var(--color-text-muted); margin:0; }
        .fi-spinner { width:28px; height:28px; border:3px solid rgba(37,99,235,0.2); border-top-color:var(--color-mint); border-radius:50%; animation:spin 0.8s linear infinite; }
        @keyframes spin { to { transform:rotate(360deg); } }
        .fi-preview { position:relative; border-radius:var(--radius-xl); overflow:hidden; height:200px; }
        .fi-preview-img { width:100%; height:100%; object-fit:cover; }
        .fi-preview-overlay { position:absolute; inset:0; background:rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center; gap:0.75rem; opacity:0; transition:opacity 0.2s; }
        .fi-preview:hover .fi-preview-overlay { opacity:1; }
        .fi-change-btn, .fi-remove-btn { padding:0.4rem 0.875rem; border-radius:var(--radius-md); font-size:0.8rem; font-weight:600; cursor:pointer; border:none; transition:opacity 0.2s; }
        .fi-change-btn { background:var(--color-mint); color:#000; }
        .fi-remove-btn { background:rgba(124,58,237,0.8); color:#fff; }
        .fi-ai-btn {
          display:inline-flex; align-items:center; gap:0.375rem;
          padding:0.4rem 0.875rem; border-radius:var(--radius-md); font-size:0.8rem; font-weight:600;
          cursor:pointer; border:1px solid rgba(37,99,235,0.5); background:rgba(37,99,235,0.12);
          color:var(--color-mint); transition:all 0.2s; margin-top:0.625rem;
        }
        .fi-ai-btn:hover:not(:disabled) { background:rgba(37,99,235,0.22); border-color:var(--color-mint); }
        .fi-ai-btn:disabled { opacity:0.5; cursor:not-allowed; }
        .fi-ai-btn--overlay { margin-top:0; }
        .fi-spinner--sm { width:14px; height:14px; border-width:2px; display:inline-block; }
        .fi-gen-status { font-size:0.75rem; color:var(--color-text-secondary); margin:0; padding:0.375rem 0.5rem; background:var(--color-bg); border-radius:var(--radius-sm); border:1px solid var(--color-border); }
        .fi-url-row { display:flex; gap:0.5rem; }
        .fi-url-input { flex:1; padding:0.5rem 0.75rem; background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-md); color:var(--color-text-secondary); font-size:0.8rem; outline:none; }
        .fi-url-input:focus { border-color:var(--color-mint); }
        .fi-error { font-size:0.75rem; color:#7C3AED; margin:0; }

        /* ── Content area ── */
        .content-label-row { display:flex; justify-content:space-between; align-items:center; }
        .tte-loading { display:flex; align-items:center; justify-content:center; min-height:200px; background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-md); }

        /* ── SEO Preview ── */
        .seo-preview { background:var(--color-bg); border:1px solid var(--color-border); border-radius:var(--radius-md); padding:0.875rem 1rem; margin-top:0.25rem; }
        .seo-preview__label { font-size:0.65rem; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:var(--color-text-muted); margin-bottom:0.5rem; }
        .seo-preview__url { font-size:0.75rem; color:#4b9c3f; margin-bottom:0.2rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .seo-preview__title { font-size:0.9rem; color:#8ab4f8; font-weight:500; margin-bottom:0.3rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .seo-preview__desc { font-size:0.78rem; color:#9aa0a6; line-height:1.5; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }

        /* ── Form elements ── */
        .form-group { display:flex; flex-direction:column; gap:0.35rem; }
        .form-group label { font-size:0.75rem; font-weight:600; color:var(--color-text-secondary); display:flex; justify-content:space-between; align-items:center; }
        .req { color:#7C3AED; }
        .form-hint { font-size:0.7rem; font-weight:400; color:var(--color-text-muted); }
        .form-group input, .form-group select, .form-group textarea {
          padding:0.6rem 0.875rem; background:var(--color-bg-card); border:1px solid var(--color-border);
          border-radius:var(--radius-md); color:var(--color-text-primary); font-size:0.875rem;
          font-family:var(--font-body); outline:none; transition:border-color 0.2s; width:100%; box-sizing:border-box;
        }
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus { border-color:var(--color-mint); }
        .form-group textarea { resize:vertical; }
        .be-title-input { font-size:1.2rem !important; font-weight:700 !important; line-height:1.4 !important; }
        .be-content-area { font-family:var(--font-mono) !important; font-size:0.82rem !important; line-height:1.75 !important; min-height:420px; }
        .content-stats { font-size:0.7rem; color:var(--color-text-muted); display:flex; gap:0.375rem; align-items:center; }
        .slug-input-wrap { display:flex; align-items:center; background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-md); overflow:hidden; }
        .slug-input-wrap:focus-within { border-color:var(--color-mint); }
        .slug-prefix { padding:0.6rem 0.75rem; background:var(--color-bg); color:var(--color-text-muted); font-size:0.8rem; font-family:var(--font-mono); border-right:1px solid var(--color-border); white-space:nowrap; }
        .slug-input-wrap input { border:none !important; border-radius:0 !important; flex:1; font-family:var(--font-mono); }
        .char-count-inline { font-size:0.7rem; font-weight:400; color:var(--color-text-muted); }

        /* ── AI generator ── */
        .ai-generator { padding:1.25rem; }
        .ai-gen-header { display:flex; align-items:center; gap:0.75rem; margin-bottom:0.875rem; }
        .ai-badge { font-size:0.78rem; font-weight:700; color:#2563EB; background:rgba(37,99,235,0.1); padding:0.25rem 0.75rem; border-radius:100px; }
        .ai-model-badge { font-size:0.7rem; color:var(--color-text-muted); background:var(--color-bg); padding:0.2rem 0.6rem; border-radius:100px; border:1px solid var(--color-border); }
        .ai-gen-inputs { display:flex; gap:0.625rem; flex-wrap:wrap; }
        .ai-input { flex:1; min-width:150px; padding:0.6rem 0.875rem; background:var(--color-bg); border:1px solid var(--color-border); border-radius:var(--radius-md); color:var(--color-text-primary); font-size:0.875rem; outline:none; box-sizing:border-box; }
        .ai-input--sm { max-width:200px; }
        .ai-input:focus { border-color:var(--color-mint); }
        .ai-status { margin-top:0.625rem; font-size:0.8rem; color:var(--color-text-secondary); padding:0.5rem 0.75rem; background:var(--color-bg); border-radius:var(--radius-sm); }

        /* ── Sidebar ── */
        .be-sidebar { display:flex; flex-direction:column; gap:1.25rem; position:sticky; top:80px; }
        .be-sidebar-card { padding:1.25rem; display:flex; flex-direction:column; gap:0.875rem; }
        .be-sidebar-card h4 { font-weight:700; font-size:0.9rem; margin:0; }
        .be-publish-actions { display:flex; flex-direction:column; gap:0.5rem; padding-top:0.5rem; border-top:1px solid var(--color-border); margin-top:0.25rem; }
        .be-btn-full { width:100%; justify-content:center; }

        /* Stats card */
        .be-stats-card { }
        .be-stats-grid { display:grid; grid-template-columns:1fr 1fr; gap:0.75rem; }
        .be-stat { background:var(--color-bg); border-radius:var(--radius-md); padding:0.75rem; text-align:center; }
        .be-stat__val { display:block; font-size:1.25rem; font-weight:800; font-family:var(--font-display); color:var(--color-mint); }
        .be-stat__label { font-size:0.65rem; color:var(--color-text-muted); text-transform:uppercase; letter-spacing:0.04em; }

        /* Misc */
        .dash-loading { display:flex; align-items:center; justify-content:center; min-height:50vh; }
        .spinner { width:36px; height:36px; border:3px solid rgba(37,99,235,0.2); border-top-color:var(--color-mint); border-radius:50%; animation:spin 0.8s linear infinite; }

        @media(max-width:1000px) {
          .be-layout { grid-template-columns:1fr; }
          .be-sidebar { position:static; }
          .ai-input--sm { max-width:100%; }
        }
        @media(max-width:600px) {
          .be-header { flex-direction:column; align-items:stretch; }
          .be-header-actions { flex-wrap:wrap; }
          .be-preview-wrap { padding:1.5rem; }
        }
      `})]})}])},69843,e=>{e.v(r=>Promise.all(["static/chunks/2v9ioxcbf-xnt.js"].map(r=>e.l(r))).then(()=>r(66256)))}]);