// DSAIT4090 study deck — slide engine with progressive step reveal.
// Mark any element .step to reveal it on the next → (click/space); non-step
// content shows immediately. Print/PDF forces every .step visible.
const slides=[...document.querySelectorAll('.slide')];
let i=0, step=0;
slides.forEach(s=>{ const w=document.createElement('div'); w.className='wrap';
  while(s.firstChild) w.appendChild(s.firstChild); s.appendChild(w); });
const stepsOf=s=>[...s.querySelectorAll('.step')];
const num=document.getElementById('num'), barfill=document.getElementById('barfill'), sec=document.getElementById('sec');
// Fit: scale the slide's type unit (--u, see deck.css) so content fills the frame
// without overflowing: shrink dense slides (down to 0.72x), grow sparse ones (up to
// 1.25x, target ~80% of the height). Steps take space even while hidden, so the
// layout does not jump as they reveal.
const BASE_U='min(1vw,1.778vh,19.2px)';
function fit(s){
  if(s.matches('.title,.clipfull')) return;
  // phones: no scaling — the slide scrolls instead (see deck.css)
  if(innerWidth<=700){ s.style.removeProperty('--u'); return; }
  const w=s.querySelector(':scope>.wrap'); if(!w) return;
  const cs=getComputedStyle(s), avail=s.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  const grow=!(s.matches('.still,.question')||(s.matches('.divider')&&!s.querySelector('ul')));
  const ok=k=>{ s.style.setProperty('--u',`calc(${BASE_U} * ${k})`);
    const h=w.scrollHeight; if(h>avail+1||w.scrollWidth>w.clientWidth+1) return false;
    return k<=1||h<=0.8*avail; };
  let lo=0.72, hi=grow?1.25:1;
  if(ok(hi)) return;
  if(!ok(lo)) return;
  for(let n=0;n<7;n++){ const m=(lo+hi)/2; if(ok(m)) lo=m; else hi=m; }
  ok(lo);
}
addEventListener('resize',()=>fit(slides[i]));
if(document.fonts) document.fonts.ready.then(()=>fit(slides[i]));
function render(){
  slides.forEach((s,k)=>s.classList.toggle('on',k===i));
  slides[i].scrollTop=0;
  fit(slides[i]);
  num.textContent=(i+1)+' / '+slides.length;
  barfill.style.width=(i/(slides.length-1)*100)+'%';
  sec.textContent=slides[i].dataset.sec||'';
  slides[i].querySelectorAll('video').forEach(v=>{try{v.currentTime=0;v.play().catch(()=>{});}catch(e){}});
}
function show(n,revealAll){
  i=Math.max(0,Math.min(slides.length-1,n));
  const st=stepsOf(slides[i]);
  if(revealAll){ st.forEach(e=>e.classList.add('vis')); step=st.length; }
  else { st.forEach(e=>e.classList.remove('vis')); step=0; }
  render();
}
function next(){
  const st=stepsOf(slides[i]);
  if(step<st.length){ st[step].classList.add('vis'); step++; return; }
  if(i<slides.length-1) show(i+1,false);
}
function prev(){
  if(step>0){ step--; stepsOf(slides[i])[step].classList.remove('vis'); return; }
  if(i>0) show(i-1,true);
}
addEventListener('keydown',e=>{
  if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();next();}
  else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();prev();}
  else if(e.key==='f'||e.key==='F'){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();}
  else if(e.key==='Home')show(0,false); else if(e.key==='End')show(slides.length-1,true);
});
let swiped=0;
addEventListener('click',e=>{ if(e.target.closest('a'))return; if(Date.now()-swiped<400)return; next(); });
// touch: swipe left = next, swipe right = back. Horizontal swipes only, so vertical
// scrolling still works; a swipe inside a sideways-scrollable table/figure pans it instead.
let tx=null, ty=0, tt=0;
addEventListener('touchstart',e=>{ if(e.touches.length!==1){tx=null;return;} tx=e.touches[0].clientX; ty=e.touches[0].clientY; tt=Date.now(); },{passive:true});
addEventListener('touchend',e=>{
  if(tx===null)return; const t=e.changedTouches[0], dx=t.clientX-tx, dy=t.clientY-ty; tx=null;
  if(Math.abs(dx)<40 || Math.abs(dx)<1.3*Math.abs(dy) || Date.now()-tt>1000) return;
  if(e.target.closest('video[controls]')) return;
  for(let el=e.target; el && el!==document.body; el=el.parentElement){ if(el.scrollWidth>el.clientWidth+2 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return; }
  swiped=Date.now(); if(dx<0) next(); else prev();
},{passive:true});
show(0,false);

// ---- explainer clips are LINKED, not embedded ----
// Set CLIP_BASE to wherever the clips are hosted (e.g. your homepage). ONE place for every deck.
// Leave empty to play from a local ./clips/ folder during development.
window.CLIP_BASE = window.CLIP_BASE || "";
function clipURL(name){ const b = window.CLIP_BASE ? window.CLIP_BASE.replace(/\/?$/,'/') : 'clips/'; return b+name; }
// A .playcard[data-clip] is a click-to-play link: it expands into the hosted clip in place.
document.querySelectorAll('.playcard[data-clip]').forEach(card=>{
  card.addEventListener('click',e=>{
    e.stopPropagation();
    const v=document.createElement('video');
    v.className='clipvid'; v.controls=true; v.autoplay=true; v.playsInline=true;
    v.src=clipURL(card.dataset.clip);
    v.addEventListener('click',ev=>ev.stopPropagation());
    card.replaceWith(v);
  });
});

// theme toggle (t): dark <-> light
addEventListener('keydown',e=>{ if(e.key==='t'||e.key==='T'){ const r=document.documentElement; r.dataset.theme = (r.dataset.theme==='light')?'dark':'light'; }});
