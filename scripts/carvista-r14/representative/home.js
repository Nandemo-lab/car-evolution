/* Local, real image-expansion mode; no third-party requests and no extra animation. */
(()=>{const gallery=document.querySelector('[data-representative-home] .cv14-exhibit'),btn=gallery?.querySelector('.cv5-expand');if(!btn)return;
btn.setAttribute('aria-controls','cv5-pair');btn.addEventListener('click',()=>{let open=btn.getAttribute('aria-pressed')!=='true';btn.setAttribute('aria-pressed',String(open));gallery.dataset.expanded=String(open);btn.textContent=open?'横に並べる':'大きく見る';btn.setAttribute('aria-label',open?'比較画像を横に並べる':'比較画像を大きく見る');});})();
