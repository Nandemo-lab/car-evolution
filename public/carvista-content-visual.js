(()=>{"use strict";
 for(const [index,section] of [...document.querySelectorAll(".cv-read-enhanced")].entries()){
   const boxes=[...section.querySelectorAll("[data-cv-review-check]")],progress=section.querySelector(".cv-read-progress");if(!progress)continue;
   if(!boxes.length){progress.remove();continue}
   const output=progress.querySelector("output"),bar=progress.querySelector("i"),key="cv:checks:v2:"+location.pathname+":"+index+":"+section.getAttribute("data-cv-source-sha");
   const memo=document.createElement("small");memo.textContent="このタブ内で一時保存";
   const reset=document.createElement("button");reset.type="button";reset.className="cv-check-reset";reset.textContent="リセット";
   progress.append(memo,reset);
   try{const v=JSON.parse(sessionStorage.getItem(key)||"null");if(Array.isArray(v)&&v.length===boxes.length)boxes.forEach((b,i)=>b.checked=Boolean(v[i]))}catch{}
   const update=()=>{const n=boxes.filter(x=>x.checked).length;output.textContent=n+" / "+boxes.length;bar.style.width=(100*n/boxes.length)+"%";reset.hidden=n===0;try{sessionStorage.setItem(key,JSON.stringify(boxes.map(b=>b.checked)))}catch{}};
   section.addEventListener("change",e=>{if(e.target.matches("[data-cv-review-check]"))update()});reset.addEventListener("click",()=>{boxes.forEach(b=>b.checked=false);update();boxes[0].focus()});update();
 }
})();
;(()=>{"use strict";for(const [i,label] of [...document.querySelectorAll(".cv-inline-task")].entries()){
 const box=label.querySelector("input[type=checkbox]");if(!box)continue;
 const key="cv:inline:v2:"+location.pathname+":"+i;
 const memo=document.createElement("small");memo.textContent="このタブ内で一時保存";memo.className="cv-inline-memo";label.querySelector("span")?.append(memo);
 try{box.checked=sessionStorage.getItem(key)==="yes"}catch{}
 box.addEventListener("change",()=>{try{sessionStorage.setItem(key,box.checked?"yes":"no")}catch{}});
}})();
