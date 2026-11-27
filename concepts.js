document.querySelector('[data-size]')?.addEventListener('click',function(){const large=document.documentElement.classList.toggle('bigger');this.setAttribute('aria-pressed',String(large));this.textContent=large?'Standard text':'A+ Bigger text';});
document.querySelectorAll('[data-dialog]').forEach(button=>button.addEventListener('click',()=>document.getElementById(button.dataset.dialog).showModal()));
document.querySelectorAll('[data-close]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
