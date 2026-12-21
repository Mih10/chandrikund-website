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
 let previousData,requestId;
 form.onsubmit=e=>{
  e.preventDefault();
  if(!idea.value.trim()){idea.value=idea.placeholder;update()}
  const body='Name: '+person.value.trim()+'\nEmail: '+email.value.trim()+'\nProject: '+project.value+'\n\n'+idea.value.trim();
  status.className='';
  status.textContent='Your email app should open with your message. Press Send there. If it does not open, write to hello@chandrikund.com.';
  location.href='mailto:hello@chandrikund.com?subject='+encodeURIComponent('Project inquiry: '+project.value)+'&body='+encodeURIComponent(body);
 };
 const sendByServer=async e=>{
  e.preventDefault();
  if(send.disabled)return;
  if(!idea.value.trim()){idea.value=idea.placeholder;update()}
  status.className='error';
  if(location.protocol==='file:'){
   status.textContent='Open the website through a web server to send inquiries. This local file cannot send email.';
   return;
  }
  const payload={name:person.value.trim(),email:email.value.trim(),project:project.value,message:idea.value.trim()};
  const key=JSON.stringify(payload);
  if(previousData!==key){
    requestId=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
    previousData=key;
  }
  payload.id=requestId;
  const controls=[...form.querySelectorAll('button,input,textarea')].filter(el=>!el.disabled);
  controls.forEach(el=>el.disabled=true);
  send.textContent='Sending…';
  status.textContent='';
  try{
   for(let attempt=0;attempt<3;attempt++){
    const abort=new AbortController();
    const timer=setTimeout(()=>abort.abort(),7000);
    try{
     const response=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload),signal:abort.signal});
     if(response.status===400||response.status===429){
       status.textContent=response.status===429?'Please wait a minute before retrying. Your message is still here.':'Please check your name and email, then try again.';
       return;
     }
     if(response.status!==202||(await response.json()).success!==true)throw Error();
     break;
    }catch(err){
     if(attempt===2)throw err;
     await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)));
    }finally{clearTimeout(timer)}
   }
   previousData=null;
   form.reset();
   status.className='';
   status.textContent='Thank you! We received your inquiry.';
  }catch{
   status.textContent='We couldn’t confirm submission. Your message is still here. Please retry or email hello@chandrikund.com.';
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
