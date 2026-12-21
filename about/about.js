(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const paused=false;
const controls=document.querySelectorAll('.choices button'),show=document.querySelector('.showcase'),link=document.querySelector('#visit'),desc=document.querySelector('#answer');
const planner=desc.textContent;
controls.forEach(btn=>btn.onclick=()=>{
 const key=btn.dataset.app,money=key==='nidhi';
 if(btn.getAttribute('aria-pressed')==='true')return;
 controls.forEach(c=>c.setAttribute('aria-pressed',String(c===btn)));
 show.classList.toggle('money',money);
 desc.textContent=money?'Start with your monthly income. Set a daily budget and record purchases to see how much you have left.':planner;
 link.href=money?'../chandranidhi/index.html':'../chandrakram/index.html';
 link.textContent=money?'Explore Chandranidhi ↗':'Explore Chandrakram ↗';
 show.querySelectorAll('img').forEach((im,i)=>{
  im.src='../img/'+key+'-'+(i?3:1)+'.webp';
  im.alt=(money?['Chandranidhi expenses','Chandranidhi transactions']:['Chandrakram daily priorities','Chandrakram progress'])[i];
  if(!paused&&!reduced.matches)im.animate([{translate:'0 20%',opacity:0},{translate:'0 0',opacity:1}],{duration:500,delay:i*80,fill:'backwards',easing:'ease-out'});
 });
});
})();
