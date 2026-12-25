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
 // "I'm not a robot" box (Google reCAPTCHA). Off while the site key is empty.
 // The site key is public. The secret key is only in the Google script, never here.
 const SITE_KEY='6LdN9VAuAAAAALpHg9ObGVCl_d4zzgRxVFKQYNkI';
 const isLocal=['localhost','127.0.0.1'].includes(location.hostname);
 const humanKey=isLocal?'6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI':SITE_KEY; // Google's test key on this computer
 let token='',widget=null;
 if(humanKey){
  document.querySelector('.privacy-note').append(' Google reCAPTCHA protects this form from bots.');
  const box=$('human');
  const fit=()=>{ // the box is 304 x 78; shrink it a little on narrow phones
   const scale=Math.min(1,box.parentElement.clientWidth/304);
   box.style.cssText='width:304px;height:'+Math.ceil(78*scale)+'px;margin:0 0 14px;transform-origin:left top;transform:scale('+scale+')';
  };
  window.onHumanReady=()=>{
   fit();addEventListener('resize',fit);
   widget=grecaptcha.render(box,{sitekey:humanKey,theme:'light',
    callback:t=>{token=t;status.textContent=''},'expired-callback':()=>{token=''},'error-callback':()=>{token=''}});
  };
  const load=()=>{
   const s=document.createElement('script');
   s.src='https://www.google.com/recaptcha/api.js?onload=onHumanReady&render=explicit';
   s.onerror=()=>{s.remove();form.addEventListener('focusin',load,{once:true})};
   document.head.append(s);
  };
  // Loads only when the visitor scrolls near the form.
  new IntersectionObserver((seen,watch)=>{if(seen.some(e=>e.isIntersecting)){watch.disconnect();load()}},{rootMargin:'300px'}).observe(form);
 }
 // Five messages a day from one browser, whatever email is typed.
 const today=()=>new Date().toDateString();
 const sentToday=()=>{try{const s=JSON.parse(localStorage.getItem('inquiries'));return s&&s.day===today()?s.n:0}catch{return 0}};
 const countSent=()=>{try{localStorage.setItem('inquiries',JSON.stringify({day:today(),n:sentToday()+1}))}catch{}};
 form.onsubmit=async e=>{
  e.preventDefault();
  if(send.disabled)return;
  if(!idea.value.trim()){idea.value=idea.placeholder;update()}
  status.className='error';
  if(sentToday()>=5){status.textContent='You have sent 5 messages today. Please email us at hello@chandrikund.com.';return}
  if(humanKey&&!token){status.textContent='Please tick "I\'m not a robot", then press Send. You can also email hello@chandrikund.com.';return}
  const payload={name:person.value.trim(),email:email.value.trim(),project:project.value,message:idea.value.trim(),website:(form.elements.website||{}).value||'',token};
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
    countSent();
    form.reset();
    status.className='';
    status.textContent='Thank you! We received your inquiry.';
   }else if(result.reason==='wait'){
    status.textContent='Please wait a minute before sending another message. Your message is still here.';
   }else if(result.reason==='daily'){
    status.textContent='You have sent 5 messages today. Please email us at hello@chandrikund.com.';
   }else if(result.reason==='full'){
    status.textContent='We have received many messages today. Please email us at hello@chandrikund.com.';
   }else if(result.reason==='human'){
    status.textContent='Please tick "I\'m not a robot" again, then press Send.';
   }else if(result.reason==='invalid'){
    status.textContent='Please check your name, email and message, then try again.';
   }else{
    status.textContent=fail;
   }
  }catch{
   status.textContent=fail;
  }finally{
   if(widget!==null&&token){token='';grecaptcha.reset(widget)} // each tick works once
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
