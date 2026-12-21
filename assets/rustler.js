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

// The unplayed film is the actual print on page 7. Return to it before moving the binding.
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
  const sync=()=>{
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
// Locate the varnish by the same coordinate map that projects the ink into the gutter.
function plateShape(coda){
 const x0=(coda?103:116)/1024, y0=(coda?143:104)/1410;
 const x1=1-x0, y1=y0+(coda?1091:1056)/1410;
 const edges=[[],[]];
 function sheetU(d){return d+.030*(1-Math.exp(-d/.074))*(1-d)**2-.006*Math.sin(2*Math.PI*d)}
 for(let i=0;i<=28;i++){
  const u=x0+.0007+(x1-x0-.0014)*i/28;let l=0,r=1;
  for(let j=0;j<23;j++){const d=(l+r)*.5;if(sheetU(d)<u)l=d;else r=d}
  const d=(l+r)*.5,hinge=Math.exp(-d/.134),arch=Math.exp(-(((d-.31)/.27)**2))
  const z=.091*hinge-.017*arch+.016*d*d*d,m=.012*hinge-.006*arch
  for(let e=0;e<2;e++){
   const y=((e?y1-.0007:y0+.0007)+.575*z-.55*m)/(1+z-m);
   edges[e].push((100*d).toFixed(3)+'% '+(100*y).toFixed(3)+'%')
  }
 }
 return 'polygon('+edges[0].concat(edges[1].reverse()).join(',')+')'
}
function varnish(host,leaf,kind){
 if(!host||!leaf)return;
 const gloss=document.createElement('div');gloss.setAttribute('aria-hidden','true');gloss.className='print-varnish '+kind;host.append(gloss);
 if(kind==='painting'||kind==='endpainting')gloss.style.clipPath=plateShape(kind==='endpainting')
 if(kind==='painting')host.style.setProperty('--picture-edge',gloss.style.clipPath)
 leaf._varnish=phase=>{
  if(phase<=0||reduce.matches){gloss.style.removeProperty('--reflection-x');gloss.style.removeProperty('--veiling');gloss.style.removeProperty('--diameter');return}
  const u=Math.min(1,phase),rise=Math.sin(Math.PI*.5*u)
  gloss.style.setProperty('--reflection-x',((kind==='painting'?11:kind==='endpainting'?9:3)+75*u**1.72).toFixed(2)+'%')
  gloss.style.setProperty('--diameter',(12.3+10.5*rise).toFixed(2)+'%')
  gloss.style.setProperty('--veiling',(0.43+.21*rise).toFixed(3))
 }
}

// Hinges already know their own motion. There is no moving light while reading.
if (platesOnly) {
 varnish($('#picture .title-plate'), $('#picture'), 'frontprint');
 for (const page of leaves) {
  if (!page.matches('.kitchen-title[data-side=recto]')) continue;
  varnish(page.querySelector('.leaf-content'),page,page.classList.contains('coda')?'endpainting':'painting');
 }
 varnish(volume,volume,'paired');
}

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
  // A re-used name belongs to this edition before any of its old aliases.
  const live = leaves.findIndex(l => l.id === name);
  if (live >= 0) return live;
  if (platesOnly) {
    // Keep bookmarks from the longer Diablo Canyon proof working.
    const aliases = {'the-walk-to-the-kitchen':'a-jury-of-my-own-choosing', 'two-dollies':'between-takes', 'the-reception':'finish-your-chew',
      'diablo-canyon':'cowboy', 'diablo-canyon-plate':'in-the-saddle',
      exteriors:'cowboy', freight:'my-direction', alone:'my-direction', 'on-location':'my-direction'};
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
  if(photoRoute() || (atTable && (shopRoute()||recipeRoute())))return;
  const url = new URL(location.href);
  url.hash = n < 2 ? (intro && !panel ? 'cover' : 'rustler') : leaves[n].id;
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
    first === 0 ? (platesOnly ? 'Chapter I' : 'Turn the page') : platesOnly ? 'Chapter ' + leaves[n].dataset.numeral :
      single && !joined(n) ? 'Page ' + n : 'Pages ' + first + '–' + (first + 1);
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
  return !image.matches('.title-plate img,.canyon-leaf:not(.kitchen-copy)[data-side="verso"] .printed-leaf,.kitchen-copy.text-page .printed-leaf');
}
function loadPlate(image) {
  const leaf=image.closest('.canyon-leaf');
  const phone=root.classList.contains('handset');
  if(image.closest('.title-plate') && image.dataset.small){
    const url=innerWidth<=1320 && window.devicePixelRatio<=1 && !image.dataset.full ? image.dataset.small : image.dataset.art;
    if(image.getAttribute('src')!==url) image.src=url;
    return;
  }
  const loose=leaf?.id==='riding' && image.dataset.photo && image.dataset.photo!=='saddle';
  if(loose) return;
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
      input.value = '50';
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
  board.querySelector('img').decode().catch(()=>{if(intro===state)finishCover()});
}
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
  if ((dir < 0 && n === 0) || (dir > 0 && spreadAt(n).includes(last))) return;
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
      slider.value='50'; slider.oninput?.();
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
  if (!intro || article || panel || current) settle();
  // Keep phone pages legible in either orientation. The title and its
  // facing plate remain a single composition with separate magnification.
  const room = root.getBoundingClientRect();
  const width = room.width || innerWidth;
  const height = Math.min(window.innerHeight, room.height || innerHeight);
  const leafWidth = Math.min(width * .965, Math.max(0, height - 129) * 1.5521) * .452;
  const phone = platesOnly && (leafWidth < (width >= 980 && height >= 714 ? 410 : 426) || (height > width && matchMedia('(pointer: coarse)').matches));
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
  if (!article && !panel) visible(current,!intro,true);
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
const fitObserver = new ResizeObserver(entries => {
  for (const {target} of entries) {
    const page = target.closest('section');
    if (page?.classList.contains('show')) fitPage(page);
  }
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
function fitPage(page) {
  const view=readingSurface(page);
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
    const prose=el.querySelector('.transcript');
    if(prose)fitObserver.observe(prose);
  }
}
signal.addEventListener('abort',()=>fitObserver.disconnect(),{once:true});
current = fromHash();
resize();
if (initialPanel) openPanel(initialPanel, query.get('shot') || '', true);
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
        const covered=location.hash==='#cover';
        openBook(current, !platesOnly && view === 'article');
        if (covered) closeBook();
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
    const covered=location.hash==='#cover';
    if (panel) openBook(i);
    else flip(i, false, true);
    if(covered) closeBook();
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
     el.closest('.wipe,.reshoot-film,.alternatives a,select,iframe,video,audio,a,input,button:not(.front-board):not(.playline):not(.inspect-title):not(.inspect-plate)')) return;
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

// Keep the story and folio stationary. Only the picture and its legend
// changes between prints. Queue the next plate when the stack comes into view.
;(()=>{
 const stack=$('.print-stack'), prints=all('.print-stack .snapshot');
 const page=$('#riding .printed-leaf');
 const first=page.dataset.art;
 const status=$('.photo-status'), count=prints.length;
 let shown=0, requested=0;
 const source=i=>prints[i].dataset.pageSrc||first;
 function order(){
   for(const [i,image] of prints.entries())image.dataset.order=(i+count-shown)%count;
   const next=(shown+1)%count;
   const onPlate=$('#riding').classList.contains('show');
   stack.title=onPlate?'Next canyon photograph':'Browse behind-the-scenes photos';
   stack.setAttribute('aria-controls',onPlate?'riding':'photographs');
   stack.setAttribute('aria-label',onPlate?'Next photograph, '+(next+1)+' of '+count+'. '+prints[next].dataset.desc:stack.title);
   page.dataset.photo=prints[shown].dataset.id;

 }
 order();
 const watch=new MutationObserver(order);
 watch.observe($('#riding'),{attributes:true,attributeFilter:['class']});
 signal.addEventListener('abort',()=>watch.disconnect(),{once:true});
 stack.onclick=async()=>{
    if(motion)return;
    if(!$('#riding').classList.contains('show'))return openPhotos(true);
    const index=requested=(requested+1)%count;
    const img=new Image();
    if(!index && root.classList.contains('handset'))img.src=page.dataset.small;
    if(!img.getAttribute('src'))img.src=source(index);
    try{await img.decode()}catch{
      if(index===requested){requested=shown;status.textContent='Photograph unavailable. Try again.'}
      return;
    }
    if(index!==requested)return;
    shown=index;
    // On a short phone the reader may have scrolled past the picture.
    if(root.classList.contains('handset'))readingSurface($('#riding')).scrollTop=0;
    // Restore responsive selection even after rotating with a loose photo open.
    page.dataset.photo=prints[index].dataset.id;
    if(index===0)loadPlate(page);
    else{
      page.removeAttribute('srcset');page.classList.remove('plate-only');
      page.src=source(index);
    }
    page.alt=prints[index].dataset.desc;
    $('#riding .transcript p:first-child').textContent=prints[index].dataset.caption;
    status.textContent='Photograph '+(index+1)+' of '+count+'. '+page.alt;
    order();
 };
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
 $('.tap-verb').onclick=e=>{e.stopPropagation();showMap(true)};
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
     if(!fromTable)await tuck();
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
     if(focus)root.classList.add('stowed');
   }
   root.classList.remove('insert-open');
   closing=false;
   if(focus)(fromTable?deskCopy:pocket).focus({preventScroll:true});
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
     if(closing){if(!fromTable)root.classList.add('stowed');hide(false);return}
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
function primeOpening() {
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
  for(const [src,by,thumb,w,h] of items)negatives.push({src,by,thumb,w,h,name,start});
}
const countPhotos=negatives.length;
const wrapPhoto=i=>(i%countPhotos+countPhotos)%countPhotos;
let photoIndex=0,photoRequest=0;
const printCache=new Map();
function readyPrint(index){
  if(!printCache.has(index)){
    if(printCache.size>=6)printCache.delete(printCache.keys().next().value);
    const image=new Image();
    image.draggable=false;
    image.alt=negatives[index].name+', behind the scenes, photograph '+(index+1);
    image.src=negatives[index].src;
    printCache.set(index,image);
  }
  return printCache.get(index);
}
function showNeighbors(){
  if(photos.hidden||!printGrid.hidden||!portrait.matches){nearby.replaceChildren();return}
  const buttons=[];
  const first=Math.min(Math.max(photoIndex-2,0),countPhotos-5);
  for(let i=first;i<first+5;i++){
    const b=document.createElement('button');
    b.type='button';
    b.setAttribute('aria-label','View photograph '+(i+1)+' · '+negatives[i].name);
    b.setAttribute('aria-current',String(i===photoIndex));
    const image=new Image();
    image.alt='';image.draggable=false;image.src=negatives[i].thumb;
    b.append(image);
    b.onclick=()=>{showPrint(i);print.focus({preventScroll:true})};
    buttons.push(b);
  }
  nearby.replaceChildren(...buttons);
}
portrait.addEventListener('change',showNeighbors,{signal});
// Build the contact sheet only on demand. Its scroll position belongs to
// the reader, even when they inspect a picture from halfway down the sheet.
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
    const small=new Image(w,h);
    small.alt='';small.loading='lazy';small.decoding='async';small.src=thumb;
    button.append(small);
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
  gridButton.querySelector('span').textContent=open?'Single photo':'All photos';
}
function photoAddress(){
  const route=printGrid.hidden?photoIndex+1:'all';
  try{history.replaceState({...history.state,rrPrint:photoIndex},'','#photos/'+route)}catch{}
}
function showAllPhotos(){
  photoRequest++;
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
async function showPrint(n){
  toggleSheet(false);
  const i=photoIndex=wrapPhoto(n), request=++photoRequest;
  const {start}=negatives[i];
  selectSet.value=String(start);
  $('.print-count').textContent=(i+1)+' / '+countPhotos;
  $('.photo-error').hidden=true;
  print.setAttribute('aria-busy','true');
  photoAddress();
  const img=readyPrint(i);
  showNeighbors();
  try{
    await img.decode();
    if(photoRequest!==request)return;
    print.replaceChildren(img);
  }catch{
    if(photoRequest!==request)return;
    printCache.delete(i);
    print.replaceChildren();
    $('.photo-error').hidden=false;
  }
  print.removeAttribute('aria-busy');
  const prev=wrapPhoto(i-1),next=wrapPhoto(i+1);
  readyPrint(next);readyPrint(prev);
  for(const k of printCache.keys())if(k!==i&&k!==prev&&k!==next)printCache.delete(k);
}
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
  exitPhotos.querySelector('.back-text').textContent=label;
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
  photoRequest++;
  toggleSheet(false);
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
      title:'Barbecue Rustler Bundle',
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
    if(active==='bundle')hints.push('Listed as The Pitmaster Bundle at checkout.');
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
  Promise.allSettled(surfaces.values()).then(()=>stillLife.classList.add('exposed'));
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
    motion($('.counter-head'),[{opacity:0},{opacity:1}]);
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
  let motion=[],played=false;
  function finishMotion(){
    for(const job of motion)job.cancel();
    motion=[];
    cookbook.classList.remove('unfolding');
  }
  function playOnce(){
    if(played||reduce.matches||cookbook.hidden)return;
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
    zoom.setAttribute('aria-pressed',String(on));
    zoom.textContent=on?'Fit pages':'Enlarge';
    if(x===undefined&&!single.matches){scroll.scrollLeft=scroll.scrollTop=0;return}
    const after=spread.getBoundingClientRect(),frame=scroll.getBoundingClientRect();
    scroll.scrollBy({left:after.x+px*after.width-(x??frame.width/2),top:after.y+py*after.height-(y??frame.y+frame.height/2),behavior:'instant'});
  }
  function layout(){
    finishMotion();
    cookbook.classList.toggle('scroll-mode',single.matches);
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
    for(const image of all('.oven-ink'))image.loading='eager';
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
