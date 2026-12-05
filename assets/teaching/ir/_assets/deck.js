// DSAIT4090 study deck — slide engine with progressive step reveal.
// Mark any element .step to reveal it on the next → (click/space); non-step
// content shows immediately. Print/PDF forces every .step visible.
const slides=[...document.querySelectorAll('.slide')];
let i=0, step=0;
slides.forEach(s=>{ const w=document.createElement('div'); w.className='wrap';
  while(s.firstChild) w.appendChild(s.firstChild); s.appendChild(w); });
const stepsOf=s=>[...s.querySelectorAll('.step')];
const num=document.getElementById('num'), barfill=document.getElementById('barfill'), sec=document.getElementById('sec');
function render(){
  slides.forEach((s,k)=>s.classList.toggle('on',k===i));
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
addEventListener('click',e=>{ if(e.target.closest('a'))return; next(); });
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
