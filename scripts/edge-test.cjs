"use strict";
const fs=require("node:fs"), path=require("node:path");
const puppeteer=require("/usr/lib/node_modules/puppeteer-core");
const DIR=path.join(__dirname,"..","data-e"); fs.rmSync(DIR,{recursive:true,force:true});
process.env.DATA_DIR=DIR; process.env.PORT="8087";
require("../server/index.js");
const B="http://localhost:8087";
(async()=>{
  await new Promise(r=>setTimeout(r,600));
  const br=await puppeteer.launch({executablePath:"/usr/local/bin/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
  const p=await br.newPage(); const errs=[];
  p.on("pageerror",e=>errs.push("PAGEERR "+e.message));
  p.on("console",m=>{if(m.type()==="error")errs.push("CONSOLE "+m.text())});
  await p.setViewport({width:1440,height:1000});
  await p.goto(B+"/review",{waitUntil:"networkidle2"});

  const out={};

  // 1. empty input
  await p.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>/Review the request/i.test(x.textContent)); if(b)b.click();});
  await new Promise(r=>setTimeout(r,700));
  out.empty=await p.evaluate(()=>({toast:document.querySelector(".toast.show")?.innerText||null, board:!!document.querySelector(".board")}));

  // 2. nonsense input
  await p.type("#src","asdkjhasd qweqwe zxczxc");
  await p.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>/Review the request/i.test(x.textContent)); if(b)b.click();});
  await new Promise(r=>setTimeout(r,1500));
  out.junk=await p.evaluate(()=>({clarity:document.querySelector(".clarity-num b")?.innerText||null, confirmed:document.querySelectorAll(".col")[0]?.querySelectorAll(".item").length||0}));

  // 3. very long input
  await p.evaluate(()=>{document.querySelector("#src").value="";});
  await p.click("#src");
  const long = ("Need a website with 5 pages, contact form, budget 80000. ".repeat(180)).slice(0,12000);
  await p.evaluate((t)=>{
    const el=document.querySelector("#src");
    const setter=Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,"value").set;
    setter.call(el,t);
    el.dispatchEvent(new Event("input",{bubbles:true}));
  }, long);
  await new Promise(r=>setTimeout(r,300));
  await p.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>/Review the request/i.test(x.textContent)); if(b)b.click();});
  await new Promise(r=>setTimeout(r,2500));
  out.long=await p.evaluate(()=>({clarity:document.querySelector(".clarity-num b")?.innerText||null, crashed:!document.querySelector(".board")}));

  // 4. repeated attempts
  let ok=0;
  for(let i=0;i<4;i++){
    await p.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>/Review the request/i.test(x.textContent)); if(b)b.click();});
    await new Promise(r=>setTimeout(r,900));
    if(await p.evaluate(()=>!!document.querySelector(".board"))) ok++;
  }
  out.repeat=ok+"/4";

  // 5. mobile on the new panels
  await p.setViewport({width:390,height:844});
  await p.goto(B+"/review",{waitUntil:"networkidle2"});
  await p.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>/Use an example/i.test(x.textContent)); if(b)b.click();});
  await new Promise(r=>setTimeout(r,300));
  await p.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>/Review the request/i.test(x.textContent)); if(b)b.click();});
  await new Promise(r=>setTimeout(r,1600));
  out.mobile=await p.evaluate(()=>({
    overflow:document.documentElement.scrollWidth>390,
    progress:!!document.querySelector(".progress"),
    progWidth:document.querySelector(".progress")?.getBoundingClientRect().width||0
  }));

  console.log(JSON.stringify({errs,...out},null,1));
  await br.close(); fs.rmSync(DIR,{recursive:true,force:true}); process.exit(0);
})();
