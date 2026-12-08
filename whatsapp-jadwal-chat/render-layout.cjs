// Usage: node render-layout.cjs <dir> [guide.png]  -> bg.png, mask.png, frame.png
const {chromium}=require('playwright');(async()=>{
const [d,guide]=process.argv.slice(2);const b=await chromium.launch();
for(const [h,f] of [['','bg.png'],['#mask','mask.png'],['#frame','frame.png'],...(guide?[['#g',guide]]:[])]){
const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+d+'/layout.html'+h);await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:f.startsWith('/')?f:d+'/'+f,omitBackground:h=='#frame'});await p.close();}
await b.close();})();
