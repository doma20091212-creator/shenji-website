// Paste data: URIs here (or send the files and they'll be embedded)
const ASSETS={maskPhoto:"mask.png",bankaiPhoto:"bankai.png",theme:"theme.mp3",voice:"voice.mp3",welcome:"welcome.mp3"};
const $=id=>document.getElementById(id);
function fill(slot,src){if(src){$(slot).textContent="";const i=new Image();i.src=src;i.alt="Shinji Hirako";$(slot).appendChild(i);}}
fill("maskSlot",ASSETS.maskPhoto);fill("bankaiSlot",ASSETS.bankaiPhoto);
if(ASSETS.theme)$("theme").src=ASSETS.theme;
if(ASSETS.voice)$("voice").src=ASSETS.voice;
if(ASSETS.welcome)$("welcome").src=ASSETS.welcome;

const words="Bankai… Sakashima Yokoshima Happō Fusagari".split(" ");
const wordTimes=[400,2700,3400,4200,4800];
$("line").innerHTML=words.map(w=>`<span>${w} </span>`).join("");
let busy=false;
$("go").addEventListener("click",()=>{
 if(busy||document.documentElement.classList.contains("inv"))return;busy=true;
 const cut=$("cut");cut.classList.add("on");
 if(ASSETS.theme){const th=$("theme");th.volume=0.45;th.currentTime=0;th.play().catch(()=>{});}
 if(ASSETS.voice){
  const vo=$("voice");vo.volume=1;vo.currentTime=0;
  setTimeout(()=>vo.play().catch(()=>{}),400);
  vo.onended=()=>{if(ASSETS.theme)$("theme").volume=0.75;};
 }
 const spans=[...$("line").children];
 spans.forEach((s,i)=>setTimeout(()=>s.classList.add("s"),wordTimes[i]??(1200+i*700)));
 setTimeout(()=>{cut.classList.remove("on");spans.forEach(s=>s.classList.remove("s"));
  document.documentElement.classList.add("inv");busy=false;},6600);
});
function reset(){
 if(!document.documentElement.classList.contains("inv"))return;
 document.documentElement.classList.remove("inv");
 if(ASSETS.theme)$("theme").pause();
 if(ASSETS.voice)$("voice").pause();
 if(ASSETS.welcome){const w=$("welcome");w.currentTime=0;w.play().catch(()=>{});}
}
$("reset").addEventListener("click",reset);
addEventListener("keydown",e=>{if(e.key==="Escape")reset();});

// Mirage / illusion hover + scrambled letters on the name
const nm=document.querySelector(".name"),disp=$("disp"),turb=$("turb"),ORIG=nm.textContent;
let illuOn=false,illuScale=0,illuRaf=0,lastScram=0,leaveT=0;
function scrambleStr(s){
 const a=[...s],idx=[];
 for(let i=0;i<a.length;i++)if(a[i]!==" ")idx.push(i);
 for(let i=idx.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [a[idx[i]],a[idx[j]]]=[a[idx[j]],a[idx[i]]];
 }
 return a.join("");
}
function tickIllusion(t){
 const target=illuOn?18:0;
 illuScale+=(target-illuScale)*0.08;
 disp.setAttribute("scale",illuScale.toFixed(1));
 const bfX=(0.010+Math.sin(t*0.0018)*0.004).toFixed(4);
 const bfY=(0.045+Math.cos(t*0.0015)*0.018).toFixed(4);
 turb.setAttribute("baseFrequency",`${bfX} ${bfY}`);
 if(illuOn){
  if(t-lastScram>220){
   lastScram=t;
   nm.textContent=scrambleStr(ORIG);
   nm.dataset.text=scrambleStr(ORIG);
  }
 }else{
  const locked=Math.min(ORIG.length,Math.floor(((t-leaveT)/650)*ORIG.length));
  if(locked>=ORIG.length){
   if(nm.textContent!==ORIG){nm.textContent=ORIG;nm.dataset.text=ORIG;}
  }else if(t-lastScram>110){
   lastScram=t;
   const tail=scrambleStr(ORIG.slice(locked));
   nm.textContent=ORIG.slice(0,locked)+tail;
   nm.dataset.text=ORIG.slice(0,locked)+scrambleStr(ORIG.slice(locked));
  }
 }
 if(illuOn||illuScale>0.2)illuRaf=requestAnimationFrame(tickIllusion);
 else{disp.setAttribute("scale","0");nm.classList.remove("illusion");nm.textContent=ORIG;nm.dataset.text=ORIG;nm.style.minWidth="";illuRaf=0;}
}
nm.addEventListener("mouseenter",()=>{
 if(!illuOn)nm.style.minWidth=nm.getBoundingClientRect().width+"px";
 illuOn=true;nm.classList.add("illusion");
 if(!illuRaf)illuRaf=requestAnimationFrame(tickIllusion);
});
nm.addEventListener("mousemove",e=>{
 const r=nm.getBoundingClientRect();
 const ix=((e.clientX-r.left)/r.width-0.5)*2;
 const iy=((e.clientY-r.top)/r.height-0.5)*2;
 nm.style.setProperty("--ix",ix.toFixed(2));
 nm.style.setProperty("--iy",iy.toFixed(2));
});
nm.addEventListener("mouseleave",()=>{
 illuOn=false;leaveT=performance.now();
 nm.style.setProperty("--ix","0");
 nm.style.setProperty("--iy","0");
});

// Inverted cursor: it moves opposite to the real mouse
let fx=0,fy=0;
addEventListener("mousemove",e=>{fx=innerWidth-e.clientX;fy=innerHeight-e.clientY;
 $("fake").style.left=fx+"px";$("fake").style.top=fy+"px";});
// Clicks land where the inverted cursor is
addEventListener("click",e=>{
 if(!e.isTrusted||!document.documentElement.classList.contains("inv"))return;
 e.preventDefault();e.stopPropagation();
 const el=document.elementFromPoint(fx,fy);if(el&&el.click)el.click();
},true);
// Scrolling is reversed too
addEventListener("wheel",e=>{
 if(!document.documentElement.classList.contains("inv"))return;
 e.preventDefault();scrollBy(-e.deltaX,-e.deltaY);
},{passive:false});
