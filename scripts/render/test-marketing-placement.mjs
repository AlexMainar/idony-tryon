import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const root=process.cwd(),modules=new Map();
function compile(file){
 if(modules.has(file))return modules.get(file);
 let code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2020}}).outputText;
 code=code.replace(/from\s+["']([^"']+)["']/g,(_,spec)=>'from '+JSON.stringify(compile((spec.startsWith('@/')?path.join(root,spec.slice(2)):path.resolve(path.dirname(file),spec))+'.ts')));
 const url='data:text/javascript;base64,'+Buffer.from(code).toString('base64');modules.set(file,url);return url;
}
const load=p=>import(compile(path.join(root,p)));
const {complexionFaceFrame,cheekPlacement}=await load('lib/render/complexion/placement.ts');
const {beautyRegions}=await load('lib/render/effects/beautyRegions.ts');
const {collectRgbDeposits}=await load('lib/render/complexion/depositRgb.ts');
const {renderBlush}=await load('lib/render/tonePresets/blush.ts');
const {renderBronzer}=await load('lib/render/tonePresets/bronzer.ts');
const catalog=JSON.parse(fs.readFileSync('data/products.json'));
assert.equal(catalog.dream_paint_blush_ibiza.color,'#ff5f70');
assert.equal(catalog.dream_paint_blush_chelsea.color,'#ae4468');
assert.equal(catalog.flush_bloom_stick.optical_profile.deposit_color,'#bb465c');
assert.deepEqual(Object.keys(catalog.dream_paint_bronzer.regions),['cheekbones']);
globalThis.Path2D=class {moveTo(){}lineTo(){}closePath(){}quadraticCurveTo(){}bezierCurveTo(){}addPath(){}};
const w=800,h=600,points=Array.from({length:478},()=>({x:.5,y:.5,z:0}));
for(const [id,x,y]of [[33,.32,.32],[133,.43,.32],[263,.68,.32],[362,.57,.32],[10,.5,.12],[152,.5,.88],[234,.22,.5],[454,.78,.5],[5,.5,.45],[4,.5,.53],[98,.44,.54],[327,.56,.54],[55,.43,.25],[285,.57,.25],[61,.4,.66],[291,.6,.66],[0,.5,.63],[17,.5,.71],[13,.5,.65],[14,.5,.68]])points[id]={x,y,z:0};
const left=[116,143,111,117,118,101,50,123],right=[345,372,340,346,347,330,280,352];
for(const [ids,side]of [[left,-1],[right,1]])ids.forEach((id,i)=>{const a=i/ids.length*Math.PI*2;points[id]={x:.5+side*.18+Math.cos(a)*.06,y:.48+Math.sin(a)*.05,z:0};});
const cheek=left.map(i=>({x:points[i].x*w,y:points[i].y*h})),frame=complexionFaceFrame(points,w,h);
assert(frame);const a=cheekPlacement(cheek,frame,'blush'),flush=cheekPlacement(cheek,frame,'flush');
assert(a.centerY>Math.max(...cheek.map(p=>p.y))-.025*h,'deposit moves to central cheek');
assert(flush.centerY>a.centerY,'Flush is lowered further from the eye');
// Rotating/translating/scaling a face must carry the deposit with it.
for(const angle of [-.5,0,.5]){
 const scale=1.2,dx=13,dy=-8,c=Math.cos(angle),s=Math.sin(angle);
 const move=p=>({x:dx+scale*(p.x*c-p.y*s),y:dy+scale*(p.x*s+p.y*c)});
 const transformed=points.map(p=>{const q=move({x:p.x*w,y:p.y*h});return {...p,x:q.x/w,y:q.y/h};});
 const b=cheekPlacement(cheek.map(move),complexionFaceFrame(transformed,w,h),'blush'),expected=move({x:a.centerX,y:a.centerY});
 assert(Math.hypot(b.centerX-expected.x,b.centerY-expected.y)<1e-9);
 assert(Math.abs(b.rotation-a.rotation-angle)<1e-9);
 assert(Math.abs(b.width-a.width*scale)<1e-9);
}
assert(beautyRegions(points,w,h));assert.equal(beautyRegions(null,w,h),null);
assert.equal(beautyRegions(points.map(p=>({...p,x:NaN})),w,h),null);
const ctx={canvas:{width:w,height:h}};
const bronzer=collectRgbDeposits(ctx,()=>renderBronzer(ctx,points,catalog.dream_paint_bronzer,w,h,()=>''));
assert.equal(bronzer.passes.length,6,'only three cheek fields on each side');
assert(bronzer.passes.every(p=>p.color==='#8c5145'));
for(const key of ['dream_paint_blush_ibiza','dream_paint_blush_chelsea']){
 const tone={...catalog[key],regions:Object.fromEntries(Object.entries(catalog[key].regions).filter(([name])=>['cheeks','nose','nose_contour'].includes(name)))};
 const {passes}=collectRgbDeposits(ctx,()=>renderBlush(ctx,points,tone,w,h,()=>''));
 const nose=passes.flatMap(p=>p.layers).filter(l=>Math.abs(l.centerX-w*.5)<w*.01&&l.centerY>h*.4&&l.centerY<h*.6);
 assert.equal(nose.length,1,'one diffuse nose field, no second contour stripe');
 assert.equal(nose[0].clipToPath,false,'the nose is never cut into a polygon bar');
 assert(nose[0].centerY>h*.45,'nose tint stays below the brow/upper bridge');
}
console.log('Marketing placement: head-relative cheeks, cheek-only bronzer, one uncut nose gradient, approved Blush colors and valid face masks passed.');
