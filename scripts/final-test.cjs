"use strict";
const fs=require("node:fs"), path=require("node:path");
const puppeteer=require("/usr/lib/node_modules/puppeteer-core");
const DIR=path.join(__dirname,"..","data-t"); fs.rmSync(DIR,{recursive:true,force:true});
process.env.DATA_DIR=DIR; process.env.PORT="8088";
require("../server/index.js");
const B="http://localhost:8088";
(async()=>{
  await new Promise(r=>setTimeout(r,600));
  const br=await puppeteer.launch({executablePath:"/usr/local/bin/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
  const p=await br.newPage(); const errs=[];
  p.on("pageerror",e=>errs.push("PAGEERR "+e.message));
  p.on("console",m=>{if(m.type()==="error")errs.push("CONSOLE "+m.text())});
  await p.setViewport({width:1440,height:1000});

  // sign up through the API so the test does not depend on the login UI
  await p.goto(B+"/review",{waitUntil:"networkidle2"});
  const su = await p.evaluate(async()=>{
    const r = await fetch("/api/auth/signup",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:"Raj",email:"raj@f.in",password:"password123"})});
    return r.status;
  });
  await p.reload({waitUntil:"networkidle2"});
  await new Promise(r=>setTimeout(r,600));

  // review with a festival deadline
  await p.goto(B+"/review",{waitUntil:"networkidle2"});
  await p.type("#src","Need a 5 page website. Modern look. Before Diwali please. Budget 80000. I will send photos.");
  await p.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>/Review the request/i.test(x.textContent)); if(b)b.click();});
  await new Promise(r=>setTimeout(r,1600));
  const r1=await p.evaluate(()=>({
    clarity: document.querySelector(".clarity-num b")?.innerText,
    resolved: document.querySelector(".resolved")?.innerText || null,
    q: document.querySelector(".qlist li .q")?.innerText || null,
    progress: !!document.querySelector(".progress"),
    settled: document.querySelector(".prog-line")?.innerText
  }));

  // reply loop
  await p.type(".reply-input","Go live by 20 January. Two rounds of revisions. Content we will send.");
  await p.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>/Update to version/i.test(x.textContent)); if(b)b.click();});
  await new Promise(r=>setTimeout(r,1500));
  const r2=await p.evaluate(()=>({
    clarity: document.querySelector(".clarity-num b")?.innerText,
    trail: document.querySelectorAll(".trail li").length,
    trailText: document.querySelector(".trail li")?.innerText.replace(/\s+/g," "),
    progLine: document.querySelector(".prog-line")?.innerText.replace(/\s+/g," ")
  }));

  // save + share
  await p.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>/Save to history/i.test(x.textContent)); if(b)b.click();});
  await new Promise(r=>setTimeout(r,1200));
  const saved=await p.evaluate(()=>document.querySelector(".saved-note")?.innerText||null);
  await p.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>/Share with a colleague/i.test(x.textContent)); if(b)b.click();});
  await new Promise(r=>setTimeout(r,1200));
  const shareUrl=await p.evaluate(()=>{try{return localStorage.getItem("last-share")||null}catch(e){return null}});

  // read the share token from the API instead
  const list=await p.evaluate(async()=>{const r=await fetch("/api/briefs",{credentials:"same-origin"}); const d=await r.json(); return d.briefs[0]?.id||null;});
  const tokRes=await p.evaluate(async(id)=>{const r=await fetch("/api/share",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({briefId:id})}); const d=await r.json(); return d.url;},list);

  await p.goto(B+tokRes,{waitUntil:"networkidle2"});
  await new Promise(r=>setTimeout(r,900));
  const shared=await p.evaluate(()=>({h1:document.querySelector("h1")?.innerText, fields:document.querySelectorAll(".share-field").length}));
  await p.type(".share-name","Srujan");
  await p.type(".comment-input","I will confirm the Diwali date with them.");
  await p.evaluate(()=>{const b=[...document.querySelectorAll(".share-field button")].find(x=>/Comment/i.test(x.textContent)); if(b)b.click();});
  await new Promise(r=>setTimeout(r,1200));
  await p.evaluate(()=>{const i=document.querySelector(".owner-input"); if(i){i.value="Srujan"; i.dispatchEvent(new Event("blur",{bubbles:true}));}});
  await new Promise(r=>setTimeout(r,1200));
  const after=await p.evaluate(()=>({comments:document.querySelectorAll(".comments li").length, owner:document.querySelector(".owner-input")?.value}));

  console.log(JSON.stringify({errs,r1,r2,saved,shared,after,tokRes},null,1));
  await br.close(); fs.rmSync(DIR,{recursive:true,force:true}); process.exit(0);
})();
