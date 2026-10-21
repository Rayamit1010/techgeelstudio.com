const fs = require('fs');
const path = require('path');
const os = require('os');
const { renderPost } = require('./render');
const { buildReel } = require('./video');

function normalizeProject(input) {
  if (!input || !Array.isArray(input.scenes) || input.scenes.length === 0) throw new Error('timeline requires at least one scene');
  const format = String(input.format || 'reel');
  if (!['reel', 'story', 'short', 'post', 'carousel', 'thumbnail'].includes(format)) throw new Error(`unsupported format: ${format}`);
  return { format, scenes: [...input.scenes].sort((a,b)=>(a.position??0)-(b.position??0)).map((scene,index)=>({
    category: scene.content?.category || input.title || 'Creative',
    headline: scene.content?.headline || scene.content?.text || `Scene ${index+1}`,
    subtext: scene.content?.subtext || '',
    points: Array.isArray(scene.content?.points) ? scene.content.points : [],
  })) };
}

async function renderTimeline(input, outputPath) {
  const project = normalizeProject(input);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  if (['post','thumbnail'].includes(project.format)) return renderPost(project.scenes[0], outputPath, 0);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tgs-timeline-'));
  try {
    const slides=[];
    for (let i=0;i<project.scenes.length;i++){const slide=path.join(dir,`scene-${i}.jpg`);await renderPost(project.scenes[i],slide,i);slides.push(slide);}
    if (project.format === 'carousel') {
      const manifest=outputPath.endsWith('.json')?outputPath:`${outputPath}.json`;
      const slideDir=manifest.replace(/\.json$/,'-slides');
      fs.mkdirSync(slideDir,{recursive:true});
      const persisted=slides.map((slide,index)=>{const target=path.join(slideDir,`scene-${index}.jpg`);fs.copyFileSync(slide,target);return path.relative(path.dirname(manifest),target);});
      fs.writeFileSync(manifest,JSON.stringify({slides:persisted},null,2));
      return manifest;
    }
    if (slides.length<2) { const duplicate=path.join(dir,'scene-1.jpg');fs.copyFileSync(slides[0],duplicate);slides.push(duplicate); }
    return await buildReel(slides,outputPath);
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
}

if (require.main === module) {
  const [, , inputPath, outputPath] = process.argv;
  if (!inputPath || !outputPath) { console.error('usage: node timeline-render.js input.json output'); process.exit(2); }
  renderTimeline(JSON.parse(fs.readFileSync(inputPath,'utf8')),outputPath).then(p=>console.log(JSON.stringify({output:p}))).catch(e=>{console.error(e.message);process.exit(1);});
}
module.exports={normalizeProject,renderTimeline};
