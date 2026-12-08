const {chromium}=require('playwright');(async()=>{
const [d,out,dur,fps,preview]=process.argv.slice(2);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+d+'/overlay.html');await p.evaluate(()=>document.fonts.ready);
if(preview){await p.screenshot({path:preview,omitBackground:true});await b.close();return;}
const n=Math.ceil(dur*fps);
for(let i=0;i<n;i++){await p.evaluate(t=>render(t),i/fps);await p.screenshot({path:`${out}/o_${String(i).padStart(4,'0')}.png`,omitBackground:true});}
await b.close();})();
