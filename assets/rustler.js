function tidyPreviewAddress() {
  const url = new URL(location.href);
  if (url.searchParams.get('pb') !== '0') return;
  url.searchParams.delete('pb');
  history.replaceState(history.state, '', url.href);
}
window.addEventListener('load', () => {
  tidyPreviewAddress();
  window.addEventListener('popstate', tidyPreviewAddress);
}, { once: true });

(() => {
  function setup(root) {
    if (!root || root.dataset.ready) return;
    root.dataset.ready = 'true';
    const $ = (selector) => root.querySelector(selector);
    const all = (selector) => [...root.querySelectorAll(selector)];
    const nav = $('#rr-nav');
    const menu = $('.rr-menu');
    function openMenu(show) {
      menu.setAttribute('aria-expanded', String(show));
      nav.classList.toggle('open', show);
    }
    menu.onclick = () => openMenu(!nav.classList.contains('open'));
    root.addEventListener('click', (e) => {
      if (!e.target.closest('.rr-menu')) openMenu(false);
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        openMenu(false);
        menu.focus();
      }
    });
    root.addEventListener('focusout', (e) => {
      if (!e.relatedTarget?.closest?.('.rr-top')) openMenu(false);
    });
    // A range covers each printed comparison. Touch, pointer and keyboard
    // all operate the same dividing line and never advance the book.
    for (const figure of all('.wipe')) {
      const input = figure.querySelector('input');
      const [left, right] = figure.querySelectorAll('figcaption span');
      const edges = figure.dataset.edges && JSON.parse(figure.dataset.edges);
      const pointer = figure.querySelector('.edge');
      const reveal = () => {
        const pct = input.valueAsNumber;
        figure.style.setProperty('--split', pct + '%');
        if (edges) {
          const [top,bottom]=edges[pct];
          pointer.style.top=top+'%';
          pointer.style.bottom=bottom+'%';
          pointer.hidden=pct===0||pct===100;
        }
        input.setAttribute(
          'aria-valuetext',
          (left?.textContent ?? 'Tim Blake Nelson') + ' ' + pct + '%, ' + (right?.textContent ?? 'Chris Young') + ' ' + (100 - pct) + '%',
        );
      };
      input.oninput = reveal;
      reveal();
    }
const handlers = new AbortController(),
  signal = handlers.signal;

// An unplayed film is the print on its leaf. Return to it before moving the binding.
function pauseFilms(){
  for(const film of all('.reshoot-film')){
    film.querySelector('video').pause();
  }
}
function quiet(){
  for (const film of all('.reshoot-film.active,.reshoot-film[aria-busy]')) film.resetFilm();
}
for (const film of all('.reshoot-film')) {
  const q=s=>film.querySelector(s),v=q('video'),seek=q('input'),wide=q('.wide');
  const prompt=q('.watch-for');
  const sync=()=>{
    if(prompt)prompt.hidden=!(v.currentTime>=54.84 && v.currentTime<57.35 && film.classList.contains('active'));
    seek.value=v.currentTime;
    seek.style.setProperty('--progress',100*v.currentTime/seek.max+'%');
    const seconds=Math.floor(v.currentTime);
    q('time').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  };
  function ready(){
    film.classList.remove('waiting');film.removeAttribute('aria-busy');
  }
  // The waiting state hides the video. A hidden WebKit element may
  // suppress frame callbacks, including after a pause and a seek.
  v.onplaying=ready;
  const fail=e=>{
    if(e?.name==='AbortError'||!film.classList.contains('active'))return;
    ready();q('.warning').hidden=false;
  };
  const play=async()=>{
    // Return any previous film to its print,
    // even if the reader switched away while it was still loading.
    for(const other of all('.reshoot-film.active,.reshoot-film[aria-busy]')){
      if(other!==film)other.resetFilm();
    }
    q('.warning').hidden=true;
    if(!v.hasAttribute('src')) {
      // Short, inline breakdowns start faster using a progressive Shopify MP4.
      const lowData=navigator.connection?.saveData || ['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType);
      // One printed leaf at phone width. Shopify's 852px copy covers even
      // a 3x screen here and keeps range requests small on long seeks.
      const smallRide = film.closest('#riding-the-light') && v.getBoundingClientRect().width <= 284;
      v.src = (lowData || smallRide) && v.dataset.compact ? v.dataset.compact : v.dataset.filmSrc;
    }
    film.classList.add('active','waiting');
    film.setAttribute('aria-busy','true');
    try{await v.play()}catch(e){
      if(e.name==='NotAllowedError'){
        film.resetFilm();
        q('.start').focus({preventScroll:true});
      }else fail(e);
    }
  };
  film.resetFilm=()=>{
    v.pause();
    if(document.fullscreenElement===film)document.exitFullscreen().catch(()=>{});
    if(v.webkitDisplayingFullscreen)v.webkitExitFullscreen?.();
    q('.warning').hidden=true;
    film.classList.remove('active','playing');
    ready();
    if(v.hasAttribute('src')){v.removeAttribute('src');v.load();}
    sync();
  };
  q('.warning').onclick=()=>{v.src=v.canPlayType('application/vnd.apple.mpegurl') && v.dataset.hls && v.src!==v.dataset.hls ? v.dataset.hls : v.dataset.filmSrc;v.load();play()};
  q('.start').onclick=e=>{
    play().then(()=>{
      if(e.detail===0&&film.classList.contains('active'))q('.toggle').focus({preventScroll:true});
    });
  };
  q('.toggle').onclick=q('.pause').onclick=()=>v.paused?play():v.pause();
  q('.cc').onclick=()=>{
    const cc=v.textTracks[0];if(!cc)return;
    cc.mode=cc.mode==='showing'?'disabled':'showing';
    q('.cc').setAttribute('aria-pressed',cc.mode==='showing');
  };
  wide.hidden=!film.requestFullscreen&&!v.webkitEnterFullscreen;
  wide.onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(film.requestFullscreen)await film.requestFullscreen().catch(()=>v.webkitEnterFullscreen?.());
    else v.webkitEnterFullscreen?.();
  };
  document.addEventListener('fullscreenchange',()=>wide.setAttribute('aria-label',document.fullscreenElement===film?'Exit full screen':'Full screen'),{signal});
  seek.oninput=()=>{v.currentTime=Number(seek.value);sync()};
  v.ontimeupdate=sync;
  v.onloadedmetadata=()=>{if(isFinite(v.duration))seek.max=v.duration;sync()};
  v.onerror=fail;
  v.onplay=v.onpause=()=>{
    film.classList.toggle('playing',!v.paused);
    q('.toggle').setAttribute('aria-label',v.paused?'Play':'Pause');
    q('.pause').setAttribute('aria-label',v.paused?'Resume film':'Pause film');
  };
  v.onended=()=>{
    const refocus=film.contains(document.activeElement);
    film.resetFilm();
    if(refocus)q('.start').focus({preventScroll:true});
  };
}


// Keep the current grain painted across rotations and split-pane resizes.
// Fetch only the final, larger size after the viewport settles.
{
  const medium=matchMedia('(min-width:1100px), (min-width:650px) and (min-resolution:1.5dppx) and (min-height:500px)');
  const large=matchMedia('(min-width:1920px), (min-width:1280px) and (min-resolution:1.5dppx)');
  const grain = root.dataset.wood.split('|');
  const level=()=>large.matches?2:medium.matches?1:0;
  let painted=level(),timer;
  function setWood(i){
    painted=i;
    root.style.setProperty('--rustler-wood','url("'+grain[i]+'")');
  }
  setWood(painted);
  function resizeWood(){
    clearTimeout(timer);
    if(level()<=painted||navigator.connection?.saveData)return;
    timer=setTimeout(async()=>{
      const next=level();
      if(next<=painted)return;
      const photo=new Image();
      photo.fetchPriority='low';
      photo.src=grain[next];
      try{await photo.decode()}catch{return}
      if(!signal.aborted&&next>painted)setWood(next);
    },180);
  }
  for(const query of [medium,large])query.addEventListener('change',resizeWood,{signal});
  signal.addEventListener('abort',()=>clearTimeout(timer),{once:true});
}
// One canonical identifier per leaf survives portrait/landscape and reading mode changes.
const leaves = all('.sheets > section'),
  sheets = $('.sheets'),
  volume = $('.volume'),
  camera = $('.camera');
const back = $('.back'),
  forward = $('.forward'),
  position = $('.position');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const recipeRoute = () => location.hash==='#recipe';
const shopRoute = () => /^#shop\/(engine|gauge|probe|bundle)$/.exec(location.hash)?.[1];
const photoRoute = () => /^#photos(?:\/(?:all|\d+))?$/.test(location.hash);
const query = new URL(location.href).searchParams;
const startAtTable = !query.has('rr_view') && (!location.hash || location.hash==='#film' || location.hash==='#table' || photoRoute() || shopRoute() || recipeRoute());
let atTable=false, zoomingTable=false;
root.classList.toggle('book-ready',!startAtTable);
const platesOnly = root.hasAttribute('data-openings');
// The printer's 1024 × 1410 sheet, before the paper curls into the binding.
// Trim is measured from the gutter. Both faces use the same press projection.
const plateOutlines=new Map();
const halfTone=[87,80,850,464];
const pictureTrims={
 "a-cup-of-coffee": [96, 78, 832, 468], "two-cooks": [111, 66, 802, 423], "workshop-cut": [188, 73, 648, 1152], "the-missing-pages": [100, 67, 824, 464], "charcoal": [104, 64, 816, 459], "finish-your-chew": [100, 65, 824, 464],
 'in-the-saddle':[87,86,850,447],
 'two-takes':[104,542,816,431],
 'in-the-workshop':[199.5,80,625,1111],
 'a-fire-in-the-egg':[87,80,850,1100],
 'two-sunrises':[87,80,850,840]
};
function plateShape([x,y,w,h],verso,film=false){
 const key=[x,y,w,h,verso,film].join('/');
 if(plateOutlines.has(key))return plateOutlines.get(key);
 const x0=x/1024,y0=y/1410,x1=(x+w)/1024,y1=(y+h)/1410;
 const edges=[[],[]],bleed=film?-.0004:.0007;
 function sheetU(d){return d+.030*(1-Math.exp(-d/.074))*(1-d)**2-.006*Math.sin(2*Math.PI*d)}
 for(let i=0;i<=28;i++){
  const u=x0+bleed+(x1-x0-2*bleed)*i/28;let l=0,r=1;
  for(let j=0;j<23;j++){const d=(l+r)*.5;if(sheetU(d)<u)l=d;else r=d}
  const d=(l+r)*.5,hinge=Math.exp(-d/.134),arch=Math.exp(-(((d-.31)/.27)**2))
  const z=.091*hinge-.017*arch+.016*d*d*d,m=.012*hinge-.006*arch
  for(let e=0;e<2;e++){
   const v=((e?y1-bleed:y0+bleed)+.575*z-.55*m)/(1+z-m);
   edges[e].push([verso?1-d:d,v])
  }
 }
 const pts=edges[0].concat(edges[1].reverse());
 const pc=d=>(d*100).toFixed(3)+'%';
 const values=i=>pts.map(q=>q[i]);
 const xMin=film?Math.min(...values(0)):0,yMin=film?Math.min(...values(1)):0;
 const width=film?Math.max(...values(0))-xMin:1,height=film?Math.max(...values(1))-yMin:1;
 const clip='polygon('+pts.map(([u,v])=>pc((u-xMin)/width)+' '+pc((v-yMin)/height)).join(',')+')';
 const outline=film?{x:pc(xMin),y:pc(yMin),w:pc(width),h:pc(height),edge:clip}:clip;
 plateOutlines.set(key,outline);
 return outline;
}
function varnish(host,leaf,kind){
 if(!host||!leaf)return;
 const gloss=document.createElement('div');gloss.setAttribute('aria-hidden','true');gloss.className='print-varnish '+kind;host.append(gloss);
 const verso=leaf.dataset.side==='verso',photo=kind==='halftone';
 let origin=kind==='painting'?11:kind==='endpainting'?9:3;
 if(photo){
  const [x,y,w,h]=pictureTrims[leaf.id]||halfTone;
  gloss.style.clipPath=plateShape([x+1,y+1,w-2,h-2],verso);
  // The workshop print moved to the left leaf. Its tall film, unlike
  // the other windows, inherited the old right-hand rectangle.
  if(leaf.id==='in-the-workshop'||leaf.matches('.dc-cinema,.dc-compare')){
   const film=host.querySelector('.reshoot-film');
   if(leaf.matches('.dc-cinema,.dc-compare')){
    leaf.style.setProperty('--dc-photo',plateShape([x,y,w,h],verso));
    leaf.style.setProperty('--dc-start',((y-23)*100/1410)+'%');
    leaf.style.setProperty('--dc-height',h+(leaf.classList.contains('dc-compare')?48:136));
    leaf.style.setProperty('--dc-bottom',((y+h+6)*100/1410)+'%');
   }
   if(film)for(const [name,v] of Object.entries(plateShape([x,y,w,h],verso,true)))
    film.style.setProperty('--workshop-'+name,v);
  }
  origin=x/10.24+.9;
  gloss.style.setProperty('--rest-x',(verso?100-origin:origin).toFixed(2)+'%');
  gloss.style.setProperty('--reflection-y',((y+h*.464)/14.10).toFixed(2)+'%');
  gloss.style.setProperty('--falloff',(h*.82/14.10).toFixed(2)+'%');
 } else if(kind==='painting'||kind==='endpainting'){
  gloss.style.clipPath=plateShape(kind==='endpainting'?[103,143,818,1091]:[116,104,792,1056],false);
  if(kind==='painting')host.style.setProperty('--picture-edge',gloss.style.clipPath);
 }
 leaf._varnish=phase=>{
  if(phase<=0||reduce.matches){gloss.style.removeProperty('--reflection-x');gloss.style.removeProperty('--veiling');gloss.style.removeProperty('--diameter');return}
  const u=Math.min(1,phase),rise=Math.sin(Math.PI*.5*u);
  const x=origin+Math.min(75,96-origin)*u**1.72;
  gloss.style.setProperty('--reflection-x',(verso?100-x:x).toFixed(2)+'%');
  gloss.style.setProperty('--diameter',((photo?11.5:12.3)+10.5*rise).toFixed(2)+'%');
  gloss.style.setProperty('--veiling',((photo ? .38 : .43)+.21*rise).toFixed(3));
 }
}

// One coating per window, including both sides of a wipe and every video frame.
// It lives inside the scrollable plate on phones and never catches a pointer.
if (platesOnly) {
 varnish($('#picture .title-plate'), $('#picture'), 'frontprint');
 for (const page of leaves) {
  if (page.matches('.kitchen-title[data-side=recto]'))
   varnish(page.querySelector('.leaf-content'),page,page.classList.contains('coda')?'endpainting':'painting');
  else if (page.matches('.film-page,.multi-page,.single-photo')||pictureTrims[page.id])
   varnish(page.querySelector('.plate-window .surface'),page,'halftone');
 }
 varnish(volume,volume,'paired');
}

// Same survey as the overhead shot in Riding the Light. Metres along the long
// edge first. Draw the same furniture on the printed page and its enlargement.
function opticalPlan(detail=false){
 const pin=[.46506277,.81258222],m1=[1.776,.65524167],m2=[.124,.43848148],knife=[1.27752052,.31417232],coffee=[1.137,.534];
 const add=([x,y],[u,v],f=1)=>[x+u*f,y+v*f], sub=(a,b)=>add(a,b,-1);
 const norm=v=>v.map(n=>n/Math.hypot(...v)),perp=([x,y])=>[-y,x],dot=([x,y],[u,v])=>x*u+y*v;
 const dir=(a,b)=>norm(sub(b,a)),normal=(a,b,c)=>norm(sub(dir(b,c),dir(a,b)));
 const n1=normal(pin,m1,m2),n2=normal(m1,m2,knife),across=dir(m1,m2),out=dir(m2,knife);
 const face=[[-.998374,.057002],[.999796,-.020184]],cases=[[1.770,.645],[.159,.428]];
 const glass=add(cases[0],perp(face[0]),.390);
 const surface=(p,n,d)=>add(add(p,perp(n),d),n,d*d/(4*1.27));
 const num=n=>+n.toFixed(2),xy=([x,y])=>[num(52+420*x),num(18+420*y)],pt=p=>xy(p).join(' ');
 const at=(p,d)=>'translate('+pt(p)+') rotate('+num(Math.atan2(d[1],d[0])*180/Math.PI)+')';
 const line=(a,b)=>'M'+pt(a)+' L'+pt(b);
 const ink='#432f21',red='#96351e',copper='#b76a30',cream='#f8edd5',teal='#216269';
 const ticks=(count,call)=>Array.from({length:count},(_,i)=>call(i)).join('');
 const wood=(v,i)=>{
  const a=cases[i],h=face[i],k=i?n2:n1;
  const hinge=add(a,perp(h),.185),end=i?[.516,.682]:add(hinge,perp(h),.37);
  const edge=pt(surface(v,k,-.127))+' Q'+pt(add(v,k,-(.127**2)/5.08))+' '+pt(surface(v,k,.127));
  return `<g transform="${at(a,h)}">
    <path d="M-54 -71H4V83H-54Z" fill="#68462b" opacity=".18" stroke="none"/>
    <path d="M0 -78H-57V78H0V68H-44V-68H0Z" fill="#af7a46"/>
    <path d="M-52 -74H-3M-52 74H-3M-53 -78V78M-48 -70V68" stroke="${cream}" stroke-width="1.2"/>
    <path d="M-44 -68H-2V68H-44Z" fill="#59432f"/>
    <path d="${ticks(13,j=>`M-42 ${j*10-54}l35 -9`)}" stroke="#321f16" stroke-width="1.4"/>
    <path d="M-24 -66V66 M-21 -66V66" stroke="#e8bf7b" stroke-width="1"/>
   </g>
   <path d="${line(hinge,end)}" stroke-width="9"/><path d="${line(hinge,end)}" stroke="#cea367" stroke-width="4.2"/>
   <circle cx="${xy(hinge)[0]}" cy="${xy(hinge)[1]}" r="6.2" fill="#d7a155"/>
   <path d="M${edge}" stroke-width="13"/><path d="M${edge}" stroke="#a3b9b0" stroke-width="8"/><path d="M${edge}" stroke="ivory" stroke-width="3"/>`
 };
 // Trace the parallel section to the second mirror. The two rays bracketing
 // the warm plume reach opposite sides of the focus. Deflections magnified.
 function sample(d,bend){
  const a=surface(m1,n1,-d),b=add(a,across,(coffee[0]-a[0])/across[0]);
  const towards=norm(add(across,perp(across),-bend));
  let y=d;
  for(let i=0;i<4;i++){
   const off=dot(sub(surface(m2,n2,y),b),perp(towards));
   y-=off/dot(perp(n2),perp(towards));
  }
  const c=surface(m2,n2,y);
  const focus=add(knife,perp(out),bend*Math.hypot(...sub(knife,m2)));
  const aim=dir(c,focus);
  const g=add(c,aim,dot(sub(glass,c),face[0])/dot(aim,face[0]));
  return [pin,a,b,c,focus,g];
 }
 const axial=sample(0,0);
 const rays=[[-.116,0],[-.084,0],[-.056,-.033],[-.015,.033],[.028,0],[.071,0],[.116,0]];
 const bundle=rays.map(([d])=>sample(d,0));
 const examples=rays.map(([d,bend])=>sample(d,bend));
 const lamp=`<g transform="${at(pin,dir(pin,m1))}">
   <rect x="-136" y="-32" width="104" height="64" rx="4" fill="#8a6545"/>
   <rect x="-129" y="-25" width="93" height="50" rx="2" fill="#544739"/>
   <path d="${ticks(8,i=>`M${i*8-122} -21v42`)}" stroke="#c0a06a" stroke-width="3"/>
   <path d="M-62 -19H-14V19H-62Z" fill="#bf9257"/><path d="M-50 -13H-5V13H-50Z" fill="#fff0ba"/>
   <path d="M-32 13q27 -12 0 -26M-27 0H-8" fill="none" stroke="${copper}"/>
   <path d="M-4 -36H4V-3H-4ZM-4 36H4V3H-4Z" fill="#705134"/>
   <circle r="4.2" fill="#fff3a5" stroke="${red}" stroke-width="1.8"/>
  </g>`;
 const cup=`<g transform="translate(${pt(coffee)})">
   <ellipse rx="25" ry="24" cx="4" cy="5" fill="#573316" stroke="none" opacity=".18"/>
   <path d="M16 -14Q38 -26 37 -9T18 0" fill="none" stroke-width="10"/>
   <path d="M16 -14Q38 -26 37 -9T18 0" fill="none" stroke="${cream}" stroke-width="5.3"/>
   <circle r="23" fill="${cream}"/><circle r="18.4" fill="#553624"/>
   <path d="M-13 -3q1 -9 11 -11M2 -14l3 1" stroke="#e5c99f" stroke-width="2.5" fill="none"/>
  </g>`;
 const box=`<g transform="${at(glass,perp(face[0]))}">
   <rect x="-45" y="-8" width="90" height="16" fill="#815a35"/>
   <rect x="-37" y="-4.5" width="74" height="9" fill="#fff4ca" stroke-width="1.4"/>
  </g>`;
 const razor=`<g transform="${at(knife,out)}">
  <g class="rr-knife">
   <rect x="-15" y="-43" width="30" height="34" rx="1.8" fill="#aa824e"/>
   <path d="M-5 -24H6V0H-5Z" fill="#97a8a5"/>
   <path d="M-5 -2H6" stroke="#fff5dc"/>
   <circle r="5" cy="-30" fill="#f9d79c"/>
  </g></g>`;
 const marks=[['Mirror 2',140,88],['Pinhole',222,444],['Mirror 1',821,445],['Blade',574,61],['Screen',866,65]];
 const letters=marks.map(([text,x,y],j)=>`<text x="${x}" y="${y}"${detail?` data-mark="${[3,0,1,5,4][j]}"`:''}>${text}</text>`).join('');
 const arrow=(a,b,offset)=>`<path transform="${at(add(a,sub(b,a),offset),dir(a,b))}" d="M-15 -9L11 0L-15 9L-10 0Z" fill="${red}" stroke="${cream}" stroke-width="1.4"/>`;
 const leg=(i)=>{
  const lo=bundle[0],hi=bundle[bundle.length-1];
  return `<g${detail?` data-leg="${i}"`:''}>
   <path fill="${copper}" opacity=".092" stroke="none" d="${line(lo[i],lo[i+1])} L${pt(hi[i+1])} L${pt(hi[i])}Z"/>
   <path d="${bundle.filter((_,j)=>!detail||i===0||!rays[j][1]).map(r=>line(r[i],r[i+1])).join('')}" stroke="${copper}" fill="none" stroke-width="1.6" stroke-opacity="${detail ? .64 : .84}"/>
   <path d="${line(axial[i],axial[i+1])}" stroke="${red}" stroke-width="${detail?2.6:3.5}" style="opacity:var(--guide-opacity,1)"/>
   ${i===4?'':arrow(axial[i],axial[i+1],[.45,.52,.42,.59][i])}
  </g>`
 };
 let bent='';
 if(detail){
  for(let i of [2,3]){
   const r=examples[i],cls=i===2?'caught':'clear';
   bent+='<path class="rr-undeviated" d="'+line(r[2],bundle[i][3])+'" stroke="#604c32" stroke-dasharray="6 7" stroke-width="2"/>';
   bent+=`<g class="rr-${cls}" fill="none" stroke="${i===2?teal:'#b44420'}" stroke-width="4.25">
    <path data-bent="${i}" pathLength="1140" stroke-dasharray="1140" d="M${r.slice(1,5).map(pt).join(' L')}"/>
    <path class="rr-past" d="${line(r[4],r[5])}"/>
   </g>`;
  }
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 484" aria-hidden="true" class="rr-plan" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
  <path d="M50 16H950V468H50Z" stroke-width="2" stroke="#6b5234"/>
  <path d="M56 22H944V462H56Z" stroke-width="1" stroke="#836844"/>
  <path d="M63 132H936M63 344H936" stroke-width="1.5" opacity=".107" stroke="#8d7046"/>
  ${wood(m1,0)}${wood(m2,1)}${box}${lamp}${cup}
  ${detail?`<g class="rr-plume" transform="translate(${pt(coffee)})" stroke-width="3.1" stroke="#6f5644">
   <path d="M-10 -6c-29 -26 27 -26 0 -52"/><path d="M2 -12c31 -16 -13 -30 12 -60"/><path d="M17 -5c27 -19 -4 -28 9 -37"/>
  </g>`:''}
  ${ticks(5,leg)}${bent}${razor}
  <g text-anchor="middle" stroke="none" style="font:italic 550 ${detail?38:40}px Rustler, Georgia, serif" fill="${ink}">${letters}</g>
 </svg>`;
}

// The miniature is printed into the leaf. The phone edition uses live type and
// the same SVG. Nothing animates, requests video or paints a canvas off page.
function fitOptics(leaf){
 if(!leaf)return;
 const launch=document.createElement('button');
 launch.type='button';
 launch.className='rr-follow';
 launch.setAttribute('aria-label','Follow the light through the schlieren apparatus');
 launch.setAttribute('aria-haspopup','dialog');
 leaf.querySelector('.leaf-content').append(launch);
 const mobile=launch.cloneNode();
 mobile.classList.add('on-paper');
 mobile.innerHTML=opticalPlan()+'<span aria-hidden="true">Follow the light</span>';
 leaf.querySelector('.transcript').append(mobile);
 let demo;
 launch.onclick=mobile.onclick=()=>{
  if(!demo)demo=makeExperiment();
  pauseFilms();
  demo();
 };

 function makeExperiment(){
  const elm=document.createElement('dialog');
  elm.className='rr-optics';
  elm.setAttribute('aria-label','How to see hot air. An animated overhead view of the schlieren apparatus.');
  const arrow='<svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true"><path d="M1 9H20M13 2L20 9L13 16" fill="none" stroke="currentColor" stroke-width="1.65"/></svg>';
  const playIcon='<svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true"><path d="M1 1L15 9L1 17Z" fill="currentColor"/></svg>';
  const pauseIcon='<svg width="14" height="18" viewBox="0 0 14 18" aria-hidden="true"><path d="M3 1V17M11 1V17" stroke="currentColor" stroke-width="3.5"/></svg>';
  elm.innerHTML=`<div class="rr-sheet">
   <h2>How to see hot air</h2>
   <button class="rr-opt-close" type="button" aria-label="Back to the book" autofocus><svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3L21 21M3 21L21 3" fill="none" stroke="currentColor" stroke-width="1.75"/></svg></button>
   <div class="rr-tabletop">${opticalPlan(true)}</div>
   <div class="rr-demonstration">
    <figure class="rr-at-edge">
     <svg viewBox="0 0 180 180" aria-hidden="true">
      <circle r="88" cx="90" cy="90" fill="#594a38"/>
      <g class="rr-focus">
       <path d="M2 73L90 90L2 107M178 73L90 90L178 107" fill="#ffd98a" opacity=".4"/>
       <path d="M2 73L90 90L178 107M2 107L90 90L178 73M1 90H179" fill="none" stroke="#ffecbc" stroke-width="2"/>
       <path d="M7 60L90 71" stroke="#8be8e5" stroke-width="4"/>
       <path class="rr-hide-ray" d="M90 71L176 82" stroke="#8be8e5" stroke-width="4"/>
       <path d="M7 120L90 109L176 98" stroke="#ffa678" stroke-width="4" fill="none"/>
       <circle cx="90" cy="90" r="10" fill="#ffe9a8" opacity=".32"/>
       <circle cx="90" cy="90" r="6" fill="#fffce4"/>
      </g>
      <g class="rr-edge">
       <path d="M82 2H98V67L90 90L82 67Z" fill="#a5b0ae" stroke="#252018" stroke-width="1.5"/>
       <path d="M84 4V65L90 88L90 4Z" fill="#f6f2de"/>
       <path d="M83 66H97" stroke="#5d544c"/>
      </g>
     </svg>
     <figcaption>At the blade</figcaption>
    </figure>
    <div class="rr-opt-explain">
      <div class="rr-opt-step" aria-live="polite" aria-atomic="true"><h3></h3><p></p></div>
      <div class="rr-opt-nav">
       <button type="button" class="rr-opt-back" aria-label="Previous step">${arrow}</button>
       <button type="button" class="rr-opt-play"></button>
       <button type="button" class="rr-opt-next" aria-label="Next step">${arrow}</button>
      </div>
    </div>
    <figure class="rr-at-glass">
     <canvas width="220" height="220" aria-hidden="true"></canvas>
     <figcaption>On the screen</figcaption>
    </figure>
   </div>
   <div class="rr-opt-control">
    <button class="rr-out" type="button">Blade out</button>
    <input type="range" min="0" max="50" value="0" step="1" aria-label="How much of the bright spot the blade covers">
    <button class="rr-in" type="button">Halfway in</button>
   </div>
  </div>`;
  root.append(elm);
  const q=s=>elm.querySelector(s);
  const plan=q('.rr-plan'),slider=q('input'),play=q('.rr-opt-play'),previous=q('.rr-opt-back'),next=q('.rr-opt-next');
  const stageText=q('.rr-opt-step'),mark=Array.from(plan.querySelectorAll('[data-mark]'));
  const spot=q('.rr-focus'),tip=q('.rr-edge'),knife=q('.rr-knife'),plume=q('.rr-plume');
  const caught=q('.rr-caught'),clear=q('.rr-clear'),hideRay=q('.rr-hide-ray');
  const display=q('canvas'),ctx=display.getContext('2d',{alpha:false});
  const svg=tag=>document.createElementNS('http://www.w3.org/2000/svg',tag);
  const uid='rl-'+Math.random().toString(36).slice(2,10);
  // Clip parallel to each leg. Only the wave of illumination moves. The
  // focus, opening pinhole and aperture stay where the apparatus puts them.
  const clips=Array.from(plan.querySelectorAll('[data-leg]'),(group,i)=>{
   const cp=svg('clipPath'),rect=svg('rect');
   cp.id=uid+'-'+i;
   rect.setAttribute('y','0');rect.setAttribute('height','484');
   cp.append(rect);plan.append(cp);
   group.setAttribute('clip-path','url(#'+cp.id+')');
   return {rect,group};
  });
  const steps=[
   [0, 'The pinhole', 'Start at the pinhole in front of my lamp. Light fans out from that single bright point to fill the first mirror.'],
   [4.8, 'The first mirror', 'I’ve put the pinhole at the focus of a parabolic mirror. See how the rays come back parallel?'],
   [9.4, 'Over the coffee', 'Two rays pass through the steam. They bend where warm air meets cool. I’ve exaggerated the bend so you can see it.'],
   [14.9, 'The second mirror', 'At the last corner of the Z the mirror brings the rays to a point. Our two rays arrive a little high and a little low.'],
   [20.8, 'With the blade out', 'There’s my cup, upside down on the screen. All the light gets through. Can you see any hot air?'],
   [25.4, 'Halfway in', 'The blade stops the higher ray, leaving a dark streak. The lower ray slips past and makes a bright one. Slide the blade out.']
  ];
  const end=31.5,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
  let bubble=0,run=false,time=0,clock=0,tick=0,last=0,raf=0,step=-1,manual=null;
  function setText(i,which){
   magnify(i);
   previous.disabled=i===0;
   next.disabled=i===steps.length-1;
   const [title,words]=which||steps[i].slice(1);
   stageText.firstElementChild.textContent=['I','II','III','IV','V','VI'][i]+' . '+title;
   stageText.lastElementChild.textContent=words;
   for(const t of mark)t.setAttribute('fill',+t.dataset.mark===i?'#9c2916':'#432f21');
  }
  // The two loupes follow the reader. First they show the pinhole and the
  // first reflection, then the exaggerated deflection, finally the cutoff.
  const point=q('.rr-at-edge'),glass=q('.rr-at-glass');
  const lens=(host,view)=>{
   const item=svg('svg');
   item.setAttribute('viewBox','0 0 180 180');
   item.setAttribute('aria-hidden','true');
   item.innerHTML='<circle r="90" cx="90" cy="90" fill="#4d3e2f"/><g fill="none" stroke-linejoin="round">'+view+'</g>';
   host.prepend(item);
   return item;
  };
  const hole=lens(point,`<path d="M0 38L90 90L0 142" fill="#e998475e"/>
   <path d="M5 48L90 90L174 124 M0 90H180 M5 132L90 90L174 56" stroke="#ffce82" stroke-width="2.5"/>
   <path d="M84 0H95V86H84ZM84 180H95V94H84Z" fill="#c29c67" stroke="#2c2119" stroke-width="2"/>
   <path d="M85 0V86 M85 94V180" stroke="ivory" stroke-width="2"/>
   <circle cx="90" cy="90" r="6" fill="#fff3c9"/>`);
  const reflector=lens(glass,`<path d="M120 0Q171 90 120 180L156 180L160 0" fill="#241d17"/>
   <path d="M118 0Q169 90 118 180" stroke="#a3b9b0" stroke-width="14"/>
   <path d="M110 0Q162 90 110 180" stroke="#fff2d4" stroke-width="4"/>
   <path class="rr-incident" d="M14 126L126 35M14 126L136 79M14 126L130 134" stroke="#ffcc7e" stroke-width="2.8"/>
   <g class="rr-return" stroke="#fff8dc" stroke-width="3">
    <path d="M126 35L0 18 M136 79L0 61 M130 134L0 117"/>
    <path d="M71 19L60 26L69 35 M90 65L79 71.5L88 81 M93 120L82 128L91 137"/>
   </g>`);
  const reference=`<path d="M0 68H180M0 112H180" stroke="#ead9b0" stroke-dasharray="4 5" opacity=".85" stroke-width="2.25"/>`;
  const still=lens(point,`<path d="M0 68H180" stroke="#8be8e5" stroke-width="4"/>
   <path d="M0 112H180" stroke="#ffa678" stroke-width="4"/>
   <path d="M90 60L78 68L90 76 M90 104L78 112L90 120" stroke="#fff0cc" stroke-width="3"/>`);
  const warm=lens(glass,`<path d="M100 -10Q50 38 90 87T73 190" stroke="#efa058" stroke-width="32" opacity=".25"/>
   <path d="M100 -10Q50 38 90 87T73 190" stroke="#ffdcad" stroke-width="13" opacity=".18"/>
   ${reference}
   <path class="rr-deflect-a" d="M180 68H100Q82 68 0 68" stroke="#8be8e5" stroke-width="4"/>
   <path class="rr-deflect-b" d="M180 112H100Q82 112 0 112" stroke="#ffa678" stroke-width="4"/>`);
  function magnify(i){
   const early=i<2,over=i===2,final=i>=3;
   for(const [el,show] of [[hole,early],[reflector,early],[still,over],[warm,over],[spot.ownerSVGElement,final],[display,final]])
    el.style.display=show?'block':'none';
   point.querySelector('figcaption').textContent=early?'The pinhole':over?'In still air':'At the blade';
   glass.querySelector('figcaption').textContent=early?'At the mirror':over?'Over the coffee':'On the screen';
  }
  const fan=q('.rr-incident'),backbeam=q('.rr-return'),blue=q('.rr-deflect-a'),orange=q('.rr-deflect-b');
  const straight=plan.querySelectorAll('.rr-undeviated');

  // Interpret the density gradient across small, rising filaments as the
  // displacement of the pinhole image. At full transmission the field is flat.
  // This is an animated schematic. A real Z instrument inverts the image.
  const w=display.width,image=ctx.createImageData(w,w),tones=new Uint8Array(w*w);
  for(let y=0;y<w;y++)for(let x=0;x<w;x++)tones[y*w+x]=Math.max(0,24-((x-105)**2+(y-105)**2)/515)+Math.random()*5;
  function glassView(heat,amount,lit){
   const pix=image.data;
   for(let y=0;y<w;y++){
    const d=(y-82)/130,fade=clamp((1-d)*2.7)*clamp(d*27);
    const t=7*d-heat*2.25,eddy=11*d-heat*3.05;
    const sway=15*Math.sin(t)*d+8*Math.sin(eddy)*d;
    const center=104+sway;
    const bands=[center-28+Math.sin(t*1.3)*6+9*d,center-11+6*Math.cos(eddy),center+11+10*Math.sin(t*.78),center+29+9*Math.cos(eddy*.79)-11*d];
    const spreads=[6+3*Math.cos(eddy),10+5*Math.sin(t),4+3*Math.sin(eddy),7+4*Math.cos(t)];
    for(let x=0;x<w;x++){
     let shift=0;
     if(d>0 && amount && lit && Math.abs(x-center)<72){
      for(let i=0;i<4;i++){
       const u=(x-bands[i])/spreads[i];
       if(Math.abs(u)<3.5)shift+=u*Math.exp(-u*u*.5);
      }
     }
     const transmission=1-amount*.5+Math.max(-.48,Math.min(.48,shift*fade*.7))*amount;
     const v=30+lit*(187*transmission+tones[y*w+x]);
     const n=(y*w+x)*4;
     pix[n]=v*1.015;pix[n+1]=v;pix[n+2]=v*.935;pix[n+3]=255;
    }
   }
   ctx.putImageData(image,0,0);
   ctx.fillStyle='#1e1c19';
   ctx.beginPath();ctx.moveTo(70,82);ctx.bezierCurveTo(70,52,66,22,81,21);
   ctx.lineTo(130,21);ctx.bezierCurveTo(145,22,140,52,140,82);ctx.closePath();ctx.fill();
   ctx.lineWidth=9;ctx.strokeStyle='#1e1c19';ctx.beginPath();
   ctx.moveTo(71,37);ctx.bezierCurveTo(36,31,37,73,71,69);ctx.stroke();
  }
  let lastGlass=-1,lastDraw=-1,previousFrame='',manualText='';
  function paint(force=false){
   const i=steps.reduce((ix,v,n)=>time>=v[0]?n:ix,0);
   const through=(t,d)=>ease(clamp((time-t)/d));
   const amount=manual??through(25.45,1.65);
   const light=through(19.2,1.2);
   if(i!==step||manualText!==(manual===null?'':manual===0?'out':'in')){
    step=i;manualText=manual===null?'':manual===0?'out':'in';
    setText(i,manualText==='out'?['Blade out','The coffee’s just as hot. All the light gets through, so the screen clears. Slide the blade back in.']:
     manualText==='in'?['At the edge','The blade catches more light from one side of each wisp than the other. Try drawing it back out.']:null);
   }
   const frame=time+'/'+amount;
   if(frame!==previousFrame){
    previousFrame=frame;
    const fractions=[through(.12,2.8),through(4.8,2.5),through(9.4,2.75),through(14.9,3.2),light];
    const X=[246,802,529.54,103,588.56,794];
    clips.forEach(({rect,group},j)=>{
     const a=X[j],b=X[j+1],v=a+(b-a)*fractions[j];
     rect.setAttribute('x',Math.min(a,v)-.6);
     rect.setAttribute('width',Math.abs(v-a)+1.2);
     group.style.opacity=fractions[j]>0?1:0;
    });
    const d=through(9.85,1.35);
    fan.style.opacity=through(1.65,1.25);
    backbeam.style.opacity=through(4.8,.95);
    blue.setAttribute('d','M180 68H100Q82 68 0 '+(68-35*d));
    orange.setAttribute('d','M180 112H100Q82 112 0 '+(112+35*d));
    for(const l of straight)l.style.opacity=through(9.5,1)*(1-through(14.5,.4))*.85;
    plan.style.setProperty('--guide-opacity',1-.67*through(9.35,.55));
    for(const g of [caught,clear]){
     const p=g.firstElementChild;
     p.style.strokeDashoffset=String(1140-(260+413*fractions[2]+467*fractions[3]));
     g.style.opacity=through(9.4,.45);
    }
    const past=1-clamp((amount-.56)*10);
    caught.lastElementChild.style.opacity=light*past;
    clear.lastElementChild.style.opacity=light;
    hideRay.style.opacity=past;
    spot.style.opacity=through(16.85,1.25);
    tip.setAttribute('transform','translate(0 '+(-43*(1-amount))+')');
    knife.setAttribute('transform','translate(0 '+(-36.4*(1-amount))+')');
    slider.value=Math.round(amount*50);
    slider.setAttribute('aria-valuetext',amount===0?'Blade out':slider.value+' percent covered');
   }
   if(force||clock-lastDraw>=1/25||(i>=3&&lastGlass!==light)){
    lastDraw=clock;
    Array.from(plume.children).forEach((p,j)=>{
     const t=clock*2+j*1.9;
     p.setAttribute('transform','translate('+3*Math.cos(t)+' '+3.5*Math.sin(t)+')');
     p.style.opacity=.51+Math.sin(t)*.21;
    });
    if(i>=3&&(force||amount||lastGlass!==light))glassView(clock,amount,light);
    lastGlass=i>=3?light:-1;
   }
  }
  function setPlay(){
   const done=time>=end;
   const label=done?'Replay':run?'Pause':'Play';
   play.innerHTML=(run&&!done?pauseIcon:playIcon)+'<span>'+label+'</span>';
   play.setAttribute('aria-label',label+' the light path');
  }
  function animate(now){
   raf=0;
   if(!elm.open||(!run&&!bubble)||document.hidden)return;
   const dt=last?Math.min(.1,(now-last)/1000):0;
   last=now;
   clock+=dt;
   if(!run){bubble=Math.max(0,bubble-dt);paint();if(bubble)raf=requestAnimationFrame(animate);return}
   const wasRunning=time<end;
   time=Math.min(end,time+dt);
   paint();
   if(wasRunning&&time===end){
    run=false;setPlay();
   }
   if(run)raf=requestAnimationFrame(animate);
  }
  function schedule(playing){
   cancelAnimationFrame(raf);
   last=0;raf=0;run=playing;
   bubble=!run&&manual!==null&&!reduce.matches?3:0;
   paint(true);setPlay();
   if((run||bubble)&&elm.open&&!document.hidden)raf=requestAnimationFrame(animate);
  }
  function begin(){
   time=0;clock=0;lastDraw=-1;manual=null;
   if(reduce.matches)time=steps[1][0]-.01;
   schedule(!reduce.matches);
  }
  play.onclick=()=>{
   if(time>=end){time=clock=0;manual=null;lastDraw=-1}
   schedule(!run);
  };
  const stepTo=i=>{
   if(i<0||i>=steps.length)return;
   time=(steps[i+1]?.[0]??end)-.01;
   if(i===steps.length-1)time=end;
   manual=null;schedule(false);
  };
  previous.onclick=()=>stepTo(step-1);
  next.onclick=()=>stepTo(step+1);
  function adjust(v){
   if(manual===null){time=end;clock=Math.max(clock,25.4)}
   manual=v/50;
   schedule(false);
  }
  slider.oninput=()=>adjust(+slider.value);
  q('.rr-in').onclick=()=>adjust(50);
  q('.rr-out').onclick=()=>adjust(0);
  q('.rr-opt-close').onclick=()=>elm.close();
  elm.onkeydown=e=>{
   e.stopPropagation();
   if(e.target===slider||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();stepTo(step+(e.key==='ArrowRight'?1:-1));
   }
  };
  elm.onwheel=e=>e.stopPropagation();
  elm.onclick=e=>{
   const r=elm.getBoundingClientRect();
   if(e.target===elm&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))elm.close();
   e.stopPropagation();
  };
  elm.onclose=()=>{cancelAnimationFrame(raf);run=false;};
  document.addEventListener('visibilitychange',()=>{if(elm.open)schedule(run)},{signal});
  window.addEventListener('hashchange',()=>{if(elm.open)elm.close()},{signal});
  signal.addEventListener('abort',()=>{cancelAnimationFrame(raf);elm.close();elm.remove()},{once:true});
  return ()=>{elm.showModal();elm.scrollTop=0;begin()};
 }
}
if(platesOnly)fitOptics($('#a-cup-of-coffee'));
// Each alternate view plays in the same element. Closing the comparison
// restores the plate, its captions and its original play button.
const compare=$('#charcoal .other-sun');
if(compare){
 const film=compare.closest('.reshoot-film'),movie=film.querySelector('video'),cc=movie.querySelector('track');
 const panel=document.createElement('dialog');
 panel.className='suns-view';
 panel.setAttribute('aria-label','The two match cuts');
 const line=document.createElement('div');
 line.innerHTML='<span><i>Barbecue Rustler</i> above <i>Lawrence of Arabia</i></span><button type="button" autofocus>Back to the book</button>';
 panel.append(line);root.append(panel);
 const backToPlate=line.querySelector('button'),previous=movie.getAttribute('aria-label'),tracks=cc.getAttribute('src');
 const ended=movie.onended,fail=movie.onerror;
 function dismiss(){
   if(movie.parentElement!==panel)return;
   movie.pause();
   movie.controls=false;
   movie.onended=ended;movie.onerror=fail;
   cc.src=tracks;
   movie.setAttribute('aria-label',previous);
   film.prepend(movie);
   film.resetFilm();
   movie.textTracks[0].mode=film.querySelector('.cc').getAttribute('aria-pressed')==='true'?'showing':'disabled';
   if(panel.open)panel.close();
   compare.focus({preventScroll:true});
 }
 compare.addEventListener('click',ev=>{
   ev.preventDefault();ev.stopPropagation();
   quiet();
   line.querySelector('span').innerHTML='<i>Barbecue Rustler</i> above <i>Lawrence of Arabia</i>';
   movie.onended=null;movie.onerror=()=>{line.querySelector('span').textContent='The comparison could not load. Close and try again.'};
   movie.controls=true;
   cc.src=compare.dataset.cc;
   movie.src=(navigator.connection?.saveData || /^(slow-)?2g$/.test(navigator.connection?.effectiveType)) && compare.dataset.otherCompact ? compare.dataset.otherCompact : compare.dataset.other;
   movie.setAttribute('aria-label',compare.dataset.label);
   movie.textTracks[0].mode=film.querySelector('.cc').getAttribute('aria-pressed')==='true'?'showing':'disabled';
   panel.prepend(movie);panel.showModal();movie.play().catch(()=>{});
 },{signal});
 panel.addEventListener('close',dismiss,{signal});
 panel.addEventListener('click',e=>{if(e.target===panel)dismiss()},{signal});
 panel.addEventListener('keydown',e=>e.stopPropagation(),{signal});
 backToPlate.onclick=dismiss;
 window.addEventListener('hashchange',dismiss,{signal});
}
const unfold=$('.unfold-pages');
if(unfold)unfold.onclick=e=>{e.preventDefault();e.stopPropagation();$('#egg-tab').click()};



const availablePanels = platesOnly ? ['gallery'] : ['gallery', 'screenplay'];
const last = leaves.length - 1;
let single = false,
  article = !platesOnly && new URL(location.href).searchParams.get('rr_view') === 'article',
  current = 0;
const grid = $('#gallery'),
  script = $('#screenplay'),
  galleryToggle = $('.gallery-toggle');
let panel = '',
  shot = '',
  savedGrid = null,
  returnToArticle = false;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
let recordPanel = false,
  restoring = false;
function noteDeparture() {
  if (restoring) return;
  try {
    history.replaceState(
      { ...history.state, rrScroll: window.scrollY, rrArticle: article || returnToArticle },
      '',
      location.href,
    );
  } catch {}
  recordPanel = true;
}
// Keep bookmarks from earlier review copies usable after repagination.
const previousIds = {
  excuse:'coffee',promise:'coffee',script:'stall',slide:'dolly',housing:'glassbox',aiming:'beam',
  smoketest:'surface',overnight:'oven',nonexistent:'pages',tape:'cutaway',wedge:'workshop',
  studio:'blue',burning:'stage',watch:'smoke',time:'smoke',ink:'smoke',kitchen:'recipe',trials:'recipe',
  halfway:'smoke',figuring:'smoke',hour:'smoke',railroad:'freight',outside:'climbers',playback:'carry',
  production:'inspiration',cliff:'inspiration',inside:'blue',cap:'dilemma',striking:'blowing',
  counter:'thud','at-table':'opinion',judges:'opinion',afternoon:'gaffers','off-camera':'pork',another:'pork',
  reality:'sunbeam',monitor:'sunbeam',pull:'pork',company:'verdict'
};
const fromHash = () => {
  const name=location.hash.slice(1);
  if (name==='back-cover') return last;
  // A re-used name belongs to this edition before any of its old aliases.
  const live = leaves.findIndex(l => l.id === name);
  if (live >= 0) return live;
  if (platesOnly) {
    // Keep bookmarks from the longer Diablo Canyon proof working.
    const aliases = {"a-considerable-apparatus": "a-cup-of-coffee", "a-saturday-afternoon": "meet-mr-stall", "the-optical-bench": "a-cup-of-coffee", "riding-the-light": "a-cup-of-coffee", "in-the-reflection": "a-cup-of-coffee", "under-wraps": "two-cooks", "a-few-more-pages": "cracking-the-egg", "an-hour-of-smoke": "cracking-the-egg", "under-the-hamburgers": "workshop-cut", "in-the-workshop": "workshop-cut", "the-last-take": "workshop-cut", "the-underside": "fitting-the-egg", "a-fire-in-the-egg": "fitting-the-egg", "a-poor-use-of-daylight": "big-green-egg-of-arabia", "how-long-to-hold-it": "big-green-egg-of-arabia", "a-match-in-the-desert": "big-green-egg-of-arabia", "two-sunrises": "charcoal", "a-lone-harmonica": "charcoal", "kitchen-plate": "a-jury-of-my-own-choosing", "three-men": "a-jury-of-my-own-choosing", "between-takes": "finish-your-chew", "the-verdict": "finish-your-chew", "ill-call-it": "a-jury-of-my-own-choosing", "the-gallows": "first-time", "a-saturday-off": "saturday", "the-countdown": "first-time", "over-black": "first-time", "in-the-street": "first-time", "in-good-company": "cast-and-crew", "behind-the-camera": "cast-and-crew", "in-the-garden": "cast-and-crew", "the-afternoon-sun": "cast-and-crew", "three-chairs": "cast-and-crew", "one-more-day": "a-detour", "diablo-canyon": "cowboy", "diablo-canyon-plate": "in-the-saddle", "two-dollies": "finish-your-chew", "the-reception": "finish-your-chew", "freight": "the-walk", "the-walk-to-the-kitchen": "a-jury-of-my-own-choosing", "alone": "the-walk", "exteriors": "cowboy", "my-direction": "the-walk"};
    if (Object.hasOwn(aliases,name)) return Math.max(0,leaves.findIndex(l=>l.id===aliases[name]));
  }
  const id = Object.hasOwn(previousIds,name) ? previousIds[name] : name;
  const old = /^leaf-(\d+)$/.exec(id);
  if (old) return Math.min(last, +old[1] + 1);
  return Math.max(
    0,
    leaves.findIndex((l) => l.id === id),
  );
};
// Paired chapter prints reflow as one illustrated leaf on a narrow screen.
const openings = leaves.flatMap((page, i) =>
  i % 2 === 0 && page.matches('.panorama') ? [i] : [],
);
const joined = (n) => single && !article && openings.includes(n);
const normalize = (n) => (joined(n - 1) ? n - 1 : n);
const base = (n) => (n < 2 ? 0 : single ? n : n - (n % 2));
const spreadAt = (n) => (single && n >= 2 ? [n] : [base(n), base(n) + 1]);
function place(n) {
  if(root.classList.contains('insert-open') || history.state?.rrInsert)return;
  if(photoRoute() || recipeRoute() || (atTable && shopRoute()))return;
  const url = new URL(location.href);
  url.hash = rear && !panel ? 'back-cover' : n < 2 ? (intro && !panel ? 'cover' : 'rustler') : leaves[n].id;
  if (atTable && !panel) url.hash='';
  if (shot && panel === 'screenplay') url.searchParams.set('shot', shot);
  else url.searchParams.delete('shot');
  if (panel) url.searchParams.set('rr_view', panel);
  else if (article) url.searchParams.set('rr_view', 'article');
  else url.searchParams.delete('rr_view');
  try {
    const prior = history.state?.rrBookDepth || 0;
    const entering = recordPanel && !restoring;
    const hasTable = prior > 0 || history.state?.rrTable;
    const depth = !atTable && hasTable ? prior + Number(entering) : 0;
    const state = { rrPage:n, rrArticle:panel ? returnToArticle : article, rrBookDepth:depth, rrTable:atTable };
    if (recordPanel && !restoring) history.pushState(state, '', url);
    else history.replaceState(state, '', url);
    recordPanel = false;
  } catch {}
}
function pageLabel(n) {
  const list = spreadAt(n),
    first = list[0];
  const label =
    first === 0 ? (platesOnly ? 'Chapter I' : 'Turn the page') : platesOnly ? (leaves[n].dataset.numeral ? 'Chapter ' + leaves[n].dataset.numeral : leaves[n].dataset.section) :
      single && !joined(n) ? 'Page ' + n : 'Pages ' + first + '–' + (first + 1);
  position.parentElement.classList.remove('at-end');
  if (list.includes(last) && rearCase) {
    position.textContent = 'Close book';
    position.setAttribute('aria-label','Close the book');
    $('.spoken').textContent = 'Final page. Close the book.';
    back.disabled=forward.disabled=false;
    back.setAttribute('aria-label','Previous page');
    forward.setAttribute('aria-label','Close the book');
    return;
  }
  position.textContent = label;
  position.setAttribute('aria-label', label + (first ? '. Go to contents' : '. Turn the page'));
  $('.spoken').textContent = leaves[n].dataset.section + ', ' + label;
  back.disabled = false;
  back.setAttribute('aria-label', first === 0 ? 'Close the book' : 'Previous page');
  forward.setAttribute('aria-label','Next page');
  forward.disabled = list.includes(last);
}
// Warm one illustrated spread ahead, never an entire album or video.
let nextArt,trimArt;
const warmed = new Map();
function still(src,priority) {
  if (warmed.has(src)) return warmed.get(src);
  const image = new Image();
  if(priority) image.fetchPriority=priority;
  image.src = src;
  warmed.set(src,image);
  return image;
}
// A phone uses live type. The printed page under the type is neither
// visible nor required to finish a turn. The facing plate retains its origin.
function wantedArt(image){
  if(!root.classList.contains('handset'))return true;
  return !image.matches('.title-plate img,.dc-prose .printed-leaf,.canyon-leaf:not(.kitchen-copy)[data-side="verso"] .printed-leaf,.kitchen-copy.text-page .printed-leaf');
}
function loadPlate(image) {
  const leaf=image.closest('.canyon-leaf');
  const phone=root.classList.contains('handset');
  if(image.closest('.title-plate') && image.dataset.small){
    const url=innerWidth<=1320 && window.devicePixelRatio<=1 && !image.dataset.full ? image.dataset.small : image.dataset.art;
    if(image.getAttribute('src')!==url) image.src=url;
    return;
  }
  if(phone && image.dataset.small){
    image.removeAttribute('srcset');
    if(image.getAttribute('src')!==image.dataset.small)image.src=image.dataset.small;
    image.classList.add('plate-only');
    return;
  }
  image.classList.remove('plate-only');
  if(image.dataset.master){
    const sizes=single?'min(96.5vw, calc(77.61dvh - 78px))':'min(45vw, calc(72.2dvh - 92px))';
    const set=image.dataset.art+' 1248w, '+image.dataset.master+' 2048w';
    if(image.sizes!==sizes)image.sizes=sizes;
    if(image.srcset!==set)image.srcset=set;
  }
  if(image.dataset.art && image.getAttribute('src')!==image.dataset.art)image.src=image.dataset.art;
}
function prepareArt(list) {
  if(!root.classList.contains('book-ready'))return;
  for(const i of list){
    const leaf=leaves[i];
    const images=[...leaf.querySelectorAll('img')];
    if(i===list[0]&&i>=2&&current>=2)images.push(...all('#mapbtn img,.snapshot'));
    for(const image of images){
      if(!wantedArt(image))continue;
      if(image.dataset.art)loadPlate(image);
      image.loading='eager';
    }
    for(const movie of leaf.querySelectorAll('video[poster]'))still(movie.poster);
  }
}
// A printed leaf may time out or fail, including after a change of orientation.
// The prose is already in the document. Keep the reader on this page.
for(const leaf of leaves.filter(el=>el.matches('.canyon-leaf,.kitchen-title'))){
  const sheet=leaf.querySelector('.printed-leaf');
  const half=leaf.querySelector('.wipe img');
  const retry=document.createElement('button');
  retry.type='button';retry.className='art-retry';retry.textContent='Reload illustration';
  retry.hidden=true;
  leaf.querySelector('.leaf-content').append(retry);
  function refresh(){
    const failed=sheet.dataset.failed==='1' && wantedArt(sheet);
    const other=half?.dataset.failed==='1';
    leaf.classList.toggle('without-print',failed);
    leaf.classList.toggle('without-wipe',!!other);
    retry.hidden=!failed&&!other;
    if(leaf.classList.contains('show'))requestAnimationFrame(()=>fitPage(leaf));
  }
  for(const img of [sheet,half].filter(Boolean)){
    img.addEventListener('error',()=>{img.dataset.failed='1';refresh()},{signal});
    img.addEventListener('load',()=>{img.dataset.failed='';refresh()},{signal});
  }
  retry.onclick=()=>{
    for(const img of [sheet,half].filter(im=>im?.dataset.failed==='1')){
      const src=img.getAttribute('src');
      img.removeAttribute('srcset');img.removeAttribute('src');
      if(img===sheet&&(!img.dataset.photo||img.dataset.photo==='saddle'))loadPlate(img);
      else if(src)img.src=src;
    }
  };
  let deadline;
  sheet.showCopy=()=>{
    if(!sheet.naturalWidth && sheet.hasAttribute('src'))sheet.dataset.failed='1';
    refresh();
  };
  sheet.awaitPrint=()=>{
    clearTimeout(deadline);
    deadline=setTimeout(()=>{
      if(!signal.aborted && leaf.classList.contains('show') && !sheet.complete)sheet.showCopy();
    },2000);
  };
}
// Release distant sheets once the turn has settled. Keep the reader's chosen
// loose photograph and the preceding spread for a quick turn back.
function releaseDistant(list){
 if(motion||intro||panel||article)return;
 leaves.forEach((leaf,i)=>{
   if(i<2||list.some(n=>Math.abs(n-i)<=2))return;
   const art=leaf.querySelector('.printed-leaf');
   if(art?.hasAttribute('src')&&(!art.dataset.photo||art.dataset.photo==='saddle')){
     art.removeAttribute('srcset');art.removeAttribute('src');
     delete art.dataset.failed;
   }
 });
}
// A cold jump may not have had a neighbouring page to warm it. Hold the
// current sheet in place until the incoming ink and its paper are decoded.
// A missing file or a stalled network must never trap the reader here.
function readyForTurn(list, crossing=false) {
  prepareArt(list);
  const art = list.flatMap(i => [...leaves[i].querySelectorAll('img,video[poster]')])
    .filter(wantedArt).map(node => node.poster ? still(node.poster) : node);
  if (list.includes(0) || crossing) art.push(still(binding.dataset.front));
  if (crossing) art.push(still(binding.dataset.paper),still(binding.dataset.reverse));
  const work = art.filter(image => !image.complete || image.classList.contains('printed-leaf')).map(image => image.decode().catch(()=>{}));

  // A magnified title should return to its spread before we measure the hinge.
  for (const animation of camera.getAnimations()) {
    if (animation.transitionProperty==='transform') work.push(animation.finished.catch(()=>{}));
  }
  if (!work.length) return;
  return new Promise(done => {
    const timeout = setTimeout(()=>{art.forEach(img=>img.showCopy?.());done()}, 2000);
    Promise.all(work).then(()=>{ clearTimeout(timeout); done(); });
  });
}
function prepareNext(list) {
  clearTimeout(nextArt);
  clearTimeout(trimArt);
  trimArt=setTimeout(()=>{if(!signal.aborted)releaseDistant(list)},1400);
  if (navigator.connection?.saveData) return;
  nextArt = setTimeout(() => {
    if (article || panel || !root.isConnected || intro) return;
    const end = list[list.length - 1], next = end + (joined(end) ? 2 : 1);
    if (next <= last) prepareArt(spreadAt(next));
    if (end>=last-1 && rearStock) primeRear();
    if (single && (list[0]===0 || list[0]===2)) {
      still(binding.dataset.front);
      still(binding.dataset.reverse);
    }
    const prev=normalize(list[0]-1);
    if (prev>=2) prepareArt(spreadAt(prev));
  }, 170);
}
signal.addEventListener('abort', () => clearTimeout(nextArt), { once: true });
function visible(n, announce = true, preserve = false) {
  const list = spreadAt(n);
  const first = list[0];
  prepareArt(list);
  camera.classList.toggle('opening', first === 0);
  root.classList.toggle('single', single && first !== 0);
  camera.classList.toggle('fronts', first === 0 && single);
  leaves.forEach((el, i) => {
    el.classList.toggle('show', list.includes(i));
    if (!preserve && list.includes(i)) readingSurface(el).scrollTop = 0;
  });
  for(const i of list){
    const art=leaves[i].querySelector('.printed-leaf');
    if(art && wantedArt(art) && !art.complete)art.awaitPrint();
  }
  watchPages(list);
  prepareNext(list);
  if (announce) pageLabel(n);
  if (!preserve) for (const idx of list) {
    const el = leaves[idx];
    el.querySelectorAll('.wipe input').forEach((input) => {
      input.value = input.closest('#canyon-compare') ? input.defaultValue : '50';
      input.oninput?.();
    });
  }
  let selected = null, nearest = -1;
  for (const a of nav.querySelectorAll('a')) {
    a.removeAttribute('aria-current');
    const index = a.hash === '#rustler' ? 0 : leaves.findIndex((l) => l.id === a.hash.slice(1));
    if (index > nearest && index <= n && (a.hash !== '#script' || list.includes(index))) {
      nearest = index;
      selected = a;
    }
  }
  selected?.setAttribute('aria-current', 'page');
}
// The cover and title are opposite stops on one hinge. The cover stays closed until opened.
const binding = $('.binding'), board = $('.front-board');
let intro = null;
function finishCover() {
  if (!intro) return;
  clearTimeout(intro.timer);
  cancelAnimationFrame(intro.frame);
  intro = null;
  const refocus = document.activeElement === board;
  binding.hidden = true;
  volume.removeAttribute('inert');
  camera.classList.remove('covering','lifting','inside-board','seating');
  for (const key of ['--yaw','--shade','--light','--board']) camera.style.removeProperty(key);
  pageLabel(current);
  prepareNext(spreadAt(current));
  if (refocus) (position.hidden?more:position).focus({preventScroll:true});
}
function poseCover() {
  const t = intro.progress;
  const f = t*t*(3-2*t);
  camera.classList.toggle('lifting',t>0 || intro.direction>0);
  camera.classList.toggle('inside-board', f>=.5);
  // The inside cover settles onto the live title, including its type.
  camera.classList.toggle('seating',f>.984);
  camera.style.setProperty('--approach', (1-f)**2);
  camera.style.setProperty('--board', Math.min(1,(1-f)/.016));
  camera.style.setProperty('--yaw', -180*f+'deg');
  camera.style.setProperty('--shade', .44*Math.sin(Math.PI*f));
  camera.style.setProperty('--light',.48+.52*Math.min(1,f*1.65));
}
function coverControls() {
  const opening = intro.direction>0 || !!intro.loading;
  back.disabled = false;
  forward.disabled = opening;
  back.setAttribute('aria-label',!intro.progress && !opening ? 'Back to the table' : 'Close the book');
  forward.setAttribute('aria-label','Open the book');
  position.textContent = opening ? 'Close the book' : 'Open the book';
  position.setAttribute('aria-label',position.textContent);
}
function swing(direction, ready=false) {
  if (!intro || intro.direction === direction) return;
  clearTimeout(intro.timer);
  if (intro.loading) {
    if (direction<0) { intro.loading=null; coverControls(); }
    return;
  }
  if (direction>0 && intro.progress===0 && !ready) {
    const loading=readyForTurn(spreadAt(0));
    if (loading) {
      intro.loading=loading;
      coverControls();
      loading.then(()=>{
        if (intro?.loading!==loading) return;
        intro.loading=null;
        swing(direction,true);
      });
      return;
    }
  }
  cancelAnimationFrame(intro.frame);
  intro.direction=direction;
  coverControls();
  if (direction>0 && !navigator.connection?.saveData) {
    if (last>=2) prepareArt(spreadAt(2));
    if (single) {still(binding.dataset.paper,'high');still(binding.dataset.reverse,'high');}
  }
  const state=intro;
  let previous=performance.now();
  function draw(time) {
    if (intro!==state) return;
    const delta=reduce.matches?1:Math.max(0,time-previous)/(single?1080:1480);
    previous=time;
    state.progress=Math.max(0,Math.min(1,state.progress+delta*direction));
    poseCover();
    if (state.progress===1 && direction>0) {
      finishCover();
      if (location.hash === '#cover') place(0);
    } else if (state.progress===0 && direction<0) {
      state.direction=state.frame=0;
      poseCover();
      coverControls();
      $('.spoken').textContent='Front cover';
    } else state.frame=requestAnimationFrame(draw);
  }
  draw(previous);
}
function closeBook(fromTitle=false) {
  if (intro) {swing(-1);return}
  const state=intro={frame:0,timer:0,progress:fromTitle?1:0,direction:0};
  volume.setAttribute('inert','');
  binding.hidden=false;
  camera.classList.add('covering');
  coverControls();
  poseCover();
  $('.spoken').textContent='The Ballad of a Barbecue Rustler, front cover';
  place(0);
  if (!atTable) board.focus({preventScroll:true});
  if (fromTitle) { swing(-1);return; }
  const cover=board.querySelector('img');
  cover.decode().catch(()=>{if(intro===state&&cover.complete&&!cover.naturalWidth)finishCover()});
}
const rearCase=$('.rear-case'),rearBoard=$('.rear-board'),endTurn=$('.last-turn');
const rearStock=$('.rear-cloth'),rearArt=$('.rear-lining img');
let rear=null;
function primeRear(){
  if (!rearStock.hasAttribute('src')) rearStock.src=rearStock.dataset.cloth;
}
function endControls() {
  back.disabled=forward.disabled=false;
  back.setAttribute('aria-label','Reopen to the last page');
  forward.setAttribute('aria-label','Back to the table');
  position.parentElement.classList.add('at-end');
  position.textContent='Reopen';
  position.setAttribute('aria-label',back.getAttribute('aria-label'));
  $('.spoken').textContent='Back cover. Reopen the book or return to the table.';
}
function releaseRear(){
  if (!rear) return;
  cancelAnimationFrame(rear.frame);
  rear=null;
  position.parentElement.classList.remove('at-end');
  rearCase.hidden=true;
  camera.classList.remove('closing-rear','rear-shut','rear-facing');
  volume.removeAttribute('inert');
  rearArt.removeAttribute('src');
  for (const name of ['--rear-turn','--rear-cast','--rear-angle','--rear-x','--rear-size']) camera.style.removeProperty(name);
}
function alignRear() {
  const im=leaves[last].querySelector('.printed-leaf');
  const r=im.getBoundingClientRect(), c=camera.getBoundingClientRect();
  const width=single?c.width:c.width/2;
  if(!width || !c.height)return;
  const src=im.currentSrc||im.src;
  if(src && rearArt.src!==src)rearArt.src=src;
  rearArt.style.cssText='left:'+100*(r.x-c.right+width)/width+'%;top:'+100*(r.y-c.y)/c.height+'%;width:'+100*r.width/width+'%;height:'+100*r.height/c.height+'%';
}
function drawRear(t) {
  const v=t*t*(3-2*t);
  const set=(k,x)=>camera.style.setProperty('--rear-'+k,x);
  set('x',(single?0:25*v)+'%');
  set('angle',(-3.1*v)+'deg');
  camera.classList.toggle('rear-facing',v>=.5);
  set('turn',((v>=.5?180:0)-180*v)+'deg');
  set('size',1-(single ? .115 : .075)*v);
  set('cast',.38*Math.sin(Math.PI*v));
  camera.classList.toggle('rear-shut',t===1);
}
function swingRear(dir,instant=false) {
  if (rear?.direction===dir) return;
  closeNav();
  if(!rear){
    if(dir<0 || motion || panel || article || !spreadAt(current).includes(last))return;
    quiet();
    waiting=null;
    current=last;
    primeRear();
    alignRear();
    rear={t:0,frame:0,direction:0};
    rearCase.hidden=false;
    volume.setAttribute('inert','');
    camera.classList.add('closing-rear');
    place(last);
  } else if(dir<0 && rear.t===1) {
    alignRear();
  }
  const state=rear;
  cancelAnimationFrame(state.frame);
  state.direction=dir;
  if(dir>0)endControls();
  else pageLabel(last);
  let previous=performance.now();
  function draw(now) {
    if(state!==rear)return;
    if(instant || reduce.matches)state.t=dir>0?1:0;
    else state.t=Math.min(1,Math.max(0,state.t+dir*Math.max(0,now-previous)/780));
    previous=now;
    drawRear(state.t);
    if (dir>0?state.t<1:state.t>0) {
      state.frame=requestAnimationFrame(draw);
    } else if(dir<0) {
      const focus=rearCase.contains(document.activeElement);
      releaseRear();
      place(last);
      pageLabel(last);
      if(focus)endTurn.focus({preventScroll:true});
    } else {
      state.direction=0;
      if(!nav.classList.contains('open'))rearBoard.focus({preventScroll:true});
    }
  }
  draw(previous);
}
if(endTurn)endTurn.onclick=()=>{if(idle()&&!magnified()&&!motion&&!rear)swingRear(1)};
if(rearBoard)rearBoard.onclick=()=>{if(idle()&&!magnified()&&rear)swingRear(rear.direction<0?1:-1)};
board.onclick=()=>swing(intro?.direction>0 || intro?.loading ? -1:1);
$('.again').onclick=()=>{
  if (intro) {closeNav();swing(-1);return}
  const here=!panel&&!article&&!current;
  if (!here) openBook(0);
  else {closeNav();settle()}
  closeBook(here);
};
reduce.addEventListener('change',()=>{settle();resize()},{signal});
// When switching into a long article the browser may still be resolving
// fonts and lazy photographs above the target. Stop following on user input.
let rw = innerWidth, readingLine, anchorController;
function locateArticle(n) {
  anchorController?.abort();
  const ctrl=anchorController=new AbortController();
  const here=n?leaves[n]:root;
  function positionHere() {
    if (!article || panel || ctrl.signal.aborted) return;
    here.scrollIntoView({block:'start',behavior:'instant'});
    captureReadingLine();
  }
  for(const event of ['touchstart','pointerdown','wheel','keydown'])
    window.addEventListener(event,()=>ctrl.abort(),{once:true,passive:true,signal:ctrl.signal});
  positionHere();
  if (!n) {ctrl.abort();return}
  const resizeArticle=new ResizeObserver(positionHere);
  resizeArticle.observe(sheets);
  ctrl.signal.addEventListener('abort',()=>resizeArticle.disconnect(),{once:true});
  document.fonts.ready.then(positionHere);
  setTimeout(()=>ctrl.abort(),2400);
}
let waiting=null;
function flip(n, focus = false, instant = false, ready = false) {
  n = Math.max(0, Math.min(last, n));
  n = n === 1 ? 0 : normalize(n);
  settle();
  const before = current;
  closeNav();
  if (!ready) quiet();
  if (!ready && !instant && !article && base(before)!==base(n)) {
    const loading=readyForTurn(spreadAt(n), single && (!before || !n));
    if (loading) {
      const request=waiting={n};
      loading.then(()=>{
        if (waiting===request && root.isConnected) flip(n,focus,false,true);
      });
      return;
    }
  }
  current = n;
  place(n);
  if (article) {
    locateArticle(n);
  } else {
    const turn = !instant && !reduce.matches && base(before) !== base(n);
    // Keep the outgoing page under the lifting sheet on single-page
    // reversals. Only install the next leaf once the back settles.
    if (turn && single && (!before || !n)) {
      turnFrontispiece(before,n,focus);
      return;
    }
    if (turn) {
      animateTurn(before,n,focus);
      return;
    }
    visible(n);
  }
  if (focus) leaves[n].focus({ preventScroll: true });
}
function closeNav() {
  openMenu(false);
}
function advance(dir) {
  if(rear) {
    if(dir>0 && rear.direction===0)return $('.return-table').click();
    return swingRear(dir);
  }
  if (intro && !intro.progress && !intro.loading && !intro.direction && dir<0) return $('.return-table').click();
  if (intro) return swing(dir);
  if (motion) {
    // A second impulse continues after this turn. Reversing the impulse
    // retraces the same arc without first snapping to the other side.
    const direction = Math.sign(motion.to-motion.from) * (motion.rewind ? -1 : 1);
    if (dir===direction) motion.next=dir;
    else if (motion.next) motion.next=0;
    else {
      motion.rewind=!motion.rewind;
      current=motion.rewind ? motion.from : motion.to;
      place(current);
    }
    return;
  }
  if (dir<0 && (waiting?.n ?? current)===0) { settle(); closeBook(true); return; }
  const n = base(waiting?.n ?? current);
  if (dir<0 && n===0) return;
  if (dir>0 && spreadAt(n).includes(last)) {
    if(!waiting && rearCase) swingRear(1);
    return;
  }
  flip(n === 0 ? 2 : n + dir * (single && !(dir > 0 && joined(n)) ? 1 : 2));
}
// A leaf keeps its original layout and controls for the entire turn.
let motion = null;
// Keep the title and portrait paired. On small screens either half can be
// brought close enough to read without starting a turn or losing the angle.
const inspectors = [$('.inspect-title'), $('.inspect-plate')];
function inspectPage(button) {
  if(!single && button===inspectors[1]){
    const image=leaves[1].querySelector('.title-plate img');
    image.dataset.full='1';
    loadPlate(image);
  }
  inspectors.forEach(b=>b.setAttribute('aria-pressed', String(b===button)));
}
for (const b of inspectors) b.onclick=()=> {
  if (!motion && !intro) inspectPage(b.getAttribute('aria-pressed')==='false'?b:null);
};
function settle() {
  releaseRear();
  waiting=null;
  inspectPage(null);
  finishCover();
  if (!motion) return;
  cancelAnimationFrame(motion.frame);
  if (motion.bridge) {
    motion.bridge.remove();
    camera.classList.remove('crossing');
    camera.style.removeProperty('--stage');
  }
  const finished=motion;
  motion=null;
  volume.style.removeProperty('transform');
  if(finished.faces) {
    for(const el of finished.faces) {
      if(el._varnish)el._varnish(0);
      el.classList.remove('turn-face','resting');
      el.removeAttribute('inert');
      for(const key of ['transform','visibility','--fold','--hollow','--shadow'])
        el.style.removeProperty(key);
    }
  }
  root.classList.remove('turning');
  if (!article) {
    if (finished.rewind) visible(current,true,true);
    else if (finished.delay) visible(current);
    else pageLabel(current);
    if (finished.focus) leaves[current].focus({preventScroll:true});
  }
}
function playTurn(state,duration,render) {
  let previous=performance.now(), t=0;
  function paint(time) {
    if (motion!==state) return;
    const delta=Math.max(0,time-previous)/duration;
    previous=time;
    t=Math.max(0,Math.min(1,t+(state.rewind ? -delta : delta)));
    render(t);
    if (state.rewind ? t>0 : t<1) state.frame=requestAnimationFrame(paint);
    else {
      settle();
      if (state.next) advance(state.next);
    }
  }
  paint(previous);
}
// The entire first spread always fits on the desk. On a phone, follow the
// new right-hand leaf as the portrait lifts, enlarging it only during this
// turn. The reverse follows exactly the same path, with time running back.
function turnFrontispiece(before,n,focus) {
  const rev = n === 0;
  root.classList.add('turning');
  const sizes = () => {
    const box=camera.getBoundingClientRect();
    return [box.width, box.height, box.x + box.width/2, box.y + box.height/2];
  };
  if (rev) visible(0,false);
  const [w,h,x,y] = sizes();
  visible(rev ? before : n,false);
  const [rw,rh,rx,ry] = sizes();
  const bridge = document.createElement('div');
  bridge.className = 'flyleaf';
  bridge.setAttribute('aria-hidden','true');
  const leaf = document.createElement('div');
  leaf.className = 'portrait-turn';
  bridge.append(leaf);
  varnish(leaf,leaf,'single-print');
  camera.append(bridge);
  camera.classList.add('crossing');
  const state=motion={bridge, delay:rev, focus, from:before, to:n};
  const smooth = x => x<=0 ? 0 : x>=1 ? 1 : x*x*(3-2*x);
  playTurn(state,865,elapsed=>{
    const progress = rev ? 1-elapsed : elapsed;
    const angle = smooth(progress/.89);
    const away = 1-smooth((progress-.10)/.90);
    const sx=1+(w*.889/(2*rw)-1)*away, sy=1+(h*.889/rh-1)*away;
    // At sub-pixel distances use the exact resting matrix. WebKit otherwise
    // rounds small residual rotations differently from the stationary page.
    camera.style.setProperty('--stage',away<.0001 ? 'none' :
      'translate('+((rw/2+x-rx)*away)+'px,'+((y-ry)*away)+'px) rotateZ('+-5*away+'deg) rotateX('+8*away+'deg) rotateY('+-3*away+'deg) scale('+sx+','+sy+')');
    leaf.style.transform = 'rotateY('+-180*angle+'deg)';
    leaf.classList.toggle('turned',angle>=.5);
    if(leaf._varnish)leaf._varnish(angle*2);
    leaf.style.setProperty('--darken',.38*Math.sin(angle*Math.PI));
    bridge.style.opacity = 1-smooth((progress-.61)/.35);
  });
}
function animateTurn(before,n,focus) {
  const forward=n>before, from=spreadAt(before), to=spreadAt(n);
  // The turning side and its reverse stay in .sheets. No copies, duplicate
  // controls, new line breaks or different paper coordinates on touchdown.
  const front=leaves[single? (forward?before:n) : from[forward?1:0]];
  const reverse=single ? null : leaves[to[forward?0:1]];
  const rest=single ? null : leaves[from[forward?0:1]];
  const faces=[front,reverse,rest].filter(Boolean);
  const delay=single && !forward;
  const state=motion={faces,focus,delay,frame:0,from:before,to:n};
  root.classList.add('turning');
  for (const el of faces) {
    el.classList.add(el===rest?'resting':'turn-face');
    el.setAttribute('inert','');
  }
  if (delay) {
    prepareArt(to);
    readingSurface(front).scrollTop=0;
    for (const slider of front.querySelectorAll('.wipe input')) {
      slider.value=slider.closest('#canyon-compare') ? slider.defaultValue : '50'; slider.oninput?.();
    }
    fitPage(front);
  } else visible(n,false);
  const sign=single || forward ? 1 : -1;
  const duration=single?540:!before||!n?995:735;
  const depth=front.offsetWidth*6.5;
  playTurn(state,duration,t=>{
    const eased=t*t*(3-2*t);
    if(!single && (!before || !n)) {
      const tilt=before===0?1-eased:eased;
      volume.style.transform=tilt<.0001 ? 'none' : 'rotateZ('+(-5*tilt)+'deg) rotateX('+(8*tilt)+'deg) rotateY('+(-3*tilt)+'deg) scale('+(1-.111*tilt)+')';
    }
    const phase=single?(forward?eased:1-eased)*.5:eased;
    const back=reverse && phase>=.5;
    const active=back?reverse:front;
    if(reverse) {
      front.style.visibility=back?'hidden':'visible';
      reverse.style.visibility=back?'visible':'hidden';
    }
    const lift=Math.sin(Math.PI*phase);
    const angle=sign*(back?1-phase:-phase)*180;
    active.style.transform=Math.abs(angle)<.03 ? 'translateZ(0)' : 'perspective('+depth+'px) rotateY('+angle+'deg) skewY('+(-1.8*sign*lift*lift)+'deg)';
    if(active._varnish)active._varnish(Math.abs(angle)/90);
    active.style.setProperty('--fold',String(lift*.42));
    active.style.setProperty('--hollow',(24+phase*60)+'%');
    active.style.setProperty('--shadow',String(lift*.36));
  });
}

function resize() {
  // A browser toolbar changing height during the cover's dwell must not open it.
  if (!rear && (!intro || article || panel || current)) settle();
  // Keep phone pages legible in either orientation. The title and its
  // facing plate remain a single composition with separate magnification.
  const room = root.getBoundingClientRect();
  const width = room.width || innerWidth;
  const height = Math.min(window.innerHeight, room.height || innerHeight);
  const touch = matchMedia('(pointer: coarse)').matches;
  const portraitTablet = touch && width <= 1024 && height > width;
  const landscapePhone = touch && width <= 1024 && height < 500;
  const phone = platesOnly && (width < 900 || portraitTablet || landscapePhone);
  root.classList.toggle('handset',phone);
  single = phone;
  for (const i of openings) {
    const [left, right] = [leaves[i], leaves[i + 1]].map((el) => el.querySelector('.ink'));
    const continuation = left.querySelector('.continuation') || right.querySelector('.continuation');
    const parent = left;
    if (continuation.parentNode !== parent) parent.append(continuation);
    const note=left.querySelector('.bench-note') || right.querySelector('.bench-note');
    const notePage=single || article ? left : right;
    if (note && note.parentNode !== notePage) notePage.append(note);
    leaves[i].querySelector('.folio').textContent = joined(i) ? i + '–' + (i + 1) : i;
  }
  // Keep the active film on screen when a spread becomes a single leaf.
  const playingLeaf = root.classList.contains('insert-open') ? $('#the-missing-pages') : $('.reshoot-film.active')?.closest('.canyon-leaf');
  if (single && playingLeaf && leaves[current]?.classList.contains('show') && playingLeaf.classList.contains('show')) {
    current = leaves.indexOf(playingLeaf);
    place(current);
  }
  current = normalize(current);
  root.classList.toggle('single', single && !article && current >= 2);
  root.classList.toggle('bound', !article && !panel);
  if (!platesOnly) $('.change-mode').textContent = article ? 'Read the book' : 'Read as an article';
  if (!article && !panel) visible(current,!intro&&!rear,true);
  if (rear) {
    alignRear();
    drawRear(rear.t);
    if(rear.direction>=0)endControls();
  }
}
window.addEventListener('beforeprint', settle, { signal });
// Panels use the same permanent leaf anchors as the book. They scroll as
// normal documents and a gallery click records which half was selected.
let articlePlace = null;
function rememberArticle() {
  if (article && !panel)
    current = leaves.reduce((k, l, i) => (l.getClientRects().length && l.getBoundingClientRect().height>4 && l.getBoundingClientRect().top < innerHeight * 0.4 ? i : k), 0);
}
function displayPanel(name) {
  panel = name;
  grid.hidden = name !== 'gallery';
  if (script) script.hidden = name !== 'screenplay';
  $('.library').hidden = !!name;
  $('.stepper').hidden = !!name;
  if (script) $('.rr-head .return-book').hidden = name !== 'screenplay';
  galleryToggle.textContent = name === 'gallery' ? (returnToArticle ? 'Article' : 'Book') : 'Gallery';
  galleryToggle.setAttribute('aria-pressed', String(name === 'gallery'));
  root.classList.toggle('browsing', !!name);
  root.classList.toggle('reading-script', name === 'screenplay');
  root.classList.toggle('bound', !article && !name);
  closeNav();
}
function openPanel(name, key = '', onLoad = false) {
  settle();
  quiet();
  if (article && !panel) {
    if (name==='gallery' || !key) rememberArticle();
    articlePlace={width:innerWidth,y:window.scrollY,n:current};
  } else if (!panel) articlePlace=null;
  if (!onLoad) noteDeparture();
  if (!panel) returnToArticle = article;
  article = false;
  displayPanel(name);
  shot = key;
  place(current);
  if (name === 'gallery') {
    const figures = all('#gallery figure');
    const selected = figures[Math.floor(current / 2)];
    figures.forEach((f) => f.toggleAttribute('data-current', f === selected));
    if (savedGrid && savedGrid.i === Math.floor(current / 2) && savedGrid.width === innerWidth)
      window.scrollTo(0, savedGrid.y);
    else if (current < 2) window.scrollTo(0, 0);
    else selected.scrollIntoView({ block: 'center' });
    if (!onLoad)
      (selected.querySelectorAll('a')[current % 2] || selected.querySelector('a')).focus({
        preventScroll: true,
      });
    $('.spoken').textContent = 'Gallery, ' + figures.length + ' spreads';
  } else {
    const target = key && document.getElementById('shot-' + key);
    if (target && script.contains(target)) target.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
    script.focus({ preventScroll: true });
    $('.spoken').textContent = 'Screenplay by Chris Young';
  }
}
function openBook(n, continuous = false) {
  finishCover();
  if (panel) noteDeparture();
  displayPanel('');
  article = continuous;
  returnToArticle = false;
  shot = '';
  current = n;
  resize();
  flip(n, true, true);
  if (!article) window.scrollTo(0, 0);
  else if (articlePlace?.n===n && innerWidth===articlePlace.width) {
    anchorController?.abort();
    window.scrollTo(0,articlePlace.y);
  }
  articlePlace=null;
}
galleryToggle.onclick = () =>
  panel === 'gallery' ? openBook(current, returnToArticle) : openPanel('gallery');
for (const button of all('.return-book'))
  button.onclick = (e) => {
    e.preventDefault();
    openBook(current, returnToArticle);
  };
for (const link of all('[data-script]'))
  link.onclick = (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const source=link.closest('section');
    if (source && leaves.includes(source)) current=leaves.indexOf(source);
    openPanel('screenplay', link.dataset.script === 'top' ? '' : link.dataset.script);
  };
const sceneSelect = $('.scene-select select');
if (sceneSelect) sceneSelect.onchange = () => {
  const scene = document.getElementById('scene-' + sceneSelect.value);
  if (scene && script.contains(scene)) scene.scrollIntoView({ block: 'start' });
  else window.scrollTo(0, 0);
  sceneSelect.value = '';
};
const initialPanel = availablePanels.includes(query.get('rr_view')) ? query.get('rr_view') : '';
const desk = $('.library');
// Scale changes affect the observed box. Coalesce them outside the
// ResizeObserver delivery to avoid a second layout notification in WebKit.
let pendingFit=0;
const fitObserver=new ResizeObserver(()=>{
 if(pendingFit)return;
 pendingFit=requestAnimationFrame(()=>{
   pendingFit=0;
   if(!signal.aborted)for(const page of leaves)if(page.classList.contains('show'))fitPage(page);
 });
});
function readingSurface(page) {
  return (root.classList.contains('handset') || page.classList.contains('without-print')) && page.classList.contains('canyon-leaf') ? page.firstElementChild : page;
}
// Keep the reading cue with the arrows, clear of pictures, captions and prose.
function readOn(view){
  view.scrollBy({top:Math.max(80,view.clientHeight-54),behavior:reduce.matches?'instant':'smooth'});
}
const more=document.createElement('button');
more.type='button';
more.className='position more-prose';
more.hidden=true;
more.textContent='Read on ↓';
more.setAttribute('aria-description','Continue down this page');
position.after(more);
function remainingView(){
  if(current<2)return null;
  for(const leaf of leaves){
    if(!leaf.matches('.show.canyon-leaf')||!(single||leaf.classList.contains('without-print')))continue;
    const view=readingSurface(leaf);
    // A folio alone below the fold doesn't warrant a reading prompt.
    // Allow for the fade at the lower edge when checking the final line.
    const folio = single && view.querySelector(':scope > .phone-number');
    const allowance = folio ? Math.max(4,folio.offsetHeight-Math.ceil(view.clientHeight*.035)) : 4;
    if(view.scrollTop+view.clientHeight<view.scrollHeight-allowance)return view;
  }
  return null;
}
more.onclick=()=>{
  const view=remainingView();
  if(view)readOn(view);
};
for(const leaf of leaves.filter(el=>el.classList.contains('canyon-leaf'))){
  leaf.querySelector('.leaf-content').addEventListener('scroll',()=>fitPage(leaf),{passive:true,signal});
}
// Fit the whole leaf, including its folio, into the space the browser has left.
// The photograph can yield a little room first. Only a still-crowded page
// needs a smaller scale. Keep the controls outside this calculation.
const fittedLeaves=new WeakMap();
function fitLeaf(page,view){
 if(view===page || !single || !root.classList.contains('handset') || !page.clientHeight || page.classList.contains('without-print'))return;
 const key=[page.clientWidth,page.clientHeight,innerWidth,innerHeight,document.fonts.status].join('/');
 if(fittedLeaves.get(page)===key && view.scrollHeight<=view.clientHeight)return;
 fittedLeaves.set(page,key);
 const set=n=>view.style.setProperty('--leaf-scale',n);
 const fits=()=>view.scrollHeight<=view.clientHeight && view.scrollWidth<=view.clientWidth;
 view.style.removeProperty('--leaf-scale');
 if(page.classList.contains('dc-reading')){
   const measure=(size,leading)=>{
     view.style.setProperty('--dc-type',size.toFixed(2)+'px');
     view.style.setProperty('--dc-line',leading.toFixed(3));
     return fits()
   };
   const width=page.clientWidth, height=page.clientHeight;
   const regular=Math.min(width*.05,Math.sqrt(width*height)*.0355);
   // Let a short column use the space above the folio. Keep a common
   // ceiling by width and leave standalone illustrations at their own scale.
   const textPage=view.querySelector('.transcript p[data-copy]') && page.id!=='first-time';
   let lo=regular*.83,hi=textPage?Math.min(width*.054,regular*1.15):regular*1.05;
   let type=hi;
   if(!measure(hi,1.245)){
     for(let i=0;i<6;i++){
       const trial=(lo+hi)*.5;
       if(measure(trial,1.245))lo=trial;else hi=trial;
     }
     type=lo;
     measure(type,1.245);
   }
   const main=view.querySelector('.transcript:not(.dc-hint)');
   const last=view.querySelector('.dc-last')||main;
   const folio=view.querySelector('.phone-number');
   if(main&&folio){
     const spare=folio.getBoundingClientRect().top-last.getBoundingClientRect().bottom;
     const base=main.offsetHeight+(last===main?0:last.offsetHeight);
     if(base>1&&spare>2){
       // A larger drop cap can change the wraps. If that happens, keep the
       // best line height that still fits, including the page number.
       let line=1.245, top=Math.min(height>1.7*width?1.38:1.34,line+1.18*(spare-1)/base);
       if(!measure(type,top)){
         for(let i=0;i<5 && top-line>.003;i++){
           const mid=(line+top)/2;
           if(measure(type,mid))line=mid;else top=mid;
         }
         measure(type,line);
       }
     }
   }
 }
 if(fits())return;
 let low=32,high=100;
 while(high-low>1){
   const mid=(low+high)>>1;
   set(mid/100);
   if(fits())low=mid;else high=mid;
 }
 set(low/100);
}
function fitPage(page) {
  const view=readingSurface(page);
  fitLeaf(page,view);
  const overflow=(single||page.classList.contains('without-print')) && current>=2 && view.scrollHeight>view.clientHeight+3;
  page.classList.toggle('scrollable',overflow);
  const needsScroll=!!remainingView();
  if(position.hidden!==needsScroll){
    const refocus=[position,more].includes(document.activeElement);
    position.hidden=needsScroll;
    more.hidden=!needsScroll;
    if(refocus)(needsScroll?more:position).focus({preventScroll:true});
  }
}
function watchPages(list) {
  fitObserver.disconnect();
  for (const n of list) {
    const el = leaves[n];
    fitPage(el);
    fitObserver.observe(el.firstElementChild);
    const prose=el.querySelector('.transcript:not(.dc-hint)');
    if(prose)fitObserver.observe(prose);
  }
}
signal.addEventListener('abort',()=>fitObserver.disconnect(),{once:true});
current = fromHash();
resize();
if (initialPanel) openPanel(initialPanel, query.get('shot') || '', true);
else if (!article && location.hash==='#back-cover' && rearCase) swingRear(1,true);
else if (!article && location.hash==='#cover') closeBook();
else if (startAtTable && !article) {
  atTable=true;
  closeBook();
}
// Browser Back and Forward restore the page, reading mode and scroll
// offset. Ordinary page turns replace the current entry.
if (!initialPanel && fromHash() === current) {
  try {
    history.replaceState({ ...history.state, rrPage: current, rrArticle: article }, '', location.href);
  } catch {}
}
window.addEventListener(
  'popstate',
  (e) => {
    if(root.classList.contains('insert-open') || e.state?.rrInsert)return;
    if(e.state?.rrScreen && location.hash==='#film')return;
    if(!recipeRoute()&&!cookbook.hidden)closeCookbook(false);
    if(syncCounter())return;
    if(recipeRoute()){showCookbook(false);return}
    if(photoRoute()){openPhotos(false);return}
    if(!photos.hidden){
      const resume=!atTable && current===e.state?.rrPage && location.hash==='#'+leaves[current]?.id;
      closePhotos(false);
      if(resume)return;
    }
    if (e.state?.rrPage == null) return;
    if(!location.hash && !new URL(location.href).searchParams.has('rr_view')){
      restoring=true;
      const animate=returningToTable;
      returningToTable=false;
      try { return showTable(false,animate); } finally { restoring=false; }
    }
    if(atTable) hideTable(false);
    const params = new URL(location.href).searchParams,
      view = params.get('rr_view');
    const saved = e.state;
    restoring = true;
    try {
      current = fromHash();
      if (availablePanels.includes(view)) {
        article = !!saved.rrArticle;
        returnToArticle = article;
        openPanel(view, params.get('shot') || '', true);
      } else {
        const atEnd=location.hash==='#back-cover';
        const covered=location.hash==='#cover';
        openBook(current, !platesOnly && view === 'article');
        if (covered) closeBook();
        else if (atEnd && rearCase) swingRear(1,true);
      }
      if (saved.rrScroll !== undefined) {
        anchorController?.abort();
        const here = location.href;
        window.scrollTo(0, saved.rrScroll);
        requestAnimationFrame(() => {
          if (location.href === here) window.scrollTo(0, saved.rrScroll);
        });
      }
      history.replaceState(saved, '', location.href);
    } finally {
      restoring = false;
    }
  },
  { signal },
);
if (article && current) requestAnimationFrame(() => locateArticle(current));

// Keep the same line of the same paragraph under the reader's eye when
// column width changes. A document scroll offset alone drifts by many pages.
function captureReadingLine() {
  if (!article || panel || rw!==innerWidth) return;
  const y = Math.min(innerHeight*.32, 135);
  const leaf = leaves.find(l=>{
    const box=l.getBoundingClientRect();
    return box.bottom>y && box.height>4 && box.top<innerHeight;
  });
  if (!leaf || window.scrollY<2) {readingLine=null;return}
  const block=Array.from(leaf.querySelectorAll('p,figure,header,.reel,.wipe,tr,li')).find(el=>{
    const box=el.getBoundingClientRect();
    return box.height>0 && box.bottom>=y;
  }) || leaf;
  const box=block.getBoundingClientRect();
  readingLine={block, fraction:Math.max(0,(y-box.top)/box.height), y:Math.max(box.top,y)};
}
window.addEventListener('scroll',captureReadingLine,{signal,passive:true});
window.addEventListener(
  'resize',
  () => {
    if (rw === innerWidth && single && innerWidth <= 600 && !motion) {
      watchPages(spreadAt(current)); return;
    }
    const pin=article && !panel && rw!==innerWidth && readingLine;
    rw = innerWidth;
    resize();
    if (pin && pin.block.getClientRects().length) {
      anchorController?.abort();
      const box=pin.block.getBoundingClientRect();
      window.scrollBy({top:box.top + pin.fraction*box.height - pin.y,behavior:'instant'});
      captureReadingLine();
    }
  },
  { signal },
);
window.addEventListener(
  'hashchange',
  () => {
    if(!recipeRoute()&&!cookbook.hidden)closeCookbook(false);
    if(syncCounter())return;
    if(recipeRoute()){showCookbook(false);return}
    if(photoRoute()){if(photos.hidden)openPhotos(false);return}
    if(!photos.hidden)closePhotos(false);
    if (history.state?.rrPage != null) return;
    if (!location.hash || location.hash==='#film' || location.hash==='#table') return showTable(false);
    if (atTable) hideTable(false);
    const i = fromHash();
    const atEnd=location.hash==='#back-cover';
    const covered=location.hash==='#cover';
    if (panel) openBook(i);
    else flip(i, false, true);
    if(covered) closeBook();
    else if(atEnd && rearCase) swingRear(1,true);
  },
  { signal },
);
document.addEventListener(
  'shopify:section:unload',
  (e) => {
    if (e.target.contains(root)) {
      settle();
      quiet();
      root.dispatchEvent(new Event('rustler-dispose'));
      handlers.abort();
    }
  },
  { signal },
);
if (!platesOnly) $('.change-mode').onclick = () => {
  if (panel) return openBook(current, true);
  rememberArticle();
  article = !article;
  resize();
  flip(current, true, true);
  if (!article) root.scrollIntoView();
};
for (const link of all('a[href^="#"]:not(.return-book)'))
  link.onclick = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const n = leaves.findIndex((l) => l.id === link.hash.slice(1));
    if (n < 0 && link.hash !== '#rustler') return;
    e.preventDefault();
    if (panel === 'gallery' && link.closest('#gallery'))
      savedGrid = { i: Math.floor(n / 2), width: innerWidth, y: window.scrollY };
    if (panel) openBook(Math.max(0, n), returnToArticle && !link.closest('#gallery'));
    else flip(Math.max(0, n), true);
  };
back.onclick = () => advance(-1);
forward.onclick = () => advance(1);
position.onclick = (event) => {
  if(rear)return swingRear(-1);
  if(rearCase && spreadAt(current).includes(last))return advance(1);
  if (intro) return swing(intro.direction>0 || intro.loading ? -1:1);
  if (current<2) return advance(1);
  const index=leaves.findIndex(l=>l.id==='contents' || l.matches('.index'));
  if (index<0 || spreadAt(current).includes(index)) {
    event.stopPropagation();
    openMenu(true);
    menu.focus({preventScroll:true});
  }
  else flip(index,true);
};
const idle = () => !document.fullscreenElement && !atTable && !zoomingTable && !root.matches('.map-open,.insert-open,.viewing-prints') && !panel && !article && !nav.classList.contains('open') && root.isConnected;
window.addEventListener(
  'keydown',
  (e) => {
    if (
      !idle() ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.shiftKey ||
      e.target.closest('input,textarea,select,video,audio,iframe,[contenteditable]')
    )
      return;
    if (['ArrowRight', 'PageDown', 'ArrowLeft', 'PageUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      if (e.key === 'Home') flip(0);
      else if (e.key === 'End') flip(last);
      else {
        const direction=['ArrowRight','PageDown'].includes(e.key)?1:-1;
        const page=readingSurface(leaves[current]);
        if(e.key.startsWith('Page') && canScroll(page,direction))
          readingSurface(page).scrollTop+=direction*Math.max(80,readingSurface(page).clientHeight-60);
        else advance(direction);
      }
    }
  },
  { signal },
);
// Follow the dominant axis. A new wheel impulse can arrive while the previous
// one is coasting. Use the new acceleration, not a long idle timer, to re-arm.
let wheelSum=0, previousAt=-Infinity, previousDelta=0, lastTurn=-Infinity, latched=false;
function canScroll(page,dy) {
  const el=readingSurface(page);
  return single && current>=2 && el.scrollHeight>el.clientHeight+3 &&
    (dy>0 ? el.scrollTop+el.clientHeight<el.scrollHeight-2 : el.scrollTop>2);
}
root.addEventListener('wheel', e => {
  if (!idle() || magnified() || e.ctrlKey || e.metaKey || e.target.closest('select,iframe,video[controls]')) return;
  const horizontal = Math.abs(e.deltaX)>Math.abs(e.deltaY);
  if(horizontal && e.target.closest('.wipe')) return;
  const delta=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1);
  if (!delta) return;
  const now=performance.now(), size=Math.abs(delta), gap=now-previousAt;
  const reverse = delta*previousDelta<0;
  if (gap>110 || (reverse && size>4 && now-lastTurn>85) ||
       (latched && now-lastTurn>200 && size>5 && size>Math.abs(previousDelta)*1.65)) {
    wheelSum=0;
    latched=false;
  }
  previousAt=now;
  previousDelta=delta;
  if (!horizontal && canScroll(leaves[current],delta)) {
    if (!e.target.closest('.sheets > section')) {
      e.preventDefault(); readingSurface(leaves[current]).scrollTop+=delta;
    }
    latched=true;
    lastTurn=now;
    return;
  }
  e.preventDefault();
  if (latched) return;
  wheelSum+=delta;
  if (Math.abs(wheelSum)>=14) {
    latched=true;
    lastTurn=now;
    advance(Math.sign(wheelSum));
  }
},{passive:false,signal});
// The desk and the cover are part of the gesture surface. Let native panning
// handle tall text and keep horizontal comparison drags completely independent.
let down=null;
const magnified=()=> (window.visualViewport?.scale || 1)>1.01;
function magnification() {
  root.classList.toggle('magnified',magnified());
  if(magnified()) down=null;
}
window.visualViewport?.addEventListener('resize',magnification,{signal});
magnification();
// Vertical touch is exclusively for reading, including at either end of a leaf.
// Native pan-y scrolls the text and leaves pinch zoom available.
desk.addEventListener('touchstart',e=>{
  down=null;
  const el=e.target;
  if(!idle() || magnified() || e.touches.length!==1 ||
     el.closest('.wipe,.reshoot-film,.alternatives a,select,iframe,video,audio,a,input,button:not(.front-board):not(.last-turn):not(.rear-board):not(.playline):not(.inspect-title):not(.inspect-plate)')) return;
  const {clientX:x,clientY:y,identifier:id}=e.touches[0];
  down={x,y,id,page:current,time:performance.now()};
},{signal,passive:true});
desk.addEventListener('touchmove',e=>{
  if(!down)return;
  if(e.touches.length!==1){down=point=null;return}
  const t=e.touches[0],dx=Math.abs(t.clientX-down.x),dy=Math.abs(t.clientY-down.y);
  if(Math.max(dx,dy)<10)return;
  point=null;
  // Once this is a scroll, a sideways drift at the end cannot turn the page.
  if(dy>=dx)down=null;
},{signal,passive:true});
desk.addEventListener('touchcancel',()=>{down=point=null},{signal,passive:true});
desk.addEventListener('touchend',e=>{
  const a=down;
  down=null;
  if(!a || !idle() || magnified() || current!==a.page || e.touches.length)return;
  const t=e.changedTouches[0];
  if(!t || a.id!==t.identifier)return;
  const dx=t.clientX-a.x,dy=t.clientY-a.y;
  const distance=performance.now()-a.time<260?30:Math.min(64,innerWidth*.12);
  if(Math.abs(dx)<distance || Math.abs(dx)<Math.abs(dy)*1.5)return;
  if(e.cancelable)e.preventDefault();
  point=null;
  advance(-Math.sign(dx));
},{signal,passive:false});

// Keep the middle of a phone page quiet when a reader rests a thumb or
// stops momentum. The arrows and outer edges always turn in their own direction.
let point;
desk.addEventListener('pointerdown',e=>{
  point=e.isPrimary && e.button===0 && !e.target.closest('.aperture,button,input,select,a,video,audio')
    ? {x:e.clientX,y:e.clientY,touch:e.pointerType==='touch'} : null;
},{signal});
desk.addEventListener('pointercancel',()=>{point=null},{signal});
desk.addEventListener('click',e=>{
  const press=point,leaf=e.target.closest('.sheets > section.show');
  point=null;
  if(!press || !leaf || intro || motion || !idle() || magnified() ||
     e.target.closest('.aperture,button,input,select,a,video,audio'))return;
  if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)return;
  const rect=leaf.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width;
  if(press.touch && single && current>=2){
    if(x<.18 || x>.82)advance(x<.5?-1:1);
    return;
  }
  const view=readingSurface(leaf);
  if(leaf.classList.contains('scrollable') && view.scrollTop+view.clientHeight<view.scrollHeight-4)return readOn(view);
  advance(single && current>=2 ? (x<.3?-1:1) : leaf.dataset.side==='verso'?-1:1);
},{signal});

// The paper and type stay still. Only replace the top portion of the plate
// when the reader changes viewpoints. Decode each new print on demand.
for(const frame of all('.alternatives')){
  const card=frame.closest('section');
  const prints=JSON.parse(frame.dataset.prints);
  const legend=frame.querySelector('.print-legend span');
  const alt=card.querySelector('.printed-leaf');
  const next=frame.querySelector('.turn-print');
  let selected=0,pending=0;
  async function change(delta){
    selected=(selected+delta+prints.length)%prints.length;
    const choice=prints[selected],token=++pending;
    const img=new Image();
    if(choice.src){
      img.className='alternate-ink';
      img.draggable=false;img.alt='';
      img.src=choice.src;
      try{await img.decode()}catch{
        if(pending===token)legend.textContent='Photograph unavailable. Try the next one.';
        return;
      }
    }
    if(pending!==token)return;
    frame.parentElement.querySelector('.alternate-ink')?.remove();
    if(choice.src)frame.before(img);
    alt.alt=choice.alt;
    legend.textContent=choice.caption;
  }
  frame.querySelector('.previous').onclick=()=>change(-1);
  frame.querySelector('.next').onclick=()=>change(1);
  next.onclick=e=>{
    const box=next.getBoundingClientRect();
    change(e.detail&&e.clientX<box.left+box.width/2-1?-1:1);
  };
  frame.addEventListener('keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    e.stopPropagation();e.preventDefault();
    change(e.key==='ArrowLeft'?-1:1);
  },{signal});
}

// The tucked photographs now open the collection on every spread.
;(()=>{
 const stack=$('.print-stack');
 for(const [i,image] of all('.print-stack .snapshot').entries())image.dataset.order=String(i);
 stack.onclick=()=>{if(!motion)openPhotos(true)};
 const sheet=$('#map'),insert=$('.survey-insert'),flap=$('.flap'),put=$('#putaway'),fold=$('#mapbtn');
 const survey=insert.querySelector('img');
 let jobs=[], token=0;
 function setOpen(open){
    root.classList.toggle('map-open',open);
    fold.setAttribute('aria-expanded',String(open));
    sheet.setAttribute('aria-hidden',String(!open));
    volume.inert=open;
    if(open){
      pauseFilms();
      sheet.scrollLeft=sheet.scrollWidth;
    }
 }
 async function showMap(open,instant=false){
    const id=++token;
    jobs.forEach(job=>job.cancel());jobs=[];
    if(open){
      const preview=fold.querySelector('img').dataset.art;
      const paint=url=>insert.style.setProperty('--map','url("'+url+'")');
      if(!survey.naturalWidth){
        paint(preview);
        survey.onload=()=>paint(survey.currentSrc);
        survey.onerror=()=>{survey.onerror=survey.onload=null;survey.src=preview};
        survey.src=survey.dataset.art;
      }
      setOpen(true);put.focus({preventScroll:true});
    }
    insert.classList.toggle('unfolding',!single && !instant && !reduce.matches && !!sheet.animate);
    if(!instant&&!reduce.matches&&sheet.animate){
      const opt={duration:single?310:780,fill:'both',easing:'cubic-bezier(.25,.7,.22,1)',direction:open?'normal':'reverse'};
      jobs=single?[sheet.animate([{opacity:0,transform:'translateY(6%)'},{opacity:1,transform:'none'}],opt)]:[
       insert.animate([
        {transform:'translate(-27%,47%) scale(.23) rotate(-5deg)',opacity:0},
        {transform:'translate(-24%,30%) scale(.43) rotate(-4deg)',opacity:1,offset:.2},
        {transform:'translate(4%,0%) scale(.965) rotate(1deg)',offset:.61},
        {transform:'rotate(-.55deg)'}],opt),
       flap.animate([{transform:'rotateY(-179deg)'},{transform:'rotateY(-174deg)',offset:.35},{transform:'rotateY(0deg)'}],opt)
      ];
      await Promise.allSettled(jobs.map(j=>j.finished));
      if(id!==token)return;
      jobs.forEach(job=>job.cancel());jobs=[];
    }
    insert.classList.remove('unfolding');
    if(!open){setOpen(false);if(!instant)fold.focus({preventScroll:true})}
 }
 fold.onclick=()=>showMap(true);
 put.onclick=()=>showMap(false);
 sheet.onclick=()=>{if(!single)showMap(false)};
 window.addEventListener('keydown',e=>{
   if(!root.classList.contains('map-open'))return;
   if(e.key==='Escape'){e.preventDefault();showMap(false)}
   else if(single&&['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();sheet.scrollBy({left:sheet.clientWidth*(e.key==='ArrowLeft'?-.65:.65),behavior:reduce.matches?'instant':'smooth'});
   }
 },{signal});
 const closeIfAway=()=>{if(root.classList.contains('map-open')&&camera.matches('.opening,.covering'))showMap(false,true)};
 const pageChange=new MutationObserver(closeIfAway);
 pageChange.observe(camera,{attributes:true,attributeFilter:['class']});
 signal.addEventListener('abort',()=>pageChange.disconnect(),{once:true});
 window.addEventListener('popstate',()=>{if(root.classList.contains('map-open'))showMap(false,true)},{signal});
})();

// Both folded copies open the same spread. Measure all motion in the viewer’s local space.
;(()=>{
 const tab=$('#egg-tab'),pocket=$('#egg-saved'),folder=$('#egg-fold'),paper=$('.egg-paper'),img=paper.querySelector('img');
 const deskCopy=$('#desk-insert'),print=deskCopy.querySelector('.slip-stack');
 const originalParent=folder.parentElement, originalNext=folder.nextElementSibling;
 let fromTable=false;
 const close=$('.fold-away'), enlarge=$('.enlarge'), other=$('.other-half');
 const page=$('#the-missing-pages'),stack=tab.querySelector('.slip-stack');
 const keepOnLeaf=page.classList.contains('five-leaf');
 // Only the exposed strip is a button once the sheet is stowed.
 const under=stack.cloneNode(true);
 under.querySelector('img').remove();
 pocket.append(under);
 let right=false, zoom=false, portrait=false;
 const render=(x,y)=>{
   portrait=folder.clientHeight>folder.clientWidth;
   folder.classList.toggle('upright',portrait);
   const w=paper.clientWidth,h=paper.clientHeight;
   const scale=portrait?2:1;
   const base=portrait?w*scale:Math.min(w,h*6189/3898);
   img.parentElement.style.width=Math.round(zoom?Math.max(base*1.75,portrait?1690:2220):base)+'px';
   paper.scrollLeft=zoom?x*img.offsetWidth-w/2:right?paper.scrollWidth:0;
   paper.scrollTop=zoom?y*img.offsetHeight-h/2:0;
   enlarge.setAttribute('aria-pressed',String(zoom));
   enlarge.textContent=zoom?'Reduce':'Enlarge';
   other.textContent=right?'Left page':'Right page';
 };
 const toggleZoom=(x,y)=>{
   if(!zoom)right=x>=.5;
   zoom=!zoom;
   render(x,y);
 };
 // Animate the same paper back to its place when the reader folds it.
 // Offsets come from the two live rectangles, including a scrolled handset page.
 let flight,jobs=[],transition=0,action=0,closing=false;
 const clearFlight=()=>{
   transition++;
   jobs.forEach(job=>job.cancel());jobs=[];
   flight?.remove();flight=null;
   folder.classList.remove('folding','stowing');
 };
 const measure=(node,area)=>{
   const r=node.getBoundingClientRect();
   const m=new DOMMatrixReadOnly(getComputedStyle(node).transform);
   return {x:r.left+r.width/2-area.left,y:r.top+r.height/2-area.top,
           angle:Math.atan2(m.b,m.a),width:node.offsetWidth};
 };
 const seat=area=>{
   const at=measure(fromTable?print:stack,area);
   if(fromTable)return at;
   // Phones can scroll the original place off the leaf while the insert
   // is tucked away. Bring it up over the visible page in that case.
   if(at.y<0||at.y>area.height)at.y=area.height*.68;
   return at;
 };
 // Clear the bottom of the cover before switching from the page to the desk.
 // Running the same path backwards draws the sheet out by its exposed edge.
 const tuck=async(pull=false)=>{
   if(reduce.matches||!folder.animate)return;
   const key=++transition;
   const area=camera.getBoundingClientRect(),src=seat(area),dst=measure(under,area);
   const h=stack.offsetHeight,w=src.width;
   if(!w||!dst.width)return;
   folder.classList.add('stowing');
   flight=stack.cloneNode(true);
   flight.classList.add('in-transit');
   flight.style.width=w+'px';
   camera.append(flight);
   const pose=(x,y,angle,scale)=>'translate('+(x-w/2)+'px,'+(y-h/2)+'px) rotate('+angle+'rad) scale('+scale+')';
   const scale=dst.width/w;
   const near=area.height+h*scale*.51+5;
   const frames=[
    {transform:pose(src.x,src.y,src.angle,1),easing:'cubic-bezier(.42,0,.67,.51)'},
    {transform:pose(dst.x,near,-.061,scale),offset:.60,easing:'cubic-bezier(.2,.65,.2,1)'},
    {transform:pose(dst.x,dst.y,dst.angle,scale)}
   ];
   const options={fill:'both',duration:pull?420:560,direction:pull?'reverse':'normal'};
   jobs=[flight.animate(frames,options),flight.animate([
      {zIndex:21},{zIndex:21,offset:.599},{zIndex:-1,offset:.60},{zIndex:-1}
   ],options)];
   await Promise.allSettled(jobs.map(a=>a.finished));
   if(key===transition)clearFlight();
 };
 const unfold=async(reverse=false)=>{
   if(reduce.matches||!folder.animate)return;
   const key=++transition;
   const to=img.getBoundingClientRect(),area=folder.getBoundingClientRect(),from=seat(area);
   if(!from.width||!to.width)return;
   const w=to.width,h=to.height;
   const initialX=from.x+area.left-to.left-w/4, initialY=from.y+area.top-to.top-.75*h;
   const lean=from.angle,scale=from.width*2/w;
   flight=document.createElement('div');
   flight.className='egg-flight';
   flight.setAttribute('aria-hidden','true');
   flight.innerHTML='<div class="fold-right"><i class="fold-shadow"></i></div>'+
     '<div class="fold-column"><div class="fold-center"></div>'+
     '<div class="fold-wing fold-top"><div class="fold-face"></div></div></div>';
   flight.querySelector('.fold-top').append(tab.querySelector('.slip-top').cloneNode(true));
   Object.assign(flight.style,{width:w+'px',height:h+'px',left:(to.left-area.left)+'px',top:(to.top-area.top)+'px'});
   const bitmap=img.complete && img.naturalWidth ? img.src : stack.querySelector('img').dataset.art;
   flight.style.setProperty('--sheet','url("'+bitmap+'")');
   folder.classList.add('folding');folder.append(flight);
   const run=(node,frames)=>{
     // Let both halves come into view on a phone before bringing a single
     // page close. Fold from the page the reader is actually looking at.
     if(portrait){
       frames.forEach((f,i)=>{f.offset=.705*(f.offset??(i?1:0))});
       if(node===flight){
         const fit=overview;
         const full=pose(center-w*fit/4,centerY+h*fit/4,0,fit);
         frames.at(-1).transform=full;
         frames.push({transform:full,offset:.78,easing:'cubic-bezier(.36,0,.22,1)'},{transform:pose(0,0,0,1),offset:1});
       }else frames.push({...frames.at(-1),offset:1});
     }
     const anim=node.animate(frames,{fill:'both',duration:portrait?(reverse?860:1180):(reverse?680:930),direction:reverse?'reverse':'normal'});
     jobs.push(anim);
   };
   const rise='cubic-bezier(.28,.72,.25,1)',hinge='cubic-bezier(.35,.05,.19,.98)';
   const pose=(x,y,angle,sc)=>'translate('+x+'px,'+y+'px) rotate('+angle+'rad) scale('+sc+')';
   const center=area.width/2-(to.left-area.left)-w/4;
   const centerY=area.height/2-(to.top-area.top)-.75*h;
   const overview=Math.min(1,area.width*.985/w,area.height*.985/h);
   run(folder,[{backgroundColor:'rgba(23,17,9,0)'},{backgroundColor:'rgba(23,17,9,.85)',offset:.95},{backgroundColor:'rgba(23,17,9,.85)'}]);
   run(flight,[
    {transform:pose(initialX,initialY,lean,scale),easing:rise},
    {transform:pose(center-w*overview*.095,centerY+h*overview*.2,-.032,.82*overview),offset:.4,easing:rise},
    {transform:pose(center-w*overview*.15,centerY+h*overview*.225,-.014,.9*overview),offset:.62,easing:hinge},
    {transform:pose(0,0,0,1)}
   ]);
   const wing=(cls,axis,deg,start,stop)=>{
     const closed='rotate'+axis+'('+deg+'deg)',open='rotate'+axis+'(0deg)';
     const node=flight.querySelector(cls);
     run(node,[{transform:closed},{transform:closed,offset:start,easing:hinge},{transform:open,offset:stop},{transform:open}]);
     // WebKit sometimes composites a clipped reverse through its front.
     // Switch the masks at the edge-on instant of this hinge's easing curve.
     const edge=start+(stop-start)*.322;
     const mask=(el,from,to)=>run(el,[{opacity:from},{opacity:from,offset:edge-.002},{opacity:to,offset:edge+.002},{opacity:to}]);
     if(axis==='Y')mask(node,0,1);
     else{
       mask(node.querySelector('.fold-face'),0,1);
       mask(node.querySelector('.slip-top'),1,0);
     }
   };
   wing('.fold-top','X',-179.85,.20,.625);
   wing('.fold-right','Y',180,.55,.965);
   run(flight.querySelector('.fold-shadow'),[{opacity:1},{opacity:.8,offset:.71},{opacity:0,offset:.99},{opacity:0}]);
   await Promise.allSettled(jobs.map(a=>a.finished));
   if(key===transition)clearFlight();
 };
 let trigger,dismissing=false;
 const retry=$('.insert-retry');
 const feedback=$('.insert-failed');
 let imageUrl=img.dataset.spreadSrc;
 function requestImage(){
   feedback.hidden=true;
   folder.classList.remove('insert-error');
   img.src=imageUrl;
 }
 img.addEventListener('error',()=>{
   if(folder.hidden || !img.hasAttribute('src'))return;
   clearFlight();
   folder.classList.add('insert-error');
   feedback.hidden=false;
   close.focus({preventScroll:true});
 },{signal});
 retry.onclick=()=>{
   const url=new URL(img.dataset.spreadSrc,location.href);
   url.searchParams.set('retry',String(Date.now()));
   imageUrl=url.href;
   close.focus({preventScroll:true});
   requestImage();
 };
 function originMatches(){
   return fromTable ? atTable && (!location.hash || location.hash==='#table') :
     !atTable && page.classList.contains('show') && spreadAt(fromHash()).includes(leaves.indexOf(page));
 }
 async function open(source,remember=true){
   if(!folder.hidden || zoomingTable || motion || (source!==deskCopy && !page.classList.contains('show')))return;
   const id=++action;
   fromTable=source===deskCopy;
   trigger=source;
   dismissing=false;
   if(!fromTable && current!==leaves.indexOf(page)){
     current=leaves.indexOf(page);
     place(current);
   }
   if(remember)try{history.pushState({...history.state,rrInsert:fromTable?'table':'book'},'',location.href)}catch{}
   pauseFilms();
   if(fromTable){
     root.append(folder);
     table.inert=true;
   }else volume.inert=true;
   folder.classList.toggle('from-table',fromTable);
   trigger.setAttribute('aria-expanded','true');
   root.classList.add('insert-open');
   folder.hidden=false;
   const miniature=stack.querySelector('img').dataset.art;
   img.parentElement.style.background='center / cover no-repeat url("'+miniature+'")';
   requestImage();
   close.focus({preventScroll:true});
   zoom=false;right=folder.clientHeight>folder.clientWidth;closing=false;
   render();
   if(!remember)return;
   if(source===pocket)await tuck(true);
   if(id!==action || !feedback.hidden)return;
   await unfold();
   if(id===action)close.focus({preventScroll:true});
 }
 async function hide(focus=true){
   if(folder.hidden||closing&&focus)return;
   const id=++action;
   closing=true;
   const skip=!!flight||!focus||!feedback.hidden;
   clearFlight();
   if(!skip){
     zoom=false;render();
     await unfold(true);
     if(id!==action)return;
     if(!fromTable && !keepOnLeaf)await tuck();
     if(id!==action)return;
   }
   folder.hidden=true;
   feedback.hidden=true;
   folder.classList.remove('insert-error');
   img.removeAttribute('src');
   img.parentElement.style.background='';
   trigger.setAttribute('aria-expanded','false');
   if(fromTable){
     originalParent.insertBefore(folder,originalNext);
     folder.classList.remove('from-table');
     table.inert=false;
   }else{
     volume.inert=false;
     if(focus && !keepOnLeaf)root.classList.add('stowed');
   }
   root.classList.remove('insert-open');
   closing=false;
   if(focus)(fromTable?deskCopy:keepOnLeaf?tab:pocket).focus({preventScroll:true});
   fromTable=false;
 }
 const dismiss=()=>{
   if(folder.hidden||closing||dismissing)return;
   dismissing=true;
   if(history.state?.rrInsert){history.back();return}
   hide();
 };
 for(const src of [deskCopy,pocket,tab])src.onclick=()=>open(src);
 close.onclick=dismiss;
 enlarge.onclick=()=>toggleZoom(portrait?(right ? .75 : .25):.5,.5);
 other.onclick=()=>{right=!right;zoom=false;render()};
 img.onclick=e=>{
   const r=img.getBoundingClientRect();
   toggleZoom((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
 };
 paper.onscroll=()=>{
   if(!portrait||zoom)return;
   right=paper.scrollLeft>paper.clientWidth*.5;
   other.textContent=right?'Left page':'Right page';
 };
 window.addEventListener('keydown',e=>{
   if(folder.hidden)return;
   if(e.key==='Escape'){e.preventDefault();dismiss()}
   else if(e.key==='Tab'){
     const stops=[paper,retry,other,enlarge,folder.querySelector('.egg-download'),close].filter(el=>el.getClientRects().length && getComputedStyle(el).visibility!=='hidden');
     if(stops.length && (e.shiftKey?e.target===stops[0]:e.target===stops.at(-1))){
       e.preventDefault();(e.shiftKey?stops.at(-1):stops[0]).focus({preventScroll:true});
     }
   }
   else if(flight||!feedback.hidden)return;
   else if(e.key.startsWith('Arrow')){
     e.preventDefault();
     if(zoom)paper.scrollBy((e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*110,(e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0)*110);
     else if(portrait){right=e.key==='ArrowRight';render()}
   }else if(e.target===paper&&(e.key==='Enter'||e.key===' ')){e.preventDefault();enlarge.click()}
 },{signal});
 function restoreInsert(where){
   if(!where)return;
   if(closing)hide(false);
   if(where==='table'&&atTable)open(deskCopy,false);
   if(where==='book'&&page.classList.contains('show'))open(root.classList.contains('stowed')?pocket:tab,false);
 }
 window.addEventListener('popstate',e=>{
   if(e.state?.rrInsert)restoreInsert(e.state.rrInsert);
   else if(!folder.hidden)hide(originMatches());
 },{signal});
 queueMicrotask(()=>{if(!signal.aborted)restoreInsert(history.state?.rrInsert)});

 const sizePocket=()=>root.classList.toggle('tight-pocket',camera.clientWidth<1100);
 const resize=new ResizeObserver(()=>{
   sizePocket();
   if(!folder.hidden){
     const changing=!!flight;
     if(changing){++action;clearFlight()}
     if(closing){if(!fromTable && !keepOnLeaf)root.classList.add('stowed');hide(false);return}
     zoom=false;render();
     if(changing)close.focus({preventScroll:true});
   }
 });
 sizePocket();resize.observe(camera);resize.observe(root);
 const watch=new MutationObserver(()=>{if(!fromTable&&!page.classList.contains('show'))hide(false)});
 watch.observe(page,{attributes:true,attributeFilter:['class']});
 signal.addEventListener('abort',()=>{resize.disconnect();watch.disconnect();clearFlight()},{once:true});
})();

const table=$('.table-scene'), tableBook=$('.table-book');
const stillLife=$('.still-life'), portraitTable=matchMedia('(max-aspect-ratio:4/5)');
// Measure attachment points in the flat lay so each cord joins the
// product to its eyelet at both portrait and landscape breakpoints.
function layCords(){
  if(table.hidden)return;
  const stage=stillLife.getBoundingClientRect(),unit=stage.width/100;
  // Read each rectangle once, even when tracing all six corners of a ticket.
  function projection(el){
    const r=el.getBoundingClientRect(),style=getComputedStyle(el);
    const w=parseFloat(style.width),h=parseFloat(style.height);
    const a=new DOMMatrix(style.transform);
    if(el.classList.contains('price'))a.preMultiplySelf(new DOMMatrix(getComputedStyle(el.parentElement).transform));
    const cx=r.x+r.width/2-stage.x,cy=r.y+r.height/2-stage.y;
    return (u,v)=>{
      const x=(u-.5)*w,y=(v-.5)*h;
      return [cx+a.a*x+a.c*y,cy+a.b*x+a.d*y];
    };
  }
  const path=[],tips=[];
  const engineTie=portraitTable.matches?['engine',.875,.862]:['engine',.835,.89];
  for(const [name,u,v] of [engineTie,['gauge',.235,.906],['probe',.56,.023]]){
    const item=$('.gear.'+name);if(item.classList.contains('missing'))continue;
    const ticket=projection(item.querySelector('.price'));
    const [x,y]=projection(item)(u,v),[ex,ey]=ticket(.096,.5);
    // Project the chamfered end of the ticket into the same coordinate space.
    // Everywhere else the cord stays beneath the photographed objects.
    tips.push('M'+[[0,.25],[.09,0],[.24,0],[.24,1],[.09,1],[0,.75]].map(([a,b])=>ticket(a,b).join(' ')).join(' L')+' Z');
    const l=Math.hypot(ex-x,ey-y)*.22;
    path.push('M'+x+' '+y+' C'+(x-l*.3)+' '+(y+l*1.7)+' '+(ex-l*1.9)+' '+(ey-l*.85)+' '+ex+' '+ey+
     ' C'+(ex-l*1.55)+' '+(ey-l*.7)+' '+(x+l*.85)+' '+(y+l*1.05)+' '+x+' '+y);
  }
  for(const svg of stillLife.querySelectorAll('.twine,.eyelets'))svg.setAttribute('viewBox','0 0 '+stage.width+' '+stage.height);
  $('#ticket-tips').setAttribute('d',tips.join(' '));
  $('#loops').setAttribute('d',path.join(' '));
  stillLife.style.setProperty('--thread',Math.min(1.7,Math.max(.68,unit/10)));
}
const tableObserver=new ResizeObserver(layCords);
tableObserver.observe(stillLife);
signal.addEventListener('abort',()=>tableObserver.disconnect(),{once:true});
const readingParts=[$('.rr-head'),grid,desk,$('.stepper')];
function tableControls(on){
  atTable=on;
  table.hidden=!on;
  root.classList.toggle('at-table',on);
  readingParts.forEach(el=>el.inert=on);
}
async function approach(inward){
  if(reduce.matches||!binding.animate)return;
  // The hinge is at the centre of the camera. Move the reader's real
  // binding from the little book's spine, so only one cover ever renders.
  const start=tableBook.getBoundingClientRect(),frame=camera.getBoundingClientRect();
  const size=getComputedStyle(tableBook),local=getComputedStyle(camera);
  const planeScale=frame.width/parseFloat(local.width);
  const w=parseFloat(size.width),h=parseFloat(size.height);
  const angle=parseFloat(size.getPropertyValue('--angle')),rad=angle*Math.PI/180;
  const dx=(start.left+start.width/2-w*Math.cos(rad)/2-frame.left-frame.width/2)/planeScale;
  const dy=(start.top+start.height/2-w*Math.sin(rad)/2-frame.top-frame.height/2)/planeScale;
  const origin='translate('+dx+'px,'+dy+'px) rotateZ('+angle+'deg) scale('+(2*w/frame.width)+','+(h/frame.height)+')';
  const target=getComputedStyle(binding).transform;
  const opt={duration:inward?780:580,easing:'cubic-bezier(.42,0,.21,1)',fill:'both',direction:inward?'normal':'reverse'};
  root.classList.add('handling-book');
  const jobs=[
   binding.animate([{transform:origin},{transform:origin,offset:.30},{transform:target}],opt),
   table.animate([{opacity:1},{opacity:1,offset:.82},{opacity:0}],opt),
  ];
  for(const node of table.querySelectorAll('.pick-up,.admission,#desk-insert,.shop-head,.gear,.twine,.eyelets,.buy-set,.contact-prints,.little-book')){
   jobs.push(node.animate([{opacity:1},{opacity:0,offset:.30},{opacity:0}],opt))
  }
  await Promise.allSettled(jobs.map(job=>job.finished));
  for(const job of jobs)job.cancel();
  root.classList.remove('handling-book');
}
let enlarging;
function loadCover(){
  const img=board.querySelector('img');
  if(!img||navigator.connection?.saveData)return;
  const pixels=Math.ceil(Math.min(single?innerWidth*.96:innerWidth*.48,innerHeight*.69));
  const size=pixels+'px';
  if(pixels<=0||img.sizes===size||enlarging?.sizes===size)return;
  const larger=enlarging=new Image();
  larger.fetchPriority='low';
  larger.sizes=size;
  larger.srcset=img.srcset;
  larger.decode().then(()=>{
    if(!signal.aborted&&enlarging===larger)img.sizes=size;
  }).catch(()=>{}).finally(()=>{if(enlarging===larger)enlarging=null});
}
function primeOpening() {
  loadCover();
  still(binding.dataset.front,'high');
  if(single)return;
  const portrait = leaves[1].querySelector('.title-plate img');
  if (portrait) {
    portrait.fetchPriority='high';
    loadPlate(portrait);
  }
  still(binding.dataset.paper,'high');
}
tableBook.addEventListener('pointerdown',primeOpening,{signal,passive:true});
tableBook.addEventListener('focus',()=>{if(!navigator.connection?.saveData)primeOpening()},{signal});

async function hideTable(motion=true){
  if(!atTable || zoomingTable)return;
  zoomingTable=true;
  primeOpening();
  root.classList.add('book-ready');
  prepareArt(spreadAt(0));
  if(motion)await approach(true);
  tableControls(false);
  zoomingTable=false;
  if(motion){
    try { history.replaceState({...history.state,rrTable:true,rrBookDepth:0,rrPage:0},'',location.href) } catch {}
    recordPanel=true;
    place(0);
    board.focus({preventScroll:true});
  }
}
let returningToTable=false;
async function showTable(motion=true,animate=motion){
  if(rear)animate=false;
  if(atTable||zoomingTable)return;
  const depth = motion && history.state?.rrBookDepth;
  if (depth>0 && depth<history.length) {
    returningToTable=true;
    history.go(-depth);
    return;
  }
  quiet();
  if(panel||current!==0||!intro||intro.progress||intro.loading||intro.direction){
   openBook(0);
   closeBook();
  }
  closeNav();
  tableControls(true);
  place(0);
  zoomingTable=true;
  if(animate)await approach(false);
  zoomingTable=false;
  tableBook.focus({preventScroll:true});
}
tableBook.onclick=()=>hideTable();
$('.return-table').onclick=()=>showTable();
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||root.classList.contains('insert-open')||e.ctrlKey||e.altKey||e.metaKey||zoomingTable||!photos.hidden||!counter.hidden||!cookbook.hidden)return;
 if(atTable && (e.key==='ArrowRight'||e.key==='PageDown')){e.preventDefault();hideTable()}
 else if(!atTable&&idle()&&e.key==='Escape'&&intro&&!intro.direction){e.preventDefault();showTable()}
},{signal});
tableControls(startAtTable && !panel);


// Production photos and the book's page index are independent. Keep just
// one history entry per visit, including when a photo link is shared.
const photos=$('#photographs'), pile=$('.contact-prints'), print=$('.advance-print'),
  selectSet=$('.choose-set select'), nearby=$('.nearby-prints'), portrait=matchMedia('(orientation:portrait)');
const printGrid=$('#print-grid'), gridButton=$('.all-prints'), exitPhotos=$('.to-table');
const negatives=[];
for(const [name,items] of JSON.parse($('#stills').textContent)){
  const start=negatives.length;
  selectSet.add(new Option(name,String(start)));
  for(const [src,by,thumb,w,h,mobile] of items)negatives.push({src,by,thumb,w,h,mobile,name,start});
}
const countPhotos=negatives.length;
const wrapPhoto=i=>(i%countPhotos+countPhotos)%countPhotos;
let photoIndex=0,photoRequest=0,refineTimer=0,peekTimer=0,photoDirection=1;
const compactNetwork=()=>navigator.connection?.saveData||/^(?:slow-)?2g$/.test(navigator.connection?.effectiveType);
const maxAhead=3,copyLimit=1+2*maxAhead;
const photoCopies=new Map(),smallPrints=new Map(),cardLinks=new Map();
const fault=$('.photo-error'),retryPrint=$('.rr-photo-retry');
function photoSource(i){
  const t=negatives[i];
  const box=(i===0||photos.hidden?root:print).getBoundingClientRect();
  const scale=Math.min(box.width/t.w,box.height/t.h,1);
  const density=box.width>=680?Math.min(1.6,devicePixelRatio||1):1;
  const needOriginal=scale*density*Math.max(t.w/896,t.h/1080)>1.04;
  const zoom=window.visualViewport?.scale||1;
  return !t.mobile||zoom>1.15||(!compactNetwork()&&needOriginal)?t.src:t.mobile;
}
function surface(cache,url,priority,limit){
  let node=cache.get(url);
  if(node&&node.complete&&!node.naturalWidth){cache.delete(url);node=null}
  if(node){
    if(priority==='high')node.fetchPriority=priority;
    cache.delete(url);
  }else{
    node=new Image();
    node.decoding='async';
    node.draggable=false;
    node.fetchPriority=priority;
    node.src=url;
  }
  cache.set(url,node);
  while(cache.size>limit){
    const key=cache.keys().next().value,old=cache.get(key);
    cache.delete(key);
    if(!old.isConnected&&!old.complete)old.removeAttribute('src');
  }
  return node;
}
function proofOf(i,priority='low'){
  return surface(smallPrints,negatives[i].thumb,priority,12);
}
function fullOf(i,priority='low',url=photoSource(i)){
  if(photoCopies.size>=copyLimit&&!photoCopies.has(url)){
    for(const [key,item] of photoCopies){
      const offset=wrapPhoto(Number(item.dataset.frame)-photoIndex);
      if(item.complete&&Math.min(offset,countPhotos-offset)>maxAhead){
        photoCopies.delete(key);
        break;
      }
    }
  }
  const img=surface(photoCopies,url,priority,copyLimit);
  img.dataset.frame=String(i);
  return img;
}
function decoded(node){
  if(node.complete&&node.naturalWidth)return Promise.resolve(node);
  return node.decode().catch(e=>{
    if(!node.complete||!node.naturalWidth)throw e;
  }).then(()=>node);
}
function showNeighbors(){
  if(photos.hidden||!printGrid.hidden||!portrait.matches){nearby.replaceChildren();cardLinks.clear();return}
  const first=Math.max(0,Math.min(photoIndex-2,countPhotos-5));
  for(const [n,button] of cardLinks)if(n<first||n>=first+5){button.remove();cardLinks.delete(n)}
  for(let i=first;i<Math.min(first+5,countPhotos);i++){
    let b=cardLinks.get(i);
    if(!b){
      b=document.createElement('button');b.type='button';
      b.setAttribute('aria-label','View photograph '+(i+1)+' · '+negatives[i].name);
      b.onclick=()=>inspectPhoto(i);
      b.append(chip(i));
      cardLinks.set(i,b);
      nearby.insertBefore(b,nearby.children[i-first]||null);
    }
    b.setAttribute('aria-current',String(i===photoIndex));
  }
}
function chip(i){
  const {w,h,thumb}=negatives[i],node=new Image(w,h);
  node.alt='';node.draggable=false;node.decoding='async';node.fetchPriority='low';
  node.onerror=()=>{node.onerror=null;node.classList.add('lost-print');node.alt=String(i+1)};
  node.src=thumb;
  return node;
}
const observePrints=new IntersectionObserver(entries=>{
 for(const entry of entries){
   const b=entry.target;
   if(!entry.isIntersecting||photos.hidden||printGrid.hidden||b.childElementCount)continue;
   observePrints.unobserve(b);
   b.append(chip(Number(b.dataset.frame)));
 }
},{root:printGrid,rootMargin:'215px 0px'});
let lookaheadId=0;
function lookaheadCount(){
  if(document.hidden||compactNetwork()||navigator.onLine===false)return 0;
  return navigator.connection?.effectiveType==='3g'?2:maxAhead;
}
function upcoming(){
  return Array.from({length:Math.min(lookaheadCount(),countPhotos-1)},(_,n)=>{
    const i=wrapPhoto(photoIndex+(n+1)*photoDirection);
    return [i,photoSource(i)];
  });
}
function cancelDistant(keep=[]){
  for(const [url,img] of photoCopies){
    if(img.complete||img.isConnected||keep.includes(url))continue;
    photoCopies.delete(url);
    img.removeAttribute('src');
  }
}
function prepareNextPhotos(immediate=false){
  const request=photoRequest,id=++lookaheadId;
  clearTimeout(peekTimer);
  if(!activePrint(request)||print.hasAttribute('aria-busy')||!fault.hidden)return;
  const queue=upcoming();
  cancelDistant(queue.map(([,url])=>url));
  if(!queue.length)return;
  peekTimer=setTimeout(async()=>{
    for(const [index,url] of queue){
      if(id!==lookaheadId||!activePrint(request)||!lookaheadCount())return;
      const image=fullOf(index,'low',url);
      try{await decoded(image)}catch{
        if(photoCopies.get(url)===image)photoCopies.delete(url);
      }
    }
  },immediate?0:65);
}
function refreshPhotos(){prepareNextPhotos()}
document.addEventListener('visibilitychange',refreshPhotos,{signal});
window.addEventListener('offline',refreshPhotos,{signal});
window.addEventListener('online',refreshPhotos,{signal});
navigator.connection?.addEventListener?.('change',refreshPhotos,{signal});
function stopPrint(){
 photoRequest++;
 clearTimeout(refineTimer);clearTimeout(peekTimer);
 print.removeAttribute('aria-busy');
}
function activePrint(request){
 return request===photoRequest&&!photos.hidden&&printGrid.hidden&&!signal.aborted;
}
function disposeGallery(){
 clearTimeout(addressTimer);clearTimeout(photoResize);
 stopPrint();observePrints.disconnect();
 for(const node of [...photoCopies.values(),...smallPrints.values()])if(!node.complete)node.removeAttribute('src');
 photoCopies.clear();smallPrints.clear();cardLinks.clear();
 nearby.replaceChildren();print.replaceChildren();delete print.dataset.frame;
}
signal.addEventListener('abort',disposeGallery,{once:true});
portrait.addEventListener('change',showNeighbors,{signal});
function primePile(){
  if(signal.aborted||document.hidden||!atTable||table.inert||zoomingTable||!photos.hidden||photoRequest)return;
  if(!countPhotos||compactNetwork()||navigator.onLine===false||root.querySelector('dialog[open]'))return;
  const cover=tableBook.querySelector('img');
  if(cover&&!cover.complete){
    cover.addEventListener('load',primePile,{once:true,signal});
    return;
  }
  fullOf(0,'low').decode().catch(()=>{});
}
function warmAlbum(){
 if(compactNetwork()||!photos.hidden)return;
 proofOf(photoIndex);proofOf(wrapPhoto(photoIndex+1));
}
for(const source of [pile,$('.print-stack')].filter(Boolean)){
  source.addEventListener('pointerdown',()=>{
    if(!compactNetwork()&&photos.hidden){
      fullOf(photoIndex,'high');
      warmAlbum();
    }
  },{signal,passive:true});
  source.addEventListener('focus',warmAlbum,{signal});
  source.addEventListener('pointerenter',warmAlbum,{signal,passive:true});
}

let gridScroll=0;
const thumbnails=[];
function buildPrintGrid(){
  if(thumbnails.length)return;
  let row;
  for(const [i,{name,start,thumb,w,h}] of negatives.entries()){
    if(i===start){
      const heading=document.createElement('h2');
      heading.textContent=name;
      row=document.createElement('div');
      row.className='print-row';
      printGrid.append(heading,row);
    }
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label',name+', photograph '+(i+1));
    button.style.setProperty('--ratio',w/h);
    button.dataset.frame=String(i);
    observePrints.observe(button);
    button.onclick=()=>inspectPhoto(i);
    thumbnails.push(button);
    row.append(button);
  }
}
function toggleSheet(open){
  if(open===!printGrid.hidden)return;
  if(!open)gridScroll=printGrid.scrollTop;
  printGrid.hidden=$('.album-total').hidden=!open;
  for(const el of all('.print-stage,.print-controls,.nearby-prints,.choose-set'))el.hidden=open;
  gridButton.setAttribute('aria-expanded',String(open));
  gridButton.querySelector('span').textContent=open?(photos.dataset.single||'Single photo'):(photos.dataset.all||'All photos');
}
// WebKit throttles history updates. Let the photograph change on every input,
// but group URL updates during rapid swipes so Back and share links keep working.
let addressTimer=0,addressAt=-Infinity;
function photoAddress(){
  clearTimeout(addressTimer);
  if(photos.hidden||signal.aborted)return;
  const hash='#photos/'+(printGrid.hidden?photoIndex+1:'all');
  if(location.hash===hash&&history.state?.rrPrint===photoIndex)return;
  const wait=420-(performance.now()-addressAt);
  if(wait>0){
    addressTimer=setTimeout(photoAddress,Math.ceil(wait)+1);
    return;
  }
  try{
    history.replaceState({...history.state,rrPrint:photoIndex},'',hash);
    addressAt=performance.now();
  }catch{}
}

function showAllPhotos(){
  stopPrint();
  cancelDistant();
  buildPrintGrid();
  $('.album-total').textContent=countPhotos+' photos';
  printGrid.querySelector('[aria-current]')?.removeAttribute('aria-current');
  const selected=thumbnails[photoIndex];
  selected.setAttribute('aria-current','true');
  toggleSheet(true);
  photoAddress();
  printGrid.scrollTop=gridScroll;
  const box=printGrid.getBoundingClientRect(),target=selected.getBoundingClientRect();
  if(target.top<box.top||target.bottom>box.bottom)
    printGrid.scrollTop+=target.top-box.top+(target.height-box.height)/2;
  selected.focus({preventScroll:true});
}
function inspectPhoto(i){
  showPrint(i);
  print.focus({preventScroll:true});
}
function showPrint(n){
  const opening=!print.hasAttribute('data-frame');
  const previous=photoIndex,wasGrid=!printGrid.hidden,pressed=print.hasAttribute('aria-busy');
  stopPrint();
  toggleSheet(false);
  const i=photoIndex=wrapPhoto(n),request=photoRequest;
  if(opening||wasGrid)photoDirection=1;
  else if(previous!==i)photoDirection=i===wrapPhoto(previous-1)?-1:1;
  const {start,name,w,h,src,mobile}=negatives[i];
  const url=photoSource(i),cached=photoCopies.get(url);
  cancelDistant([url,...upcoming().map(([,next])=>next)]);
  selectSet.value=String(start);
  $('.print-count').textContent=(i+1)+' / '+countPhotos;
  fault.hidden=true;
  print.setAttribute('aria-busy','true');
  print.dataset.frame=String(i);
  photoAddress();
  let sharp=false;
  const direction=photoDirection;
  const placePhoto=(img,final)=>{
    if(!activePrint(request)||sharp)return;
    img.alt=name+', behind the scenes, photograph '+(i+1);
    img.dataset.frame=String(i);
    img.classList.toggle('proof',!final);
    print.style.setProperty('--ratio',String(w/h));
    print.style.setProperty('--max-print',w+'px');
    if(print.firstElementChild!==img)print.replaceChildren(img);
    if(final){
      sharp=true;
      print.removeAttribute('aria-busy');
      fault.hidden=true;
      prepareNextPhotos(opening);
    }
  };
  if(cached?.complete&&cached.naturalWidth)placePhoto(fullOf(i,'high',url),true);
  else{
    const low=proofOf(i,'high');
    if(low.complete&&low.naturalWidth)placePhoto(low,false);
    else{
      if(print.firstElementChild?.dataset.frame!==String(i))print.replaceChildren();
      decoded(low).then(img=>placePhoto(img,false)).catch(()=>{});
    }
  }
  async function refine(){
    if(!activePrint(request))return;
    const candidates=[...new Set([url,url===src?mobile:src].filter(Boolean))];
    for(const path of candidates){
      const full=fullOf(i,'high',path);
      try{
        await decoded(full);
        if(!activePrint(request))return;
        placePhoto(full,true);
        return;
      }catch{
        if(!activePrint(request))return;
        if(photoCopies.get(path)===full)photoCopies.delete(path);
      }
    }
    if(!activePrint(request))return;
    fault.hidden=false;
    print.removeAttribute('aria-busy');
  }
  if(!sharp){
    if(pressed&&!cached&&!wasGrid)refineTimer=setTimeout(refine,95);
    else refine();
  }
  if(!compactNetwork()){
    proofOf(wrapPhoto(i+direction),'auto');
    proofOf(wrapPhoto(i+direction*2));
    proofOf(wrapPhoto(i-direction));
  }
  showNeighbors();
}
if(retryPrint)retryPrint.onclick=()=>{showPrint(photoIndex);print.focus({preventScroll:true})};
let photoResize;
function sizePrint(){
 clearTimeout(photoResize);
 if(photos.hidden||!printGrid.hidden)return;
 photoResize=setTimeout(()=>{
   if(!activePrint(photoRequest)||print.hasAttribute('aria-busy'))return;
   if(print.firstElementChild?.getAttribute('src')!==photoSource(photoIndex))showPrint(photoIndex);
   else prepareNextPhotos();
 },220);
}
window.addEventListener('resize',sizePrint,{signal,passive:true});
window.visualViewport?.addEventListener('resize',sizePrint,{signal,passive:true});

function openPhotos(startVisit=true){
  if(zoomingTable)return;
  const fromBook=!atTable && (startVisit||history.state?.rrBook);
  if(startVisit){
    try{history.pushState({rrPhotos:true,rrBook:fromBook},'','#photos/'+(photoIndex+1))}catch{}
  }
  if(fromBook){
    pauseFilms();
    readingParts.forEach(el=>el.inert=true);
  }else{
    if(!atTable)showTable(false);
    table.inert=true;
    table.hidden=true;
  }
  const label=fromBook?'Back to the book':'Back to the table';
  exitPhotos.setAttribute('aria-label',label);
  exitPhotos.querySelector('.back-text').textContent=photos.dataset.back||'Back';
  photos.toggleAttribute('data-from-book',!!fromBook);
  root.classList.add('viewing-prints');
  photos.hidden=false;
  const route=location.hash.split('/')[1];
  if(route==='all'){
    photoIndex=wrapPhoto(history.state?.rrPrint||0);
    showAllPhotos();
  }else inspectPhoto(+route>=1&&+route<=countPhotos?+route-1:startVisit?photoIndex:0);
}
function closePhotos(fromButton=true){
  if(photos.hidden)return;
  if(fromButton&&history.state?.rrPhotos){history.back();return}
  disposeGallery();
  toggleSheet(false);
  printGrid.replaceChildren();thumbnails.length=0;
  photos.hidden=true;
  root.classList.remove('viewing-prints');
  if(photos.hasAttribute('data-from-book')){
    readingParts.forEach(el=>el.inert=false);
    if(fromButton)place(current);
    $('.print-stack').focus({preventScroll:true});
    return;
  }
  table.inert=false;
  table.hidden=false;
  if(fromButton){
    const url=new URL(location.href);
    url.hash='';
    try{history.replaceState({rrPage:0,rrArticle:false},'',url)}catch{}
  }
  pile.focus({preventScroll:true});
}
pile.onclick=()=>openPhotos();
exitPhotos.onclick=()=>closePhotos();
gridButton.onclick=()=>printGrid.hidden?showAllPhotos():inspectPhoto(photoIndex);
$('.next-print').onclick=()=>showPrint(photoIndex+1);
$('.prev-print').onclick=()=>showPrint(photoIndex-1);
selectSet.onchange=()=>{showPrint(Number(selectSet.value));print.focus({preventScroll:true})};
let finger=null,dragged=false;
print.addEventListener('pointerdown',e=>{
  if(e.isPrimary){finger=[e.clientX,e.clientY];dragged=false}
},{signal});
print.addEventListener('pointercancel',()=>{finger=null},{signal});
print.addEventListener('pointerup',e=>{
  if(!finger||!e.isPrimary)return;
  const dx=e.clientX-finger[0],dy=e.clientY-finger[1];
  finger=null;
  if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.4){
    dragged=true;
    showPrint(photoIndex+(dx<0?1:-1));
  }
},{signal});
function photoStep(e){
  const rect=print.getBoundingClientRect();
  return e.clientX<rect.left+rect.width/2-1?-1:1;
}
print.onpointermove=e=>{
  if(e.pointerType==='mouse')print.style.cursor=photoStep(e)<0?'w-resize':'e-resize';
};
print.onclick=e=>{
  if(!dragged||!e.detail)showPrint(photoIndex+(e.detail?photoStep(e):1));
  dragged=false;
};
window.addEventListener('keydown',e=>{
  if(photos.hidden||e.ctrlKey||e.metaKey||e.altKey||e.target===selectSet)return;
  if(!printGrid.hidden){
    const i=thumbnails.indexOf(e.target);
    if(e.key==='Escape')inspectPhoto(photoIndex);
    else if(i>=0&&e.key==='ArrowLeft')thumbnails[wrapPhoto(i-1)].focus();
    else if(i>=0&&e.key==='ArrowRight')thumbnails[wrapPhoto(i+1)].focus();
    else if(i>=0&&e.key==='Home')thumbnails[0].focus();
    else if(i>=0&&e.key==='End')thumbnails[countPhotos-1].focus();
    else return;
    e.preventDefault();
    return;
  }
  switch(e.key){
   case 'Escape':closePhotos();break;
   case 'ArrowRight':case 'PageDown':showPrint(photoIndex+1);break;
   case 'ArrowLeft':case 'PageUp':showPrint(photoIndex-1);break;
   case 'Home':showPrint(0);break;
   case 'End':showPrint(countPhotos-1);break;
   default:return;
  }
  e.preventDefault();
},{signal});
if(photoRoute())openPhotos(false);

// Keep the handbills on the desk while readers consult the fitting instructions.
const counter=$('.counter');
const {syncCounter} = (() => {
  const products=JSON.parse($('#stock-list').textContent);
  const options={
    engine:['Engine dial','Fahrenheit °F','Celsius °C'],
    gauge:['Gauge mount','Heat Deflector','Heat Shield'],
    probe:['Probe kit','With charging case','With WiFi Booster']
  };
  const fitGuides={
    engine:'https://combustioninc.gorgias.help/en-US/fitment-guide-combustion-engine-7991513',
    gauge:'https://combustioninc.gorgias.help/en-US/will-it-fit-fitment-guide-for-the-giant-grill-gauge-1801472'
  };
  const catalogue={
    engine:{
      title:'Combustion Engine',
      pitch:'A man who’ll get up at two in the mornin’ to tend a fire is entitled to my admiration. I’d sooner he had my Engine.',
      facts:[
        ['Heat control','Set the dial and the fan feeds the coals just enough air to hold the temperature.'],
        ['Runtime','24+ hours per charge.'],
        ['Fit','Mounts available for most charcoal grills and smokers. Big Green Egg mount sold separately.','engine'],
        ['Auto mode','Requires a Giant Grill Gauge or Predictive Thermometer, sold separately.']
      ]
    },
    gauge:{
      title:'Giant Grill Gauge',
      pitch:'I could’ve moved my chair a little closer to the smoker so’s I could read the dial. But I was partial to the shade, so I made the dial considerably larger.',
      facts:[
        ['Display','The large dial measures temperatures up to 1,000°F and pops off its magnetic mount.'],
        ['WiFi','Check the smoker and up to four Predictive Thermometers on your phone from anywhere.'],
        ['Fit','Mounts available for most grills and smokers.','gauge']
      ]
    },
    probe:{
      title:'Predictive Thermometer',
      pitch:'My oven and my pork shoulder have been known to differ by a considerable number of degrees. Since it’s the shoulder I propose to eat, I take its word for it.',
      facts:[
        ['Sensors','Eight sensors measure the coolest part of the meat, its surface and the air just above it.'],
        ['Timing','The app predicts when the coolest spot will reach your target temperature.'],
        ['Battery','Up to 92 hours per charge.']
      ]
    },
    bundle:{
      title:$('.set-name').textContent.trim()||'The Pitmaster Bundle',
      pitch:'I’ve no objection to spendin’ a fine Saturday afternoon beside the smoker. I do, however, like to be at liberty to leave.',
      facts:[
        ['Engine','Controls the fire for 24+ hours on a charge. Big Green Egg mount sold separately.','engine'],
        ['Grill Gauge','Measures the heat under the lid and sends readings over WiFi.','gauge'],
        ['Thermometer','Eight sensors find the coolest spot in your meat and predict when supper’s ready.']
      ]
    }
  };
  const keys=Object.keys(options);
  const picks={engine:0,gauge:0,probe:0};
  const choicesFor=key=>key==='bundle'?keys:[key];
  // Price tags and the order form have a single source of truth. A missing
  // variant must never fall through to a similar (but wrong) mount or dial.
  const currency = root.dataset.currency;
  const showCurrency=root.dataset.country!=='US'||currency!=='USD';
  if(showCurrency)$('.pick-up').textContent+=' · '+currency;
  const price = new Intl.NumberFormat(document.documentElement.lang || 'en', {
    style:'currency', currency, currencyDisplay:'narrowSymbol',
    minimumFractionDigits:0, maximumFractionDigits:2
  });
  const dollars = cents => price.format(cents / 100);
  const itemFor = key => products[key].variants.find(v =>
    v.picks === choicesFor(key).map(k=>picks[k]).join(''));
  const checkout = v => {
    const url = new URL('/buy/'+v.id+':1',root.dataset.checkout);
    if (root.dataset.country) url.searchParams.set('context/address_country',root.dataset.country);
    return url.href;
  };
  const preference='bbq-rustler-choices-v2';
  const words=JSON.parse($('#tag-words').textContent);
  function saveChoices(){
    const ids=Object.fromEntries(keys.map(k=>[k,itemFor(k)?.id]));
    try{sessionStorage.setItem(preference,JSON.stringify(ids))}catch{}
  }
  try {
    const saved=JSON.parse(sessionStorage.getItem(preference)||'{}');
    for(const key of keys){
      const old=products[key].variants.find(v=>v.id && v.id===saved[key] && v.available);
      if(old)picks[key]=Number(old.picks);
    }
  } catch {}
  function updateLinks(){
    for(const key of keys){
      const link=$('[data-ticket="'+key+'"]'),v=itemFor(key);
      const amount=v?.available?dollars(v.price):'Sold out';
      const desc=catalogue[key].title+', '+amount;
      link.classList.toggle('sold',!v?.available);
      link.title=v?.available?words.buy+' '+desc:desc;
      link.setAttribute('aria-description',link.title+' '+currency);
      link.classList.toggle('compact',amount.length>5);
      if(v?.available){
        link.href=checkout(v);
        link.removeAttribute('aria-disabled');
      }else{
        link.removeAttribute('href');
        link.setAttribute('aria-disabled','true');
      }
      link.querySelector('b').textContent=amount;
    }
    // The table invites the reader to compare all in-stock configurations.
    // The order sheet below always prices the particular combination selected.
    const kits=products.bundle.variants.filter(kit=>kit.available);
    const best=Math.max(0,...kits.map(kit=>{
      const saving=savingsFor(kit);
      return saving>0 ? Math.round(100*saving/(kit.price+saving)) : 0;
    }));
    const caption=!kits.length?'Sold out':best?words.saving:words.choose;
    $('.buy-set em').textContent=caption;
    $('.buy-set strong').textContent=best?best+'%':'';
    offer.querySelector('small').textContent=(best?'Buy all three and save up to '+best+'%':caption)+'  ›';
  }
  const make=(tag,cls='',content='')=>{
    const el=document.createElement(tag);
    el.className=cls;
    el.textContent=content;
    return el;
  };
  const parts=$('.particulars'), title=$('#goods-title'), ware=$('.wares'), form=$('.outfit');
  const order=form.querySelector('.order-button'),offer=$('.offer'),choices=$('.choices');
  let active='',returnFocus=null,animation=[];
  // Compare a bundle only with the matching dial, mount and probe kit.
  // The storefront's compare-at amount is the same for every configuration.
  function savingsFor(kit){
    if(!kit?.available)return 0;
    let total=0;
    for(const [i,key] of keys.entries()){
      const item=products[key].variants.find(v=>v.picks===kit.picks[i]);
      if(!item?.available)return 0;
      total+=item.price;
    }
    return Math.max(0,total-kit.price);
  }
  function showSavings(){
    const kit=itemFor('bundle'),saving=active==='bundle'?savingsFor(kit):0;
    const value=$('.bundle-value');
    value.hidden=!saving;
    value.textContent=saving?dollars(kit.price+saving)+' separately · You save '+dollars(saving):'';
  }
  function priceSelection(){
    const choice=itemFor(active),ready=choice?.available;
    const hints=[];
    if(active==='gauge'||active==='bundle'){
      hints.push(picks.gauge?'Heat Shield for a hot top mount, as on a kettle grill.':'Heat Deflector for a cooler front or side mount, as on a kamado.');
    }
    if(active==='probe')hints.push(picks.probe?'The Booster charges your second-generation probe and adds WiFi.':'Includes a second-generation probe that connects to your phone over Bluetooth.');
    $('.fit-note').textContent=hints.join(' ');
    $('.fit-note').hidden=!hints.length;
    order.disabled=!ready;
    order.textContent=ready?'Check out  ·  '+dollars(choice.price)+(showCurrency?' '+currency:''):'Sold out';
    for(const select of choices.querySelectorAll('select')){
      const key=select.name;
      for(const opt of select.options){
        const match=products[active].variants.find(v=>v.picks===choicesFor(active).map(k=>k===key?opt.value:picks[k]).join(''));
        const difference=(match?.price||0)-(choice?.price||0);
        opt.textContent=options[key][1+Number(opt.value)]+(!match?.available?' (sold out)':difference?'  '+(difference>0?'+':'−')+dollars(Math.abs(difference)):'');
      }
    }
  }
  function printBill(key){
    const item=catalogue[key];
    title.textContent=item.title;
    $('.drawl').textContent='“'+item.pitch+'”';
    parts.replaceChildren();
    for(const [label,value,guide] of item.facts){
      const detail=make('dd','',value);
      if(guide){
        const link=make('a','fit-guide','Fit guide');
        link.href=fitGuides[guide];
        link.target='_blank';link.rel='noopener noreferrer';
        link.setAttribute('aria-label',catalogue[guide].title+' fit guide (opens in a new tab)');
        detail.append(' ',link);
      }
      parts.append(make('dt','',label),detail);
    }
    choices.replaceChildren();
    for(const name of choicesFor(key)){
      const [what,a,b]=options[name],label=make('label','',what);
      const select=document.createElement('select');
      select.name=name;
      select.add(new Option(a,'0'));select.add(new Option(b,'1'));select.value=String(picks[name]);
      select.onchange=()=>{picks[name]=Number(select.value);saveChoices();
        priceSelection();updateLinks();showSavings()};
      label.append(select);choices.append(label);
    }
    offer.hidden=key==='bundle';
    priceSelection();
  }
  // Place the lit photographs in millimetres, with the original dial artwork
  // on top. The table includes their photographed shadows. The product
  // sheets use the silhouette so each tool can rotate independently.
  const cuts={
    engine:{w:110,h:169,cx:500,cy:500,turn:55,
      path:'M16 1H94V7H97V14Q88 15 88 21V68A54.6 54.6 0 0 1 66 165V168H44V165A54.6 54.6 0 0 1 22 68V21Q22 15 13 14V7H16Z'},
    gauge:{w:99,h:99,cx:350,cy:360,turn:6,
      path:'M49.5 .65a48.85 48.85 0 1 1 0 97.7 48.85 48.85 0 1 1 0-97.7'},
    probe:{w:8,h:130,cx:650,cy:670,turn:230,
      path:'M.4 4Q.4 1 4 1T7.55 4V31Q7.55 33 6.15 33V120Q6.15 124 4 129.4Q1.75 124 1.75 120V33Q.4 33 .4 31Z'}
  };
  // The same cutouts sit on the table and travel to the product sheet.
  // Give both SVGs distinct clip identifiers when the sheet is visible.
  function basePhoto(key,prefix){
    const {w,h,cx,cy,turn,path}=cuts[key],id=prefix+'-'+key;
    const full=key==='engine',scale=full?1/4.8:1/5.65;
    const layer=make('span','cast');
    layer.setAttribute('aria-hidden','true');
    const tableCut=prefix==='desk';
    const shape=tableCut?(full?'M0 0H1000V1000H0Z':key==='probe'?'M1000 208V1000H208Z':'M0 0H1000V198L198 1000H0Z'):path;
    const transform='translate('+w/2+' '+h/2+') rotate(-'+turn+') scale('+scale+') translate(-'+cx+' -'+cy+')';
    layer.innerHTML='<svg class="outline" viewBox="0 0 '+w+' '+h+'"><clipPath id="'+id+'"><path d="'+shape+'"/></clipPath>'+
      '<g transform="'+(tableCut?transform:'')+'"><g clip-path="url(#'+id+')"><image width="1000" height="1000" transform="'+(tableCut?'':transform)+'"/></g></g></svg>';
    layer.querySelector('image').setAttribute('href',full?ware.dataset.engine:ware.dataset.pair);
    return layer;
  }

  // Each product comes up as soon as its own photograph is ready.
  const surfaces=new Map();
  for(const gear of table.querySelectorAll('.gear')){
    const src=gear.querySelector('.cast image').getAttribute('href');
    if(!surfaces.has(src))surfaces.set(src,still(src).decode());
    surfaces.get(src).then(()=>gear.classList.add('lit'),()=>{
      const key=keys.find(k=>gear.classList.contains(k));
      const label=make('span','missing-label',catalogue[key].title);
      gear.querySelector('.instrument').append(label);
      gear.classList.add('missing');
      layCords();
    });
  }
  Promise.allSettled(surfaces.values()).then(()=>{
    stillLife.classList.add('exposed');
    requestAnimationFrame(primePile);
  });
  const mounted=new Map();
  function productPhoto(key){
    if(mounted.has(key))return mounted.get(key);
    const {w,h}=cuts[key],figure=make('div','specimen '+key+'-art');
    figure.style.aspectRatio=w+'/'+h;
    figure.append(basePhoto(key,'lifted'));
    if(key!=='probe'){
      const face=table.querySelector('.'+key+' .instrument>svg').cloneNode(true);
      face.setAttribute('class','face');
      for(const mark of face.querySelectorAll('.target'))mark.remove();
      for(const def of face.querySelectorAll('[id]')){
        const old=def.id;def.id='lift-'+old;
        for(const prop of ['fill','mask']){
          for(const el of face.querySelectorAll('['+prop+'="url(#'+old+')"]'))el.setAttribute(prop,'url(#'+def.id+')');
        }
      }
      figure.append(face);
    }
    mounted.set(key,figure);
    return figure;
  }
  function layOut(key){
    const group=key==='bundle',models=group?keys:[key];
    ware.classList.toggle('kit',group);
    ware.replaceChildren(...models.map(productPhoto));
  }
  const scroll=$('.goods-scroll');
  function stopMotion(){
    for(const anim of animation)anim.cancel();
    animation=[];
  }
  function animateCounter(opening){
    if(reduce.matches||!counter.animate)return;
    const opt={duration:opening?610:440,easing:'cubic-bezier(.28,.04,.22,1)',direction:opening?'normal':'reverse'};
    const motion=(el,frames)=>animation.push(el.animate(frames,opt));
    motion(table,[{opacity:1},{opacity:0,offset:.28},{opacity:0}]);
    motion($('.broadside'),[{opacity:0,transform:'translateX(18%) rotate(2deg)'},{opacity:1,transform:'none'}]);
    motion(counter.querySelector('.counter-head'),[{opacity:0},{opacity:1}]);
    for(const model of ware.children){
      const key=keys.find(k=>model.classList.contains(k+'-art'));
      const source=table.querySelector('.'+key+' .instrument>svg');
      const from=source.getBoundingClientRect(),to=model.getBoundingClientRect();
      const x=from.x+from.width/2-to.x-to.width/2, y=from.y+from.height/2-to.y-to.height/2;
      const angle=parseFloat(getComputedStyle(source.closest('.gear')).getPropertyValue('--angle'));
      const size=parseFloat(getComputedStyle(source).width)/parseFloat(getComputedStyle(model).width);
      if(!isFinite(size)||!size)continue;
      const endAngle=parseFloat(getComputedStyle(model).getPropertyValue('--tilt'));
      const start='translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+size+')';
      motion(model,[
        {transform:start},{transform:start,offset:.17},
        {transform:'translate(0,0) rotate('+endAngle+'deg) scale(1)'}
      ]);
    }
  }
  function present(key){
    if(key===active)return;
    const initial=!active;
    stopMotion();
    if(!photos.hidden)closePhotos(false);
    if(!atTable)showTable(false);
    if(initial)returnFocus=document.activeElement;
    active=key;
    counter.dataset.view=key;
    counter.hidden=false;table.inert=true;
    root.classList.remove('setting-down');
    root.classList.add('inspecting');
    updateLinks();printBill(key);layOut(key);
    scroll.scrollTop=0;
    title.focus({preventScroll:true});
    if(initial)animateCounter(true);
    else if(!reduce.matches)animation.push($('.broadside').animate([{opacity:.45,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:240}));
  }
  function putDown(inPlace){
    if(!active)return;
    active='';stopMotion();
    if(inPlace){scroll.scrollTop=0;animateCounter(false)}
    root.classList.remove('inspecting');
    root.classList.add('setting-down');
    table.inert=false;
    counter.inert=true;
    const finish=()=>{if(!active){root.classList.remove('setting-down');counter.hidden=true;counter.inert=false;stopMotion()}};
    if(animation.length)Promise.allSettled(animation.map(a=>a.finished)).then(finish);else finish();
    const to=table.contains(returnFocus)&&!returnFocus.hidden?returnFocus:tableBook;
    if(inPlace)to.focus({preventScroll:true});
  }
  function syncCounter(){
    const key=shopRoute();
    if(!key){
      putDown(!location.hash||location.hash==='#table');
      return false;
    }
    counter.inert=false;
    present(key);return true;
  }
  function visit(key){
    if(zoomingTable||active===key)return;

    // Shared product URLs have no table entry to step back to.
    const depth=active?(history.state?.rrCounterDepth||0):0;
    const hops=active&&!depth?0:depth+1;
    try{history.pushState({rrCounterDepth:hops,rrPage:0},'','#shop/'+key)}catch{}
    counter.inert=false;
    present(key);
  }
  function leave(){
    const count=history.state?.rrCounterDepth;
    if(count>0&&count<history.length){history.go(-count);return}
    try{history.replaceState({rrPage:0},'',location.pathname+location.search)}catch{}
    putDown(true);
  }
  for(const tag of table.querySelectorAll('a[data-ticket]')){
    tag.addEventListener('click',event=>{
      if(!event.detail||event.button||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
      const bounds=tag.getBoundingClientRect();
      if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom){
        event.preventDefault();visit(tag.dataset.ticket);
      }
    },{signal});
  }
  $('.counter-back').onclick=leave;
  for(const link of all('a[href^="#shop/"]')){
    link.onclick=e=>{
      if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||e.button!==0)return;
      e.preventDefault();visit(link.hash.slice(6));
    };
  }
  window.addEventListener('keydown',e=>{
    if(active&&e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();leave()}
  },{signal});
  form.onsubmit=e=>{
    e.preventDefault();
    if(!catalogue[active])return;
    const v=itemFor(active);
    if(!v?.available)return;
    location.assign(checkout(v));
  };
  updateLinks();
  if(shopRoute())syncCounter();
  return {syncCounter};
})();

// The film's two ink plates stay in reading order, including on narrow screens.
const cookbook=$('.cookbook'),recipeLink=$('.little-book');
const {showCookbook,closeCookbook}=(()=>{
  const scroll=$('.cookbook-scroll'),spread=$('.cookbook-spread'),board=$('.turn-recipe'),
    chart=$('.hold-chart'),movie=$('.oven-motion'),zoom=$('.read-larger');
  const single=matchMedia('(max-width:750px), (orientation:portrait) and (max-width:940px), (max-height:500px)');
  const desk=$('.cookbook-desk'),copy=$('.cook-copy'),toggle=$('.view-text'),share=$('.share-recipe');
  const message=$('.share-status'),address=$('.recipe-address'),bookLabel=scroll.getAttribute('aria-label');
  const recipeURL=new URL(location.pathname+'#recipe',location.origin).href;
  let messageTimer;
  function resetSharing(){
    clearTimeout(messageTimer);message.hidden=address.hidden=true;
  }
  function setReading(on){
    if(!copy||!toggle)return;
    finishMotion();resetSharing();
    if(on){
      observer.disconnect();movie.pause();cookbook.classList.remove('holding');
      scroll.classList.remove('enlarged');
    }
    desk.hidden=zoom.hidden=on;
    copy.hidden=!on;
    toggle.textContent=on?toggle.dataset.pages:toggle.dataset.copy;
    scroll.setAttribute('aria-label',on?toggle.dataset.label:bookLabel);
    if(!on&&!cookbook.hidden){layout();observer.observe(chart)}
    scroll.scrollTop=scroll.scrollLeft=0;
  }
  if(toggle&&copy&&share){
  toggle.onclick=()=>{setReading(copy.hidden);scroll.focus({preventScroll:true})};
  $('.print-recipe').onclick=()=>{resetSharing();window.print()};
  if(!navigator.share)share.textContent=share.dataset.copy;
  share.onclick=async()=>{
    resetSharing();
    if(navigator.share){
      try{await navigator.share({title:$('#cook-heading').textContent,url:recipeURL});return}
      catch(err){if(err.name==='AbortError'||cookbook.hidden)return}
    }
    try{
      await navigator.clipboard.writeText(recipeURL);
      if(cookbook.hidden)return;
      message.hidden=false;message.textContent=share.dataset.success;
      messageTimer=setTimeout(resetSharing,2500);
    }catch{
      if(cookbook.hidden)return;
      address.hidden=false;
      const field=address.querySelector('input');
      field.value=recipeURL;field.focus();field.select();field.onfocus=()=>field.select();
    }
  };
  signal.addEventListener('abort',resetSharing,{once:true});
  }

  let motion=[],played=false;
  function finishMotion(){
    for(const job of motion)job.cancel();
    motion=[];
    cookbook.classList.remove('unfolding');
  }
  function playOnce(){
    if(played||reduce.matches||cookbook.hidden||compactNetwork()||(copy&&!copy.hidden))return;
    played=true;
    movie.muted=true;
    movie.play().catch(()=>cookbook.classList.remove('holding'));
  }
  movie.onplaying=()=>cookbook.classList.toggle('holding',!cookbook.hidden&&!movie.paused);
  movie.onended=movie.onerror=()=>cookbook.classList.remove('holding');
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting&&(!single.matches||entry.intersectionRatio>=.5||entry.boundingClientRect.height>scroll.clientHeight*1.95))playOnce();
  },{root:scroll,threshold:[0,.5]});
  function magnify(on,x,y){
    finishMotion();
    const before=spread.getBoundingClientRect();
    const px=((x??innerWidth/2)-before.x)/before.width,py=((y??innerHeight/2)-before.y)/before.height;
    scroll.classList.toggle('enlarged',on);
    if(on)for(const ink of spread.querySelectorAll('.oven-ink'))ink.sizes=Math.ceil(ink.clientWidth)+'px';
    zoom.setAttribute('aria-pressed',String(on));
    zoom.textContent=on?'Fit pages':'Enlarge';
    if(x===undefined&&!single.matches){scroll.scrollLeft=scroll.scrollTop=0;return}
    const after=spread.getBoundingClientRect(),frame=scroll.getBoundingClientRect();
    scroll.scrollBy({left:after.x+px*after.width-(x??frame.width/2),top:after.y+py*after.height-(y??frame.y+frame.height/2),behavior:'instant'});
  }
  function layout(){
    finishMotion();
    cookbook.classList.toggle('scroll-mode',single.matches);
    if(copy&&!copy.hidden)return;
    magnify(false);
    scroll.scrollTop=scroll.scrollLeft=0;
  }
  single.addEventListener('change',()=>{if(!cookbook.hidden)layout()},{signal});
  function pickup(){
    const src=recipeLink.getBoundingClientRect(),dest=spread.getBoundingClientRect();
    const flat=single.matches,style=getComputedStyle(recipeLink);
    const factor=parseFloat(style.width)/(dest.width*(flat?1:.5));
    const dx=src.left+src.width/2-dest.left-dest.width*(flat ? .5 : .75);
    const dy=src.top+src.height/2-dest.top-(flat?dest.width*.75*factor:dest.height/2);
    const start='translate('+dx+'px,'+dy+'px) rotate('+style.getPropertyValue('--lean')+') scale('+factor+')';
    const timing={duration:flat?430:490,easing:'cubic-bezier(.24,.08,.2,1)'};
    motion.push(table.animate([{opacity:1},{opacity:0}],timing),
      spread.animate([{transform:start,opacity:flat?0:1},{transform:'none',opacity:1}],timing));
    if(!flat){
      cookbook.classList.add('unfolding');
      motion.push(board.animate([{transform:'rotateY(0)'},{transform:'rotateY(-180deg)'}],
        {duration:760,delay:340,fill:'backwards',easing:'cubic-bezier(.4,.06,.23,1)'}));
      motion[motion.length-1].onfinish=finishMotion;
    }
  }
  function showCookbook(fromTable=true){
    if(!cookbook.hidden||zoomingTable)return;
    if(!photos.hidden)closePhotos(false);
    if(!atTable)showTable(false);
    if(fromTable)try{history.pushState({rrCookbook:true,rrPage:0},'','#recipe')}catch{}
    table.inert=true;
    for(const image of spread.querySelectorAll('.oven-ink'))if(!single.matches||image.closest('.recipe-method'))image.loading='eager';
    cookbook.hidden=false;
    root.classList.add('reading-recipe');
    layout();
    if(fromTable&&!reduce.matches&&spread.animate)pickup();
    scroll.focus({preventScroll:true});
    observer.observe(chart);
  }
  function closeCookbook(fromButton=true){
    if(cookbook.hidden)return;
    if(fromButton&&history.state?.rrCookbook){history.back();return}
    if(fromButton)try{history.replaceState({rrPage:0,rrArticle:false},'',location.pathname+location.search)}catch{}
    finishMotion();
    observer.disconnect();
    movie.pause();
    if(movie.readyState)movie.currentTime=0;
    played=false;
    cookbook.classList.remove('holding');
    cookbook.hidden=true;
    resetSharing();
    setReading(false);
    root.classList.remove('reading-recipe');
    table.inert=false;
    recipeLink.focus({preventScroll:true});
  }
  recipeLink.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();showCookbook();
  };
  $('.cookbook-back').onclick=()=>closeCookbook();
  zoom.onclick=()=>magnify(!scroll.classList.contains('enlarged'));
  spread.onclick=e=>magnify(!scroll.classList.contains('enlarged'),e.clientX,e.clientY);
  window.addEventListener('keydown',e=>{
    if(!cookbook.hidden&&e.key==='Escape'){e.preventDefault();closeCookbook()}
  },{signal});
  signal.addEventListener('abort',()=>{finishMotion();observer.disconnect();movie.pause()},{once:true});
  if(recipeRoute())showCookbook(false);
  return {showCookbook,closeCookbook};
})();


// A trip to the screening room is a single browser history entry. Never
// contact YouTube on arrival, including when restoring a saved reader page.
{
  const ticket=$('.admission'), room=$('#screening'), screen=$('.screen');
  const back=$('.leave-screening');
  function enter(push){
    if(room.open || !atTable || zoomingTable) return;
    if(push)try{history.pushState({...history.state,rrScreen:true},'','#film')}catch{}
    if(screen && /^[\w-]{11}$/.test(room.dataset.film)){
      const player=document.createElement('iframe');
      player.title=$('#film-name').textContent;
      player.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen=true;
      player.referrerPolicy='strict-origin-when-cross-origin';
      player.src='https://www.youtube-nocookie.com/embed/'+room.dataset.film+'?playsinline=1&rel=0&autoplay='+(push?'1':'0');
      screen.replaceChildren(player);
    }else{
      const poster=room.querySelector('template');
      if(poster)poster.replaceWith(poster.content.cloneNode(true));
    }
    room.showModal();
    back.focus({preventScroll:true});
  }
  function exit(){
    screen?.replaceChildren();
    room.close();
    ticket.focus({preventScroll:true});
  }
  function leave(){
    if(history.state?.rrScreen)history.back();
    else exit();
  }
  ticket.onclick=()=>enter(true);
  back.onclick=leave;
  room.oncancel=e=>{e.preventDefault();leave()};
  room.onclick=e=>{if(e.target===room)leave()};
  room.onkeydown=e=>e.stopPropagation();
  window.addEventListener('popstate',e=>{
    if(e.state?.rrScreen&&location.hash==='#film')enter(false);
    else if(room.open)exit();
  },{signal});
  window.addEventListener('pagehide',()=>{if(room.open)exit()},{signal});
  signal.addEventListener('abort',()=>{if(room.open)exit()},{once:true});
}

    root.classList.remove('bootstrap');
  }
  document.querySelectorAll('.rr').forEach(setup);
  document.addEventListener('shopify:section:load', (e) => setup(e.target.querySelector('.rr')));
})();
