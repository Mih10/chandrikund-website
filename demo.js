// Lively "try it" cards on the Chandrakram and Chandranidhi pages.
// planner.js and budget.js still do the real work; this file adds the movement on top.
(()=>{
 const pad=document.querySelector('#how .pad');
 if(!pad)return;
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
 const move=(node,frames,options)=>calm.matches?null:node.animate(frames,options);
 const fx=el('div','fx');fx.setAttribute('aria-hidden','true');
 pad.append(fx);
 pad.classList.add('live');

 // Position of an element inside the card.
 const spot=node=>{const a=node.getBoundingClientRect(),b=pad.getBoundingClientRect();return{x:a.left-b.left+a.width/2,y:a.top-b.top+a.height/2}};
 function burst(node,count,reach){
  if(calm.matches)return;
  const from=spot(node),colours=['#2350dd','#5b8cff','#a9c4ff','#ffc93c','#19b58a','#ff7aa2'];
  for(let i=0;i<count;i++){
   const bit=el('i',i%3?'bit':'bit round');
   bit.style.cssText='left:'+from.x+'px;top:'+from.y+'px;background:'+colours[i%colours.length];
   fx.append(bit);
   const angle=Math.PI*2*i/count+Math.random()*.5,far=reach*(.45+Math.random()*.75);
   const x=Math.cos(angle)*far,y=Math.sin(angle)*far;
   bit.animate([
    {transform:'translate(-50%,-50%) scale(.4)',opacity:1},
    {transform:'translate('+x+'px,'+y+'px) rotate('+(Math.random()*360)+'deg)',opacity:1,offset:.6},
    {transform:'translate('+x*1.12+'px,'+(y+55)+'px) rotate('+(Math.random()*540)+'deg)',opacity:0}
   ],{duration:900+Math.random()*600,easing:'cubic-bezier(.15,.7,.3,1)'}).onfinish=()=>bit.remove();
  }
 }

 // Play the entrance once, when the card comes into view.
 const enter=(rows)=>new IntersectionObserver((seen,watch)=>{
  if(!seen.some(e=>e.isIntersecting))return;
  watch.disconnect();
  rows.forEach((row,i)=>move(row,[{opacity:0,transform:'translateX(34px)'},{opacity:1,transform:'none'}],
   {duration:520,delay:i*110,easing:'cubic-bezier(.2,.9,.3,1.2)',fill:'backwards'}));
 },{threshold:.35}).observe(pad);

 const tasks=[...pad.querySelectorAll('.task-line')];
 if(tasks.length)planner();else if(pad.querySelector('.balance'))budget();

 /* ---------- Chandrakram: Today's Top 3 ---------- */
 function planner(){
  const hero=el('div','hero');hero.setAttribute('aria-hidden','true');
  hero.innerHTML='<div class="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42"/><circle class="arc" cx="50" cy="50" r="42" pathLength="100"/></svg><b>0</b><small>of 3</small></div><div class="say"><strong></strong><span></span></div>';
  pad.querySelector('.pad-head').after(hero);
  const ring=hero.querySelector('.ring'),arc=hero.querySelector('.arc'),num=ring.querySelector('b'),
        title=hero.querySelector('strong'),line=hero.querySelector('.say span');
  const words=[['Ready when you are','Tap a circle to tick off a task.'],['Great start!','One down, two to go.'],
   ['You’re on a roll!','Just one more.'],['All three done!','What a day. Enjoy your evening.']];
  const pen=document.createElement('canvas').getContext('2d');
  let last=0;
  const strikes=tasks.map(row=>{const s=el('em','strike');row.append(s);return s});
  function paint(){
   let count=0;
   tasks.forEach((row,i)=>{
    const [box,text]=row.querySelectorAll('input'),done=box.checked;
    if(done)count++;
    row.classList.toggle('done',done);
    pen.font=getComputedStyle(text).font;
    strikes[i].style.width=Math.min(pen.measureText(text.value).width,text.clientWidth-4)+'px';
    strikes[i].style.left=(text.offsetLeft+2)+'px';
   });
   arc.style.strokeDashoffset=100-count*100/3;
   num.textContent=count;
   title.textContent=words[count][0];line.textContent=words[count][1];
   pad.classList.toggle('won',count===3);
   if(count!==last){
    move(num,[{transform:'translateY(14px) scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:360,easing:'cubic-bezier(.2,.9,.3,1.5)'});
    move(hero.querySelector('.say'),[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320});
   }
   if(count===3&&last<3){
    move(ring,[{transform:'scale(1)'},{transform:'scale(1.18) rotate(6deg)'},{transform:'scale(1)'}],{duration:600});
    burst(ring,70,230);
    setTimeout(()=>{if(pad.classList.contains('won'))burst(ring,40,170)},380);
   }
   last=count;
  }
  pad.addEventListener('input',e=>{
   pad.classList.add('touched');
   paint();
   if(e.target.type==='checkbox'&&e.target.checked)burst(e.target,14,60);
  });
  pad.querySelector('#reset').addEventListener('click',()=>{
   paint();
   tasks.forEach((row,i)=>move(row,[{transform:'translateX(-14px)',opacity:.3},{transform:'none',opacity:1}],{duration:350,delay:i*70,fill:'backwards'}));
  });
  addEventListener('resize',paint);
  document.fonts.ready.then(paint);
  paint();
  enter(tasks);
 }

 /* ---------- Chandranidhi: Today's budget ---------- */
 function budget(){
  const card=pad.querySelector('.balance'),output=card.querySelector('output'),extra=pad.querySelector('#extra');
  const inputs=[...pad.querySelectorAll('.money-line input')];
  const inr=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
  const chips=el('div','chips');
  chips.append(el('span',null,'Tap to spend:'));
  [['☕','Chai',20],['🛺','Auto',80],['🍕','Pizza',250],['🎬','Movie',300]].forEach(([icon,name,cost])=>{
   const b=el('button',null,icon+' '+name+' ₹'+cost);b.type='button';
   b.onclick=()=>{
    extra.value=Math.min(99999999,(Number(extra.value)||0)+cost);
    drop(b,icon,cost);
    extra.dispatchEvent(new Event('input',{bubbles:true}));
   };
   chips.append(b);
  });
  card.before(chips);
  const view=el('div','view');view.setAttribute('aria-hidden','true');
  view.innerHTML='<div class="jar"><div class="water"><svg viewBox="0 0 200 20" preserveAspectRatio="none"><path d="M0 10q25-10 50 0t50 0t50 0t50 0V20H0Z"/></svg></div><b></b></div><div class="figures"><strong></strong><p></p></div>';
  card.prepend(view);
  const jar=view.querySelector('.jar'),water=view.querySelector('.water'),share=jar.querySelector('b'),
        big=view.querySelector('strong'),mood=view.querySelector('p');
  let shown=0,run=0,wasOver=false;
  function count(to){
   cancelAnimationFrame(run);
   const from=shown,start=performance.now();
   const text=v=>big.textContent=inr.format(Math.abs(v))+(to<0?' over budget':' left today');
   if(calm.matches){shown=to;text(to);return}
   const step=now=>{const t=Math.min(1,(now-start)/700),v=from+(to-from)*(1-Math.pow(1-t,3));shown=v;text(v);if(t<1)run=requestAnimationFrame(step)};
   run=requestAnimationFrame(step);
  }
  function drop(button,icon,cost){
   if(calm.matches)return;
   const a=spot(button),b=spot(jar);
   const coin=el('i','coin',icon);coin.style.cssText='left:'+a.x+'px;top:'+a.y+'px';fx.append(coin);
   coin.animate([{transform:'translate(-50%,-50%) scale(1)'},
    {transform:'translate('+((b.x-a.x)/2)+'px,'+((b.y-a.y)/2-70)+'px) scale(1.6) rotate(180deg)',offset:.5},
    {transform:'translate('+(b.x-a.x)+'px,'+(b.y-a.y)+'px) scale(.5) rotate(360deg)'}],{duration:620,easing:'ease-in'}).onfinish=()=>{
     coin.remove();
     jar.animate([{transform:'scale(1)'},{transform:'scale(1.12,.9)'},{transform:'scale(.95,1.06)'},{transform:'scale(1)'}],{duration:380});
     const tag=el('i','spent-tag','−₹'+cost);const j=spot(jar);tag.style.cssText='left:'+j.x+'px;top:'+(j.y-40)+'px';fx.append(tag);
     tag.animate([{opacity:0,transform:'translate(-50%,8px)'},{opacity:1,transform:'translate(-50%,-14px)',offset:.3},{opacity:0,transform:'translate(-50%,-46px)'}],{duration:900}).onfinish=()=>tag.remove();
   };
  }
  function paint(){
   const bad=inputs.some(i=>!i.validity.valid);
   card.classList.toggle('bad',bad); // budget.js then shows its own message
   if(bad)return;
   const [total,...costs]=inputs.map(i=>Number(i.value)||0);
   const left=total-costs.reduce((s,c)=>s+c,0);
   const pct=total>0?Math.max(0,Math.min(100,left*100/total)):0;
   water.style.height=pct+'%';
   share.textContent=Math.round(pct)+'%';
   jar.classList.toggle('low',pct<55);
   mood.textContent=left<0?'Over today. Tomorrow is a fresh start.':pct>=60?'Plenty left. Enjoy your day!':pct>=30?'Doing fine. Spend with care.':left===0?'All used up for today.':'Go gently for the rest of today.';
   count(Math.round(left));
   if(left<0&&!wasOver)move(card,[{transform:'translateX(0)'},{transform:'translateX(-10px)'},{transform:'translateX(9px)'},{transform:'translateX(-6px)'},{transform:'translateX(0)'}],{duration:420});
   wasOver=left<0;
  }
  pad.addEventListener('input',paint);
  pad.querySelector('#reset').addEventListener('click',()=>{paint();burst(jar,18,80)});
  paint();
  enter([...pad.querySelectorAll('.money-line'),chips,card]);
 }
})();
