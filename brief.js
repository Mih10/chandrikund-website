(()=>{
 const $=id=>document.getElementById(id);
 const form=$('brief'), {person,email,idea}=form.elements;
 const messages={
   'Mobile app':"I'd like to build a mobile app. Could you help me choose the features for a first version and estimate the cost and timeline?",
   Website:"I need a website that showcases my work and makes it easy for visitors to contact me. Could you share a design proposal and quote?",
   'AI tool':"I'd like to use AI to automate repetitive work. Could we discuss which tasks to start with and what a prototype would cost?",
   Other:"I have a project in mind and would like some guidance. Could we schedule a call to discuss my idea and the next steps?"
 };
 const project=form.elements.project;
 function update(){
   const previous=idea.placeholder;
   idea.placeholder=messages[project.value];
   if(previous && idea.value===previous) idea.value=idea.placeholder;
   idea.setCustomValidity('');
   [person,email,idea].forEach((el,i)=>$('steps').children[i].classList.toggle('done',!!el.value.trim()&&el.validity.valid));
 }
 idea.onkeydown=e=>{
   if(e.key!=='Tab'||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||idea.value.trim())return;
   idea.value=idea.placeholder;
   idea.dispatchEvent(new Event('input',{bubbles:true}));
 };
 form.oninput=update;
 [person,email].forEach((el,i)=>el.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(el.reportValidity())[email,idea][i].focus()}
 });
 update();
 const send=$('sendInquiry'),status=$('sendStatus');
 send.disabled=false;
 form.addEventListener('input',()=>{status.textContent=''});
 const ENDPOINT='https://script.google.com/macros/s/AKfycbz-5mg_wZC8vQ4qMriXLAtts13IuVCqODdI9A9vM_T0LCA_tfaAXJoXKEcfdPIVvvmqYg/exec';
 form.onsubmit=async e=>{
  e.preventDefault();
  if(send.disabled)return;
  if(!idea.value.trim()){idea.value=idea.placeholder;update()}
  status.className='error';
  const payload={name:person.value.trim(),email:email.value.trim(),project:project.value,message:idea.value.trim(),website:(form.elements.website||{}).value||''};
  const controls=[...form.querySelectorAll('button,input,textarea')].filter(el=>!el.disabled);
  controls.forEach(el=>el.disabled=true);
  send.textContent='Sending…';
  status.textContent='';
  const fail='We could not send your message. It is still here. Please try again, or email hello@chandrikund.com.';
  try{
   const abort=new AbortController();
   const timer=setTimeout(()=>abort.abort(),20000);
   // Plain text keeps this a simple request, so the browser sends it straight away.
   const response=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),signal:abort.signal});
   clearTimeout(timer);
   const result=await response.json();
   if(result.success){
    form.reset();
    status.className='';
    status.textContent='Thank you! We received your inquiry.';
   }else if(result.reason==='wait'){
    status.textContent='Please wait a minute before sending another message. Your message is still here.';
   }else if(result.reason==='invalid'){
    status.textContent='Please check your name, email and message, then try again.';
   }else{
    status.textContent=fail;
   }
  }catch{
   status.textContent=fail;
  }finally{
   controls.forEach(el=>el.disabled=false);
   send.innerHTML='Send inquiry <span>→</span>';
   update();
   status.scrollIntoView({block:'nearest'});
  }
 };
 const wave=document.createElementNS('http://www.w3.org/2000/svg','svg');
 wave.setAttribute('viewBox','0 0 700 180');
 for(let i=0;i<30;i++){
  const path=document.createElementNS(wave.namespaceURI,'path');
  path.setAttribute('d','M-10 '+(70+i*3)+' C180 '+(250-i*6)+' 240 '+(-140+i*12)+' 420 '+(95+i*2)+' S620 '+(15+i*8)+' 730 52');
  path.style.stroke='hsl('+(185+i*1.9)+' 95% 72% / .54)';
  path.style.animationDelay=(-i*.13)+'s';
  wave.append(path);
 }
 document.querySelector('.signal').append(wave);
})();
