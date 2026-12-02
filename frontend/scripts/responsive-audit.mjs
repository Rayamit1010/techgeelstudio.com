/**
 * Read-only responsive audit of the real Next.js static export.
 * No public network, provider calls, sign-ins or submissions.
 */
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { resolve, join, relative, extname, sep } from "node:path";
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const root = resolve(process.argv[2] || "out");
const evidence = resolve(process.argv[3] || "responsive-evidence");
const require = createRequire(join(process.env.PLAYWRIGHT_MODULE_ROOT || process.cwd(), "package.json"));
const { chromium, webkit } = require("playwright");
const mime = { ".html":"text/html; charset=utf-8", ".js":"text/javascript", ".css":"text/css", ".json":"application/json", ".svg":"image/svg+xml", ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".webp":"image/webp", ".woff2":"font/woff2", ".woff":"font/woff", ".txt":"text/plain" };
const server = createServer(async (req, res) => {
  try {
    if (!["GET", "HEAD"].includes(req.method)) { res.writeHead(405).end(); return; }
    const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const target = resolve(root, "." + path);
    if (target !== root && !target.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    let file;
    for (const candidate of [target, join(target, "index.html"), target + ".html"]) {
      try { if ((await stat(candidate)).isFile()) { file = candidate; break; } } catch { /* absent */ }
    }
    if (!file) { res.writeHead(404).end(); return; }
    res.writeHead(200, { "Content-Type":mime[extname(file)] || "application/octet-stream" });
    if (req.method === "HEAD") res.end(); else createReadStream(file).pipe(res);
  } catch { res.writeHead(400).end(); }
});
async function pages(dir) {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes:true })) {
    if (entry.name.startsWith("_") || entry.name.startsWith(".")) continue;
    const file = join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await pages(file));
    else if (entry.name.endsWith(".html")) {
      const route = "/" + relative(root,file).split(sep).join("/").replace(/(?:^|\/)index\.html$/, "/").replace(/\.html$/, "/").replace(/\/+/g,"/");
      if (!["/404/","/500/"].includes(route)) result.push(route.replace(/\/+/g,"/"));
    }
  }
  return result;
}
const protectedRoute = route => /^\/(?:dashboard(?:\/|$)|portal(?:\/|$))/.test(route) && route !== "/portal/login/";
const viewports = [
  {width:320,height:568}, {width:390,height:844}, {width:768,height:1024},
  {width:1024,height:768}, {width:1440,height:900}, {width:1920,height:1080},
];
const samples = ["/","/services/","/services/seo/","/pricing/","/contact/","/portfolio/","/blog/","/free-audit/","/tools/website-cost-calculator/","/login/","/portal/login/"];
const routes = [...new Set(await pages(root))].sort();
assert(routes.includes("/"),"No homepage found in actual export");
assert(routes.length >= 25,"Incomplete static export");
await mkdir(evidence,{recursive:true});
await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
const origin = "http://127.0.0.1:" + server.address().port;
const results=[];
let screenshots=0;
const browser = await chromium.launch({headless:true});
const browserTasks = routes.flatMap(route => (protectedRoute(route) ? viewports.slice(0,2) : viewports).map(viewport=>({route,viewport})));
async function inspect(browser, task, engine) {
  const {route,viewport}=task;
  const context=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:"reduce"});
  try {
    await context.route("**/*",async requestRoute=>{
      const url=requestRoute.request().url();
      if (url.startsWith(origin+"/") && ["GET","HEAD"].includes(requestRoute.request().method())) await requestRoute.continue();
      else await requestRoute.abort();
    });
    const page=await context.newPage();
    const response=await page.goto(origin+route,{waitUntil:"domcontentloaded",timeout:20000});
    if (!response || response.status()!==200) throw Error("Unexpected response: "+response?.status());
    await page.evaluate(()=>document.fonts?.ready);
    await page.waitForTimeout(180);
    const result=await page.evaluate(()=>{
      const width=document.documentElement.clientWidth;
      const problems=[];
      const isVisible=el=>{
        for(let node=el;node&&node!==document.body;node=node.parentElement){
          const s=getComputedStyle(node);
          if(node.hasAttribute("inert") || node.getAttribute("aria-hidden")==="true" || s.display==="none" || s.visibility==="hidden")return false;
        }
        return true;
      };
      const deliberateScroll=el=>{
        for(let node=el.parentElement;node&&node!==document.body;node=node.parentElement){
          const s=getComputedStyle(node), r=node.getBoundingClientRect();
          if(["auto","scroll"].includes(s.overflowX) && r.left>=-2 && r.right<=width+2)return true;
          if(node.classList.contains("marquee-track")||node.classList.contains("marquee-track-reverse"))return true;
        }
        return false;
      };
      const add=(el,r,kind)=>{
        if(r.width<1||r.height<1||r.right<=0||r.left>=width&&el.closest("[aria-hidden=true]"))return;
        if(r.left < -3 || r.right > width+3){
          problems.push({kind,tag:el.tagName,cls:typeof el.className==="string"?el.className.slice(0,140):"",label:(el.getAttribute("aria-label")||el.textContent||"").trim().slice(0,100),left:Math.round(r.left),right:Math.round(r.right)});
        }
      };
      // Measure content itself, not just scrollWidth (overflow:hidden can mask a layout defect).
      const roots=document.querySelectorAll("main, footer, .navbar, .mob-nav");
      const seen=new Set();
      for(const root of roots){
        for(const el of root.querySelectorAll("h1,h2,h3,h4,p,li,a,button,input,select,textarea,img,iframe,table,pre")){
          if(seen.has(el))continue;seen.add(el);
          if(!isVisible(el)||deliberateScroll(el))continue;
          const s=getComputedStyle(el);
          if(s.position==="absolute" && !el.textContent?.trim() && !el.matches("button,input,select,textarea"))continue;
          if(s.textOverflow==="ellipsis")continue;
          add(el,el.getBoundingClientRect(),"element");
          if(!el.matches("img,iframe,table,pre,input,select,textarea") && el.childNodes.length){
            for(const child of el.childNodes){
              if(child.nodeType!==Node.TEXT_NODE || !child.textContent.trim())continue;
              const range=document.createRange();range.selectNodeContents(child);
              for(const r of range.getClientRects())add(el,r,"text");
            }
          }
          if(problems.length>=25)break;
        }
        if(problems.length>=25)break;
      }
      return {width,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,heading:document.querySelector("main h1")?.textContent?.trim().slice(0,120)||"",problems};
    });
    const actual=new URL(page.url()).pathname;
    const redirected=actual.replace(/\/$/,"")!==route.replace(/\/$/,"");
    const protectedPage=protectedRoute(route);
    const failures=protectedPage ? [] : [
      ...(redirected ? ["unexpected route redirect: "+actual] : []),
      ...(result.documentWidth>viewport.width+3 ? ["document overflow"] : []),
      ...(result.problems.length ? ["out-of-viewport content"] : []),
    ];
    const name=(route==="/"?"home":route.replace(/^\/|\/$/g,"").replaceAll("/","__")||"home");
    const sample=samples.includes(route)&&[390,768,1440].includes(viewport.width);
    if((sample || failures.length&&screenshots<45)&&!protectedPage){
      screenshots++;
      await page.screenshot({path:join(evidence,engine+"-"+name+"-"+viewport.width+"x"+viewport.height+".png"),animations:"disabled",timeout:15000});
    }
    // Check the real mobile navigation is usable after hydration on the homepage.
    if(route==="/" && viewport.width===390){
      const toggle=page.locator(".navbar__hamburger");
      if(await toggle.count() && await toggle.isVisible()){
        await toggle.click();
        await page.locator("#editorial-navigation").waitFor({state:"visible",timeout:5000});
        await page.keyboard.press("Escape");
        await page.locator("#editorial-navigation").waitFor({state:"hidden",timeout:5000});
      }else failures.push("mobile navigation unavailable");
    }
    return {route,actual,engine,viewport,scope:protectedPage?"protected-shell-only":"public",...result,failures};
  } finally {await context.close();}
}
async function runTasks(instance,tasks,engine){
  let next=0;
  await Promise.all(Array.from({length:3},async()=>{
    while(next<tasks.length){
      const task=tasks[next++];
      try{results.push(await inspect(instance,task,engine));}
      catch(error){results.push({...task,engine,scope:protectedRoute(task.route)?"protected-shell-only":"public",failures:[String(error).slice(0,500)]});}
    }
  }));
}
try{
  await runTasks(browser,browserTasks,"chromium");
  await browser.close();
  const safari=await webkit.launch({headless:true});
  try{
    const tasks=routes.filter(route=>samples.includes(route)).flatMap(route=>[{width:390,height:844},{width:844,height:390},{width:1024,height:768}].map(viewport=>({route,viewport})));
    await runTasks(safari,tasks,"webkit");
  }finally{await safari.close();}
}finally{
  await browser.close().catch(()=>{});
  server.close();
  const failures=results.filter(r=>r.scope==="public"&&r.failures?.length);
  const report={routes:routes.length,publicRoutes:routes.filter(r=>!protectedRoute(r)).length,protectedRoutes:routes.filter(protectedRoute),checks:results.length,failedPublicChecks:failures.length,results};
  await writeFile(join(evidence,"responsive-report.json"),JSON.stringify(report,null,2));
  console.log(JSON.stringify({routes:report.routes,publicRoutes:report.publicRoutes,checks:report.checks,failedPublicChecks:report.failedPublicChecks,examples:failures.slice(0,30)},null,2));
  if(failures.length)process.exitCode=1;
}
