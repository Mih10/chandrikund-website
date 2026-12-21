const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pad=document.querySelector('.pad');
const fields=[...pad.querySelectorAll('input')];
const output=pad.querySelector('output');
const bar=pad.querySelector('.progress-track div');
const currency=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2});
function calculate(){
 const invalid=fields.some(input=>!input.validity.valid);
 const [budget,...costs]=fields.map(input=>Math.round(Number(input.value)*100));
 const spent=costs.reduce((sum,cost)=>sum+cost,0);
 const balance=budget-spent;
 const percent=budget>0 ? Math.min(100,100*spent/budget) : spent?100:0;
 document.querySelector('#spent').textContent=invalid?'':currency.format(spent/100)+' spent of '+currency.format(budget/100);
 if(!reduced.matches && !invalid) {
   output.getAnimations().forEach(a=>a.cancel());
   output.animate([{transform:'translateY(4px)',opacity:.7},{transform:'translateY(0)',opacity:1}],{duration:280});
 }
 bar.style.width=(invalid?0:percent)+'%';
 pad.classList.toggle('over-budget',invalid||balance<0);
 output.textContent=invalid?'Use amounts from ₹0 to ₹9,99,99,999 with up to two decimal places.':currency.format(Math.abs(balance)/100)+(balance<0?' over budget':' left today');
}
pad.oninput=calculate;
document.querySelector('#reset').onclick=()=>{
 fields.forEach(field=>field.value=field.defaultValue);
 calculate();
};
calculate();
const buttons=document.querySelectorAll('.switches button'),screen=document.querySelector('#screen');
buttons.forEach(button=>button.onclick=()=>{
 if(button.getAttribute('aria-pressed')==='true')return;
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 screen.src='app-'+button.dataset.screen+'.webp';
 screen.alt='Chandranidhi '+button.querySelector('strong').textContent+' screen';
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
 toggle.textContent=playing?'Pause':frame===3?'Replay':'Play';
 if(playing&&!document.hidden)timer=setTimeout(()=>{
  if(frame===3){playing=false;schedule()}else showFrame(frame+1);
 },4600);
}
function showFrame(index){
 frame=(index+buttons.length)%buttons.length;
 const b=buttons[frame],image=walk.querySelector('.demo-image');
 image.src='app-'+b.dataset.screen+'.webp';
 image.alt=b.querySelector('strong').textContent+' screen';
 walk.querySelector('#tour-title').textContent=b.querySelector('strong').textContent;
 walk.querySelector('#description').textContent=b.querySelector('small').textContent;
 walk.querySelector('#position').textContent='0'+(frame+1)+' / 04';
 if(!reduced.matches)image.animate([{opacity:.25,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:350});
 schedule();
}
document.querySelector('.play-demo').onclick=()=>{walk.showModal();playing=true;showFrame(0)};
walk.onclose=()=>{playing=false;clearTimeout(timer)};
toggle.onclick=()=>{playing=!playing;if(playing&&frame===3)showFrame(0);else schedule()};
back.onclick=()=>{playing=false;showFrame(frame-1)};
forward.onclick=()=>{playing=false;showFrame(frame+1)};
document.addEventListener('visibilitychange',()=>{if(walk.open)schedule()});

