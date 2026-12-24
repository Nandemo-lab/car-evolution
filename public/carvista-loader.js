(()=>{"use strict";
 let overlay=null,timer=0,failsafe=0,demoTimer=0,epoch=0;
 const setup=()=>{if(overlay)return overlay;if(!document.body)return null;overlay=document.createElement("div");overlay.className="cv-loader-overlay";overlay.setAttribute("aria-hidden","true");overlay.innerHTML='<div class="cv-loader-inner"><div class="cv-loader-brand">CarVista</div><div class="cv-loader-road" aria-hidden="true"><i class="cv-loader-puff"></i><div class="cv-loader-car"><i class="cv-loader-window is-first"></i><i class="cv-loader-window is-second"></i><i class="cv-loader-wheel is-first"></i><i class="cv-loader-wheel is-second"></i><i class="cv-loader-lamp"></i></div></div><div class="cv-loader-message" role="status" aria-live="polite">次の景色へ<span class="cv-loader-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="cv-loader-sr">ページを読み込んでいます</span></div></div>';document.body.append(overlay);return overlay};
 const hide=()=>{epoch++;clearTimeout(timer);clearTimeout(failsafe);clearTimeout(demoTimer);if(overlay){overlay.classList.remove("is-visible");overlay.setAttribute("aria-hidden","true")}};
 const show=()=>{const node=setup();if(!node||document.hidden)return;node.classList.add("is-visible");node.setAttribute("aria-hidden","false");clearTimeout(failsafe);failsafe=setTimeout(hide,3000)};
 const wait=(e)=>{clearTimeout(timer);const id=++epoch;timer=setTimeout(()=>{if(id===epoch&&!e.defaultPrevented)show()},180)};
 // Initial content should never be covered merely because a noncritical resource is still loading.
 // During a real same-origin navigation, show only after a short wait; no artificial minimum.
 window.addEventListener("pageshow",hide);window.addEventListener("pagehide",hide);window.addEventListener("popstate",hide);window.addEventListener("hashchange",hide);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)hide()});document.addEventListener("keydown",e=>{if(e.key==="Escape"||(overlay?.classList.contains("is-visible")&&["Tab","Enter"," "].includes(e.key)))hide()});
 const normalized=p=>p.replace(/\/index\.html$/,"/").replace(/\.html$/,"").replace(/\/$/,"")||"/";
 const eligible=e=>{
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return null;
 const link=e.target.closest?.("a[href]");if(!link||link.hasAttribute("download")||link.target&&link.target!=="_self"||link.getAttribute("href").startsWith("#")||link.getAttribute("rel")?.includes("external"))return null;
 let u;try{u=new URL(link.href,location.href)}catch{return null}
 if(u.origin!==location.origin||!["http:","https:"].includes(u.protocol)||(normalized(u.pathname)===normalized(location.pathname)&&u.search===location.search)||link.getAttribute("aria-disabled")==="true")return null;
 // Internal HTML routes only: not images, downloads, or data files.
 if(!(/\/$|\.html$/.test(u.pathname)) && /\.[^/]+$/.test(u.pathname))return null;
 return u;
 };
 document.addEventListener("click",e=>{if(!eligible(e))return;queueMicrotask(()=>{if(!e.defaultPrevented&&eligible(e))wait(e)})},false);
 // Explicit preview demo only; no effect on normal routing.
 document.addEventListener("click",e=>{if(e.target.closest?.("[data-cv-loader-demo]")){hide();show();demoTimer=setTimeout(hide,2100)}});
})();
