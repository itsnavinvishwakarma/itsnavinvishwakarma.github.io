/* shared by the home page and the project pages */
{
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=!matchMedia('(pointer:coarse)').matches,root=document.documentElement;
  if(fine&&!calm){
    addEventListener('pointermove',e=>{root.style.setProperty('--gx',e.clientX+'px');root.style.setProperty('--gy',e.clientY+'px')},{passive:true});
    /* three green strokes on every click */
    addEventListener('pointerdown',e=>{
      const s=document.createElement('span');s.className='spark';s.style.cssText=`left:${e.clientX}px;top:${e.clientY}px`;s.innerHTML='<i></i><i></i><i></i>';
      document.body.append(s);setTimeout(()=>s.remove(),500);
    });
  }
  /* resume buttons: the sheet drops into the pocket */
  document.querySelectorAll('.cv').forEach(a=>{
    const b=a.querySelector('b'),label=b.textContent;let t;
    a.addEventListener('click',()=>{clearTimeout(t);a.classList.remove('sent');void a.offsetWidth;a.classList.add('sent');b.textContent='Download started';
      t=setTimeout(()=>{a.classList.remove('sent');b.textContent=label},2600)});
  });
  /* back pill returns to the exact spot on the home page */
  const back=document.querySelector('.back');
  if(back)back.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||history.length<2||!document.referrer)return;
    const r=new URL(document.referrer);if(r.origin===location.origin&&/\/(index\.html)?$/.test(r.pathname)){e.preventDefault();history.back()}
  });
}
