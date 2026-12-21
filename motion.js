(() => {
 const root=document.body, hero=document.querySelector('.dawn');
 const devices=hero.querySelector('.devices'), toggle=document.querySelector('#motionSwitch');
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 const labels=[
  ["Today's tasks","Weekly calendar","Focus list","Your wins"],
  ["Monthly expenses","Today's budget","Daily spending","Subscriptions","Month in review"]
 ];
 const files=[
  ["kram-1","kram-banner-2","kram-banner-3","kram-banner-4"],
  ["nidhi-1","nidhi-home-1","nidhi-home-2","nidhi-home-3","nidhi-home-4"]
 ];
 const phones=[...devices.querySelectorAll('a')];
 let paused=false,visible=true,frame=0,timer;
 const running=()=>!paused&&!preference.matches&&visible&&!document.hidden;
 function schedule(){
   clearTimeout(timer);
   if(running()) timer=setTimeout(changeScreens,5200);
 }
 function changeScreens(){
   if(!running()) return;
   if(devices.matches(':hover,:focus-within')) return schedule();
   frame++;
   phones.forEach((phone,i)=>{
     const old=phone.querySelector('img'), shot=new Image();
     const n=frame%files[i].length, label=(i?'Chandranidhi':'Chandrakram')+' — '+labels[i][n];
     shot.className='next-shot';
     shot.alt='';
     shot.src='img/'+files[i][n]+'.webp?v=7';
     shot.decode().then(()=>{
       if(!running()||old!==phone.firstElementChild)return;
       phone.append(shot);
       const slide=shot.animate([{opacity:0,transform:'translateX(12%)'},{opacity:1,transform:'none'}],{duration:520,delay:i*220,easing:'ease-out',fill:'both'});
       slide.onfinish=()=>{
         old.remove();shot.className='';shot.alt=label;slide.cancel();
       };
     }).catch(()=>{});
   });
   schedule();
 }
 function resetTilt(){devices.style.removeProperty('--pitch');devices.style.removeProperty('--yaw')}
 function update(){
   toggle.hidden=preference.matches;
   root.classList.toggle('paused',paused);
   root.classList.toggle('out-of-view',!visible);
   const label=paused?'Play animations':'Pause animations';
   toggle.title=label;toggle.setAttribute('aria-label',label);
   if(!running()){
     resetTilt();
     devices.querySelectorAll('.next-shot').forEach(el=>el.getAnimations().forEach(a=>a.finish()));
   }
   schedule();
 }
 toggle.onclick=()=>{paused=!paused;update()};
 hero.onpointermove=e=>{
   if(e.pointerType!=='mouse'||!running())return;
   const r=hero.getBoundingClientRect();
   devices.style.setProperty('--pitch',(0.5-(e.clientY-r.top)/r.height)*9+'deg');
   devices.style.setProperty('--yaw',(e.clientX/r.width-.5)*14+'deg');
 };
 hero.onpointerleave=resetTilt;
 document.querySelectorAll('.work').forEach(card=>card.onpointermove=e=>{
   if(paused||preference.matches||e.pointerType!=='mouse')return;
   const r=card.getBoundingClientRect();
   card.style.setProperty('--lightX',e.clientX-r.left+'px');
   card.style.setProperty('--lightY',e.clientY-r.top+'px');
 });
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(hero);
 document.addEventListener('visibilitychange',update);
 preference.addEventListener('change',update);
 update();
})();

