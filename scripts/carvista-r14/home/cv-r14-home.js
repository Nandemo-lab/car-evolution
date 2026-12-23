/* Only the new exhibit selector. No changes to existing search, year, maker, or compare logic. */
(() => {
  const root=document.querySelector('#home.cv14-home .cv14-exhibit');
  if (!root) return;
  const left=root.querySelector('.cv14-era-70');
  const options=[...root.querySelectorAll('[data-cv14-year]')];
  if (!left || options.length!==2) return;
  const models={
    2007:{gen:'70系',src:'/images/cars/voxy/top-70-standard-v3.jpg',href:'/voxy-70-2007-vs-2010-face.html'},
    2014:{gen:'80系',src:'/images/cars/voxy/top-80-standard-v3.jpg',href:'/voxy-80-zenki-kouki.html'}
  };
  options.forEach(button=>button.addEventListener('click',()=>{
    const year=button.dataset.cv14Year,model=models[year];
    if(!model)return;
    const img=left.querySelector('img'),label=left.querySelector('.cv14-year-label');
    img.src=model.src;img.alt='VOXY '+year+'年 '+model.gen+'の制作ビジュアル';
    label.querySelector('strong').textContent=year;
    label.querySelector('span').textContent=model.gen;
    left.href=model.href;
    options.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  }))
})();
