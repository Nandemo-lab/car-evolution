/* Interactive model exhibition; original search, year finder, maker filter and compare code remain untouched. */
(() => {
  const root=document.querySelector('#home.cv14-home .cv14-exhibit');
  if (!root) return;
  const pair=[...root.querySelectorAll('[data-cv14-side]')];
  const years=[...root.querySelectorAll('[data-cv14-year]')];
  const tabs=[...root.querySelectorAll('[data-cv14-model]')];
  if(pair.length!==2||years.length!==2)return;
  const heritage=(slug,file,year,gen,href) => ({year,gen,src:'/images/cars/'+slug+'/'+file,href,width:1408,height:668});
  const voxy=(year,slug,href) => ({year,gen:slug+'系',src:'/images/cars/voxy/top-'+slug+'-standard-v3.jpg',href,width:1536,height:1024});
  const models={
    voxy:{name:'VOXY',maker:'トヨタ',question:'ライトとグリル、どこが変わった？',cars:[
      voxy('2007','70','/voxy-70-2007-vs-2010-face.html'),
      voxy('2014','80','/voxy-80-zenki-kouki.html'),
      voxy('2022','90','/cars/voxy.html#compare')]},
    'n-box':{name:'N-BOX',maker:'ホンダ',question:'丸いライト、いつ変わった？',cars:[
      heritage('n-box','gen1-2011.webp','2011','JF1/JF2','/n-box-jf1-vs-jf3.html'),
      heritage('n-box','gen2-2017.webp','2017','JF3/JF4','/n-box-jf3-vs-jf5.html'),
      heritage('n-box','gen3-2023.webp','2023','JF5/JF6','/cars/n-box.html#compare')]},
    stepwgn:{name:'STEP WGN',maker:'ホンダ',question:'グリルとボディの線に注目。',cars:[
      heritage('stepwgn','gen4-2009-anon-normalized.webp','2009','RK系','/stepwgn-rk-vs-rp.html'),
      heritage('stepwgn','gen5-2015.webp','2015','RP1〜5','/stepwgn-rp-vs-rp6.html'),
      heritage('stepwgn','gen6-2022.webp','2022','RP6〜8','/cars/stepwgn.html#compare')]}
  };
  let active='n-box',leftIndex=0,revision=0;
  const status=root.querySelector('[data-cv14-exhibit-status]');
  const updateItem=(el,car,name)=>{
    const img=el.querySelector('img'),label=el.querySelector('.cv14-year-label');
    img.src=car.src;img.alt=name+' '+car.year+'年 '+car.gen+'の制作ビジュアル';
    img.width=car.width;img.height=car.height;
    label.querySelector('strong').textContent=car.year;
    label.querySelector('span').textContent=car.gen;
    el.href=car.href;
  };
  // Keep the current exhibition visible while loading the next pair. Do not relabel an old image
  // or present a blank frame on a slow connection.
  async function choose(model,index){
    const data=models[model];if(!data)return;
    const token=++revision,cars=[data.cars[index],data.cars[2]];
    root.setAttribute('aria-busy','true');
    try {
      await Promise.all(cars.map(car=>{
        const image=new Image();image.src=car.src;
        return image.decode();
      }));
    }catch{
      if(token===revision){root.removeAttribute('aria-busy');status.textContent='画像を読み込めませんでした。もう一度お試しください。';}
      return;
    }
    if(token!==revision)return;
    active=model;leftIndex=index;
    root.dataset.cv14ModelActive=model;
    root.querySelector('.cv14-exhibit-head strong').textContent=data.maker+' '+data.name;
    root.querySelector('.cv14-exhibit-question').textContent=data.question;
    pair.forEach((el,i)=>updateItem(el,cars[i],data.name));
    syncMobile();
    const link=root.querySelector('.cv14-exhibit-all');
    link.href='/cars/'+model+'.html';
    link.firstChild.textContent=data.name+'の歴代を見る ';
    const introLink=document.querySelector('.cv14-intro a[href="#home-evolution"],.cv14-intro a[data-cv14-exhibit-primary]');
    if(introLink){introLink.dataset.cv14ExhibitPrimary='';introLink.href='/cars/'+model+'.html';introLink.textContent=data.name+'の進化を見る ›';}
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cv14Model===model)));
    years.forEach((b,i)=>{b.dataset.cv14Year=data.cars[i].year;b.textContent=data.cars[i].year+'年';b.setAttribute('aria-pressed',String(i===index));});
    root.removeAttribute('aria-busy');
    status.textContent=data.name+' '+cars[0].year+'年 と '+cars[1].year+'年を比較中';
  }
  // Use the full phone width for the image by default, keeping the original
  // side-by-side mode one tap away. Both images have their original pixels,
  // and the boundary reveals existing pixels rather than manufacturing detail.
  const mobile=root.querySelector('.cv-mobile-compare');
  const toggle=mobile?.querySelector('.cv-mobile-pair-toggle');
  const range=mobile?.querySelector('input[type=range]');
  function syncMobile(){
    if(!mobile)return;
    pair.forEach((el,i)=>{
      const target=mobile.querySelector('[data-mobile-side="'+i+'"]'),source=el.querySelector('img');
      target.src=source.src;target.alt=source.alt;target.width=source.width;target.height=source.height;
      mobile.querySelector('[data-mobile-year="'+i+'"]').textContent=el.querySelector('.cv14-year-label strong').textContent+'年';
    });
  }
  if(range){
    root.classList.add('cv-mobile-slider-ready');
    const initialImages=[...mobile.querySelectorAll('img')];
    if(initialImages.some(img=>!img.complete||!img.naturalWidth)){
      mobile.classList.add('cv-mobile-loading-state');
      Promise.all(initialImages.map(img=>img.decode())).then(()=>mobile.classList.remove('cv-mobile-loading-state')).catch(()=>{
        mobile.classList.remove('cv-mobile-loading-state');
        root.classList.remove('cv-mobile-slider-ready');
      });
    }
    range.addEventListener('input',()=>mobile.style.setProperty('--cv-boundary',range.value+'%'));
    toggle.addEventListener('click',()=>{
      const sideBySide=toggle.getAttribute('aria-pressed')!=='true';
      root.classList.toggle('cv-mobile-pair',sideBySide);
      toggle.setAttribute('aria-pressed',String(sideBySide));
      toggle.textContent=sideBySide?'重ねて見比べる':'2台を横に並べる';
    });
    syncMobile();
  }
  // A full-width, non-destructive inspection for phone users.
  const dialog=root.querySelector('.cv-zoom');
  let zoomSide=0;
  function zoomTo(i){
    zoomSide=i;
    const source=pair[i].querySelector('img');
    const img=dialog.querySelector('img');
    img.src=source.src;img.alt=source.alt;img.width=source.width;img.height=source.height;
    dialog.querySelectorAll('[data-cv-zoom-side]').forEach((b,k)=>{
      b.textContent=pair[k].querySelector('.cv14-year-label strong').textContent+'年';
      b.setAttribute('aria-pressed',String(k===i));
    });
  }
  if(dialog){
    const open=root.querySelector('.cv-zoom-open');
    open.addEventListener('click',()=>{zoomTo(0);dialog.showModal();});
    dialog.querySelector('[data-cv-zoom-close]').addEventListener('click',()=>dialog.close());
    dialog.querySelectorAll('[data-cv-zoom-side]').forEach((b,i)=>b.addEventListener('click',()=>zoomTo(i)));
    dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();zoomTo(1-zoomSide);}});
    dialog.addEventListener('close',()=>open.focus());
  }
  // The full catalogue is still available; on a narrow screen avoid forcing
  // all 43 images between editorial stories. The original maker buttons,
  // dynamic counts and card geometry remain the authority.
  const groups=document.getElementById('maker-groups');
  const filter=document.getElementById('maker-filter');
  if(groups&&filter){
    const tree=document.createElement('details');tree.className='cv-catalogue-disclosure';
    const heading=document.createElement('summary');heading.textContent='全車種の画像一覧を表示';
    tree.append(heading);groups.before(tree);tree.append(groups);
    tree.open=matchMedia('(min-width:700px)').matches;
    filter.addEventListener('click',e=>{if(e.target.closest('button[data-maker]'))tree.open=true;});
    tree.addEventListener('toggle',()=>{heading.textContent=tree.open?'車種画像一覧を閉じる':'全車種の画像一覧を表示';});
  }
  tabs.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.cv14Model,0)));
  years.forEach((b,i)=>b.addEventListener('click',()=>choose(active,i)));
})();
