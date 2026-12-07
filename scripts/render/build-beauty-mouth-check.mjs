// Offline WebGL regression: lip protection must not leave untreated skin around
// the mouth. Optional local fixtures stay in the generated, untracked HTML.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const root = process.cwd();
const output = process.argv[2] || '/tmp/beauty-mouth-check.html';
const fixture = process.argv[3] ? JSON.parse(fs.readFileSync(process.argv[3])) : null;
const baseline = process.argv[4] ? path.resolve(process.argv[4]) : null;
const cache = new Map();
function compile(file) {
  if (cache.has(file)) return cache.get(file);
  let code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  code = code.replace(/from\s+["']([^"']+)["']/g, (_, spec) => {
    const dependency = spec.startsWith('@/') ? path.join(root, spec.slice(2))
      : file === baseline ? path.join(root, 'lib/render/effects', spec)
      : path.resolve(path.dirname(file), spec);
    return 'from ' + JSON.stringify(compile(dependency + '.ts'));
  });
  const url = 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
  cache.set(file, url);
  return url;
}
const script = `
import {BeautyFilter} from ${JSON.stringify(compile(root + '/lib/render/effects/BeautyFilter.ts'))};
import {createEtherealRenderer} from ${JSON.stringify(compile(root + '/lib/render/ethereal/renderer.ts'))};
${baseline ? `import {BeautyFilter as BeforeFilter} from ${JSON.stringify(compile(baseline))};` : ''}
const fixture=${JSON.stringify(fixture)};
const tone=${JSON.stringify(JSON.parse(fs.readFileSync('data/products.json')).ethereal_luminizer)};
const lipIds=[61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146];
const reports=[],status=document.querySelector('pre');
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const read=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
const snapshot=c=>{const out=canvas(c.width,c.height);out.getContext('2d').drawImage(c,0,0);return out};
const render=(filter,src,points)=>{filter.processFrame(src,{},0,points);return snapshot(filter.getRenderedWebGLCanvas());};
function assert(ok,label){if(!ok)throw Error(label);reports.push(label);}
function display(label,images){const row=document.createElement('section');const title=document.createElement('h2');title.textContent=label;row.append(title);for(const [name,image]of images){const item=document.createElement('div');const p=document.createElement('p');p.textContent=name;item.append(p,image);row.append(item);}document.body.append(row);}
function diff(a,b,predicate=()=>true,w=640){let max=0,sum=0,count=0;for(let i=0;i<a.length;i+=4){if(!predicate(i/4%w,Math.floor(i/4/w)))continue;for(let k=0;k<3;k++){const d=Math.abs(a[i+k]-b[i+k]);max=Math.max(max,d);sum+=d;}count++;}return {max,mean:sum/Math.max(1,count*3),count};}
function lipPath(points,w,h){const p=new Path2D();lipIds.forEach((id,i)=>p[i?'lineTo':'moveTo'](points[id].x*w,points[id].y*h));p.closePath();return p;}
function distanceToLips(points,w,h,x,y){let distance=Infinity;lipIds.forEach((id,i)=>{const a=points[id],b=points[lipIds[(i+1)%lipIds.length]],ax=a.x*w,ay=a.y*h,dx=(b.x-a.x)*w,dy=(b.y-a.y)*h,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));distance=Math.min(distance,Math.hypot(x-ax-t*dx,y-ay-t*dy));});return distance;}
function pointsFor(open,angle){
 const points=Array.from({length:478},()=>({x:.5,y:.5,z:0}));
 for(const [id,x,y]of [[10,.5,.12],[152,.5,.90],[234,.2,.48],[454,.8,.48],[33,.30,.34],[133,.43,.34],[159,.365,.325],[145,.365,.355],[263,.70,.34],[362,.57,.34],[386,.635,.325],[374,.635,.355]])points[id]={x,y,z:0};
 const lip=[[.37,.69],[.40,.673],[.425,.66],[.45,.658],[.47,.661],[.5,.665],[.53,.661],[.55,.658],[.575,.66],[.60,.673],[.63,.69],[.60,.718],[.575,.731],[.55,.741],[.53,.745],[.5,.746],[.47,.745],[.45,.741],[.425,.731],[.40,.718]];
 lipIds.forEach((id,i)=>points[id]={x:lip[i][0],y:.69+(lip[i][1]-.69)*open,z:0});
 points[13]={x:.5,y:.69-.01*open,z:0};points[14]={x:.5,y:.69+.025*open,z:0};
 for(const p of points){const x=(p.x-.5)*640,y=(p.y-.5)*720;p.x=.5+(x*Math.cos(angle)-y*Math.sin(angle))/640;p.y=.5+(x*Math.sin(angle)+y*Math.cos(angle))/720;}
 return points;
}
try{
 const cases=[];
 for(const [open,angle]of [[.7,0],[1,0],[1.8,0],[1,-.45],[1,.45]]){
  const w=640,h=720,points=pointsFor(open,angle),source=canvas(w,h),ctx=source.getContext('2d');
  ctx.fillStyle='#b98169';ctx.fillRect(0,0,w,h);const lips=lipPath(points,w,h);ctx.fillStyle='#995667';ctx.fill(lips);
  const filter=new BeautyFilter(source),out=render(filter,source,points);
  const referencePoints=points.map(p=>({...p}));for(const id of [...lipIds,13,14])referencePoints[id].x-=3;
  const reference=render(filter,source,referencePoints),a=read(out),b=read(reference),raw=read(source);
  const skin=(x,y)=>distanceToLips(points,w,h,x+.5,y+.5)>4&&!ctx.isPointInPath(lips,x+.5,y+.5);
  const error=diff(a,b,skin,w);
  assert(error.max<=1,'Adjacent skin receives the same beauty illumination: open='+open+', roll='+angle+' (max '+error.max+')');
  const protectedError=diff(a,raw,(x,y)=>ctx.isPointInPath(lips,x+.5,y+.5)&&distanceToLips(points,w,h,x+.5,y+.5)>4,w);
  assert(protectedError.count>20&&protectedError.max<=1,'Lip pigment and texture remain untouched (max '+protectedError.max+')');
  const noFace=render(filter,source,null);assert(diff(read(noFace),raw,()=>true,w).max===0,'Without face landmarks camera is unchanged');
  assert(a[0]===raw[0]&&a[1]===raw[1]&&a[2]===raw[2],'Background remains untouched');
  filter.dispose();cases.push({open,angle,error,protectedError});
  if(open===1&&angle===0)display('Synthetic skin — same light next to the mouth',[['Original',source],['Beauty',out],['Skin reference',reference]]);
 }
 if(fixture){
  const image=new Image();image.src=fixture.basePng;await image.decode();const source=canvas(fixture.width,fixture.height);source.getContext('2d').drawImage(image,0,0);
  const filter=new BeautyFilter(source),after=render(filter,source,fixture.landmarks),images=[['Camera',source],['Corrected beauty',after]];
  ${baseline ? `{const old=new BeforeFilter(source),before=render(old,source,fixture.landmarks);images.splice(1,0,['Previous beauty',before]);old.dispose();
  const bounds=lipIds.map(id=>fixture.landmarks[id]),xs=bounds.map(p=>p.x*source.width),ys=bounds.map(p=>p.y*source.height),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,r=Math.hypot(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
  assert(diff(read(before),read(after),(x,y)=>Math.hypot(x-cx,y-cy)>r,source.width).max===0,'Existing beauty is identical outside the mouth region');}` : ''}
  display('Saved camera fixture — no camera permission',images);
  const renderer=createEtherealRenderer('film'),out=canvas(source.width,source.height);
  const options={source:after,landmarks:fixture.landmarks,product:tone,exposureGain:1,enabled:false,frozen:true,timestampMs:1000,lightingOverride:fixture.renderState?.lighting};
  renderer.draw(out.getContext('2d'),options);const without=read(out);renderer.draw(out.getContext('2d'),{...options,enabled:true});const withProduct=read(out);
  const xs=lipIds.map(id=>fixture.landmarks[id].x*source.width),ys=lipIds.map(id=>fixture.landmarks[id].y*source.height),left=Math.min(...xs)-8,right=Math.max(...xs)+8,top=Math.min(...ys)-8,bottom=Math.max(...ys)+8;
  assert(diff(without,withProduct,(x,y)=>x>left&&x<right&&y>top&&y<bottom,source.width).max<=1,'Ethereal itself does not add a perioral shadow');
  assert(diff(without,withProduct,()=>true,source.width).max>0,'Ethereal cheek reflection remains present');
  display('Final Ethereal pipeline',[['Beauty + Ethereal',snapshot(out)]]);renderer.dispose();filter.dispose();
 }
 status.textContent='PASS\\n'+reports.join('\\n')+'\\n'+JSON.stringify(cases);document.title='PASS Beauty mouth';
}catch(error){status.textContent='FAIL: '+error.message+'\\n'+reports.join('\\n');document.title='FAIL Beauty mouth';}
`;
fs.writeFileSync(output, '<!doctype html><meta charset="utf-8"><title>Beauty mouth check</title><style>body{background:#eee;color:#222;font:15px system-ui;margin:20px}pre{white-space:pre-wrap}section{display:flex;gap:12px;flex-wrap:wrap}h2{width:100%;font-size:18px}canvas{width:300px;max-width:90vw}p{margin:8px 0}</style><pre>Running mouth illumination checks…</pre><script type="module">' + script + '</script>');
console.log('Offline beauty mouth regression ready: ' + output);
