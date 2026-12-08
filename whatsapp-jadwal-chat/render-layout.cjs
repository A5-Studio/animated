const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch();const d=process.argv[2];
for(const [h,f] of [['','bg.png'],['#mask','mask.png'],['#g','/tmp/claude-0/s/686747883987/scratchpad/guide.png']]){
const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+d+'/layout.html'+h);await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:f.startsWith('/')?f:d+'/'+f});await p.close();}
await b.close();})();
