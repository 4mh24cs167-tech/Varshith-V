import {chromium,devices} from 'playwright';
const browser=await chromium.launch({executablePath:process.env.CHROME||"C:/Program Files/Google/Chrome/Application/chrome.exe"});
try{
 const p=await browser.newPage({...devices['Pixel 7'],deviceScaleFactor:2});
 await p.goto(process.env.PORTFOLIO_URL||"http://127.0.0.1:3001",{timeout:60000});
 await p.waitForSelector('main.settled',{timeout:22000});
 console.log('Resources before scroll:',await p.evaluate(()=>{const media=performance.getEntriesByType("resource").filter(item=>/\.(?:mp4|webm|webp|png|jpg)/.test(item.name));return [media.map(item=>new URL(item.name).pathname),Math.round(media.reduce((n,item)=>n+item.transferSize,0)/1024)]}));
 for(const name of ['hero','stack','gallery','contact']){
   const summary=await p.evaluate(async name=>{
      const hero=document.querySelector('.hero').offsetHeight;
      const y=name==='gallery'?document.querySelector('#projects').offsetTop:name==='contact'?document.querySelector('#contact').offsetTop:name==='stack'?hero:0;
      scrollTo({top:y,behavior:'instant'});
      await new Promise(r=>setTimeout(r,600));
      const durations=[];
      let previous=await new Promise(requestAnimationFrame),start=previous;
      while(previous-start<1650){
        const now=await new Promise(requestAnimationFrame);
        const frac=Math.min(1,(now-start)/1600);
        durations.push(now-previous);
        previous=now;
        if(name!=='contact')scrollTo({top:y+frac*hero*(name==='gallery'?.88:1),behavior:'instant'})
      }
      durations.sort((a,b)=>a-b);
      return [durations.length,Math.round(durations[Math.floor(durations.length*.5)]),Math.round(durations[Math.floor(durations.length*.95)])]
   },name);
   console.log(name,"frames, median ms, p95 ms",summary);
 }
}finally{await browser.close()}
