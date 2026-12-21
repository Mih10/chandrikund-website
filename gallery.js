const rail = document.querySelector('#gallery');
const positions = document.querySelector('#positions');
const [prev,next] = document.querySelectorAll('.rail-buttons button');
for (const p of projects) {
  const card = document.createElement('a');
  card.href = p.url;
  card.className = 'work';
  const kram = p.url === 'chandrakram/index.html';
  const nidhi = p.url === 'chandranidhi/index.html';
  card.innerHTML = '<h3></h3><div class="byline"></div><img alt="">';
  card.querySelector('h3').textContent = kram ? 'Plan your day. Finish it.' : nidhi ? 'Know what you can spend today.' : p.title;
  card.querySelector('.byline').textContent = kram ? 'Daily planner' : nidhi ? 'Budget tracker' : p.category+' · '+p.creator;
  if (kram) card.querySelector('h3').innerHTML='Plan your day.<br>Finish it.';
  card.querySelector('img').src = p.cover;
  if (!p.second) card.classList.add('custom-cover');
  if (!kram && !nidhi) {
    card.title=p.description;
  }
  const identity=document.createElement('div');
  identity.className='identity';
  const logo=new Image();
  if(p.icon){logo.src=p.icon;logo.alt='';identity.append(logo)}
  identity.append(p.title);
  card.prepend(identity);

  const item=document.createElement('article');
  item.className='store-item';
  const action=document.createElement('span');
  action.className='view-app';
  action.innerHTML='View app <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><path fill="#4285f4" d="M3 3h7l9 9h-7Z"/><path fill="#34a853" d="M10 3h4l9 9h-4Z"/><path fill="#ea4335" d="M3 21h7l9-9h-7Z"/><path fill="#fbbc04" d="M10 21h4l9-9h-4Z"/></svg>';
  if(!kram && !nidhi) action.firstChild.textContent='View project ';
  card.append(action);
  item.append(card);
  rail.append(item);
}
const cards=[...rail.children];
document.getElementById('appFallback').hidden=cards.length>0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let active=0;
function mark(i){
 active=i;
 cards.forEach((card,j)=>{
  card.firstElementChild.classList.toggle('featured',j===i);
  positions.children[j].setAttribute('aria-current',String(j===i));
 });
 prev.disabled=i===0;
 next.disabled=i===cards.length-1;
}
function go(i){
 if(!cards[i]) return;
 mark(i);
 rail.scrollTo({left:cards[i].offsetLeft-cards[0].offsetLeft,behavior:reduced.matches?'instant':'smooth'});
}
cards.forEach((card,i)=>{
 const segment=document.createElement('button');
 segment.setAttribute('aria-label','Show '+projects[i].title);
 segment.onclick=()=>go(i);
 positions.append(segment);
 card.onfocusin=()=>go(i);
 card.onpointerenter=e=>{
  if(e.pointerType==='mouse' && rail.scrollWidth<=rail.clientWidth) mark(i);
 };
});
prev.onclick=()=>go(active-1);
next.onclick=()=>go(active+1);
rail.onscroll=()=>{
 if(rail.scrollWidth<=rail.clientWidth) return;
 const x=rail.getBoundingClientRect().left+rail.clientWidth/2;
 const i=cards.findIndex(card=>{
  const r=card.getBoundingClientRect();
  return r.left<=x && r.right>=x;
 });
 if(i>=0) mark(i);
};
function layout(){
 prev.parentNode.hidden=rail.scrollWidth<=rail.clientWidth;
 positions.hidden=cards.length<2;
 if(cards.length) go(active);
}
new ResizeObserver(layout).observe(rail);
layout();
