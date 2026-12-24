(()=>{"use strict";
  const nf=new Intl.NumberFormat("ja-JP"), controls="button:not(:disabled),[role=button]:not([aria-disabled=true]),summary,a.cv-button,a.mobile-home-link,a[class*='cta'],a[class*='btn'],a[class*='button']";
  let pressed=null; const releases=new WeakMap();
  const clear=()=>{if(pressed)pressed.classList.remove("cv-pressing");pressed=null};
  document.addEventListener("pointerdown",e=>{clear();if(e.button!==0||!e.isPrimary)return;const t=e.target.closest?.(controls);if(t){pressed=t;t.classList.add("cv-pressing")}},true);
  for(const event of ["pointerup","pointercancel","scroll","dragstart"]) document.addEventListener(event,clear,{capture:true,passive:true});
  window.addEventListener("blur",clear);window.addEventListener("pagehide",clear);document.addEventListener("visibilitychange",()=>{if(document.hidden)clear()});
  document.addEventListener("click",e=>{const t=e.target.closest?.(controls);if(!t)return;clear();const prior=releases.get(t);if(prior){clearTimeout(prior.timer);cancelAnimationFrame(prior.frame)}t.classList.remove("cv-tap-release");const state={timer:0,frame:0};releases.set(t,state);state.frame=requestAnimationFrame(()=>{if(!t.isConnected)return;t.classList.add("cv-tap-release");state.timer=setTimeout(()=>{if(releases.get(t)===state){t.classList.remove("cv-tap-release");releases.delete(t)}},260)})},true);
  for(const box of document.querySelectorAll("[data-cv-garage]")){
    const range=box.querySelector("input[type=range]"),output=box.querySelector("[data-cv-length]"),diagram=box.querySelector(".cv-garage-diagram"),buttons=box.querySelectorAll("[data-cv-preset]");
    if(!range||!output||!diagram)continue; const live=document.createElement("span");live.className="cv-sr-only";live.setAttribute("role","status");live.setAttribute("aria-live","polite");box.append(live);const announce=()=>{live.textContent="車庫 "+output.textContent+"。"+[...diagram.querySelectorAll("[data-cv-car]")].map(row=>row.querySelector(".cv-car-label b").textContent+" "+row.querySelector("[data-cv-result]").textContent).join("。")};
    const update=()=>{const n=Number(range.value);output.textContent=nf.format(n)+" mm";range.setAttribute("aria-valuetext",nf.format(n)+"ミリメートル");diagram.style.setProperty("--garage",(n/4800*100)+"%");
      for(const button of buttons)button.setAttribute("aria-pressed",String(Number(button.dataset.cvPreset)===n));
      for(const row of diagram.querySelectorAll("[data-cv-car]")){const car=Number(row.dataset.cvCar),diff=n-car,result=row.querySelector("[data-cv-result]");row.querySelector(".cv-car-overflow").style.setProperty("--over",Math.max(0,-diff)/4800*100+"%");result.classList.toggle("cv-over",diff<0);result.textContent=diff<0?"× "+nf.format(-diff)+" mm 超過":diff===0?"△ 数値上 余白なし":"○ 数値上 "+nf.format(diff)+" mm 余る"}
    };
    range.addEventListener("input",update);range.addEventListener("change",announce);for(const button of buttons)button.addEventListener("click",()=>{range.value=button.dataset.cvPreset;update();announce()});update();
  }
})();
// Existing hashed ripple asset stays immutable. Remove any aborted legacy ripple after its maximum lifetime.
document.addEventListener("pointerdown",()=>{if(!matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches)return;setTimeout(()=>document.querySelectorAll(".click-glow").forEach(el=>el.remove()),700)},{passive:true});
