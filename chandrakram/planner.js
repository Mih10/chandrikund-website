const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pad=document.querySelector('.pad');
const tasks=[...pad.querySelectorAll('.task-line')];
const output=pad.querySelector('output');
function updateTasks(){
 let count=0;
 tasks.forEach(row=>{
   const [box,text]=row.querySelectorAll('input');
   box.disabled=!text.value.trim();
   if(box.disabled)box.checked=false;
   if(box.checked)count++;
 });
 pad.querySelector('.progress-track div').style.width=count*100/3+'%';
 output.textContent=count===3?'All three done. Nice work!':count+' of 3 complete';
}
pad.oninput=e=>{
 if(e.target.type==='text')e.target.previousElementSibling.checked=false;
 updateTasks();
 if(e.target.checked&&!reduced.matches){
  e.target.animate([{scale:1},{scale:1.28},{scale:1}],{duration:280});
  if(tasks.every(row=>row.querySelector('input').checked)){
   output.animate([{translate:'0 8px',opacity:.25},{translate:'0 0',opacity:1}],{duration:400});
  }
 }
};
document.querySelector('#reset').onclick=()=>{
 tasks.forEach(row=>{
  const [box,text]=row.querySelectorAll('input');
  box.checked=false;text.value=text.defaultValue;
 });
 updateTasks();
};
const buttons=document.querySelectorAll('.switches button'),screen=document.querySelector('#screen');
buttons.forEach(button=>button.onclick=()=>{
 if(button.getAttribute('aria-pressed')==='true')return;
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 screen.src='../img/kram-'+button.dataset.screen+'.webp?v=7';
 screen.alt='Chandrakram '+button.querySelector('strong').textContent+' screen';
 if(!reduced.matches)screen.animate([{opacity:.25,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:380});
});
const phone=document.querySelector('.show-phone');
phone.onpointermove=e=>{
 if(reduced.matches||e.pointerType!=='mouse')return;
 const r=phone.getBoundingClientRect();
 phone.style.setProperty('--tilt',(e.clientX-r.left-r.width/2)/r.width*18+'deg');
};
phone.onpointerleave=()=>phone.style.removeProperty('--tilt');
const walk=document.querySelector('#walkthrough');
walk.querySelector('.close').onclick=()=>walk.close();
walk.onclick=e=>{
 const r=walk.getBoundingClientRect();
 if(e.target===walk&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))walk.close();
};
const [back,toggle,forward]=walk.querySelectorAll('.tour-controls button');
let frame=0,playing=false,timer;
function schedule(){
 clearTimeout(timer);
 toggle.textContent=playing?'Pause':frame===buttons.length-1?'Replay':'Play';
 if(playing&&!document.hidden)timer=setTimeout(()=>{
  if(frame===buttons.length-1){playing=false;schedule()}else showFrame(frame+1);
 },4600);
}
function showFrame(index){
 frame=(index+buttons.length)%buttons.length;
 const b=buttons[frame],image=walk.querySelector('.demo-image');
 image.src='../img/kram-'+b.dataset.screen+'.webp?v=7';
 image.alt=b.querySelector('strong').textContent+' screen';
 walk.querySelector('#tour-title').textContent=b.querySelector('strong').textContent;
 walk.querySelector('#description').textContent=b.querySelector('small').textContent;
 walk.querySelector('#position').textContent='0'+(frame+1)+' / 0'+buttons.length;
 if(!reduced.matches)image.animate([{opacity:.25,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:350});
 schedule();
}
document.querySelector('.play-demo').onclick=()=>{walk.showModal();playing=true;showFrame(0)};
walk.onclose=()=>{playing=false;clearTimeout(timer)};
toggle.onclick=()=>{playing=!playing;if(playing&&frame===buttons.length-1)showFrame(0);else schedule()};
back.onclick=()=>{playing=false;showFrame(frame-1)};
forward.onclick=()=>{playing=false;showFrame(frame+1)};
document.addEventListener('visibilitychange',()=>{if(walk.open)schedule()});

