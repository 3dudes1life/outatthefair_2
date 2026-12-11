const toggle=document.querySelector('[data-legacy-toggle]');
const links=document.querySelector('[data-legacy-links]');
if(toggle&&links){toggle.addEventListener('click',()=>{const open=links.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Close':'Menu'});links.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>links.classList.remove('open')))}
