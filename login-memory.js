(()=>{
 'use strict';
 const $=id=>document.getElementById(id),password=$('loginPassword'),remember=$('rememberPw');
 const key='dcm-partner-remember-code',old='dcm-partner-remember-password';
 try{
  localStorage.removeItem('dcm-partner-remember-id');
  const code=localStorage.getItem(key)||localStorage.getItem(old);
  if(code){password.value=code;remember.checked=true;}
  localStorage.removeItem(old);
 }catch(_){}
 function persist(){
  try{
   if(remember.checked&&password.value)localStorage.setItem(key,password.value);
   else localStorage.removeItem(key);
  }catch(_){}
 }
 function reveal(visible){
  password.type=visible?'text':'password';
  $('reveal').textContent=visible?'숨기기':'표시';
  $('reveal').setAttribute('aria-pressed',String(visible));
 }
 $('reveal').onclick=()=>reveal(password.type==='password');
 password.addEventListener('input',persist);
 remember.addEventListener('change',persist);
 $('loginBtn').addEventListener('click',persist);
 window.addEventListener('dcm-partner-logged-out',()=>reveal(false));
})();
