const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=!matchMedia('(pointer:coarse)').matches;

/* reveal on scroll, count up numbers */
function count(el){
  const end=parseInt(el.textContent),tail=el.textContent.replace(/\d+/,'');if(calm)return;
  const t0=performance.now();
  (function f(t){const k=Math.min(1,Math.max(0,(t-t0)/1300));el.textContent=Math.round(end*(1-(1-k)**4))+(k<1?'':tail);if(k<1)requestAnimationFrame(f)})(t0);
}
const seen=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;seen.unobserve(e.target);e.target.classList.add('in');$$('[data-n]',e.target).forEach(count);
}),{threshold:.12});
$$('[data-r]').forEach(e=>seen.observe(e));

/* portrait depth, magnetic buttons */
if(fine&&!calm){
  const pic=$('.portrait'),ghosts=$$('.ghost');
  addEventListener('pointermove',e=>{
    if(scrollY<innerHeight){pic.style.setProperty('--px',(e.clientX/innerWidth-.5)*2);pic.style.setProperty('--py',(e.clientY/innerHeight-.5)*2)}
    ghosts.forEach(g=>{const b=g.getBoundingClientRect();if(b.bottom>-200&&b.top<innerHeight+200){g.style.setProperty('--mx',e.clientX-b.left+'px');g.style.setProperty('--my',e.clientY-b.top+'px')}});
  },{passive:true});
  $$('.btn').forEach(b=>{
    b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.3}px)`});
    b.addEventListener('pointerleave',()=>b.style.transform='');
  });
}

/* experience line, current nav item */
const line=$('.line'),links=$$('nav a:not(.logo)');
function onScroll(){
  const b=line.getBoundingClientRect();line.style.setProperty('--p',calm?1:Math.min(1,Math.max(0,(innerHeight*.72-b.top)/b.height)));
  links.forEach(a=>{const r=$(a.hash).getBoundingClientRect();a.classList.toggle('on',r.top<innerHeight*.4&&r.bottom>innerHeight*.4)});
}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* process plan */
const detail=$('.detail'),phases=$$('.phase');
function show(p){
  phases.forEach(x=>x.setAttribute('aria-pressed',x===p));
  $('h3',detail).textContent=p.dataset.title;$('p',detail).textContent=p.dataset.text;
  $('ul',detail).replaceChildren(...p.dataset.docs.split('|').map(d=>Object.assign(document.createElement('li'),{textContent:d})));
  detail.classList.remove('swap');void detail.offsetWidth;detail.classList.add('swap');
}
phases.forEach(p=>p.addEventListener('click',()=>show(p)));show(phases[0]);

/* demo 1: waiting list */
{
  const d=$('#clinic'),say=$('.say',d),times=['10:00','10:30','11:00'];
  let next=7,booked=[1,2,3],wait=[4,5,6];
  const draw=fresh=>{
    $('.slots',d).replaceChildren(...booked.map((n,i)=>{
      const li=document.createElement('li'),b=document.createElement('button');li.append(`${times[i]}  Patient ${n}`,b);
      b.type='button';b.textContent='Cancel';b.setAttribute('aria-label',`Cancel ${times[i]}, patient ${n}`);if(i===fresh)li.className='new';
      b.onclick=()=>{const up=wait.shift();booked[i]=up;wait.push(next++);draw(i);$$('.slots button',d)[i].focus({preventScroll:true});say.textContent=`Patient ${n} cancelled. Patient ${up} moved up to ${times[i]}.`};
      return li}));
    $('.queue',d).replaceChildren(...wait.map(n=>Object.assign(document.createElement('li'),{textContent:'Patient '+n})));
  };draw();
}

/* demo 2: dispatch */
{
  const d=$('#dispatch'),path=$('.done',d),van=$('.van',d),btn=$('button',d),say=$('.say',d),len=path.getTotalLength();
  path.style.setProperty('--len',len);
  const at=k=>{const p=path.getPointAtLength(len*k);van.setAttribute('transform',`translate(${p.x} ${p.y})`);path.style.setProperty('--off',len*(1-k))};at(0);
  btn.onclick=()=>{
    btn.disabled=true;say.textContent='On the way.';const t0=performance.now(),dur=calm?1:3600;
    (function f(t){const k=Math.min(1,Math.max(0,(t-t0)/dur));at(k<.5?2*k*k:1-(2-2*k)**2/2);
      if(k<1)requestAnimationFrame(f);else{say.textContent='Arrived at the patient.';btn.disabled=false;btn.textContent='Send again'}})(t0);
  };
}

/* demo 3: class booking */
{
  const d=$('#studio'),w=$('.week',d),say=$('.say',d),days=['Mon','Tue','Wed','Thu','Fri'],full=[2,5,11];let i=0;
  w.append(document.createElement('span'),...days.map(x=>Object.assign(document.createElement('span'),{textContent:x})));
  ['7 am','9 am','6 pm'].forEach(t=>{
    w.append(Object.assign(document.createElement('span'),{textContent:t}));
    days.forEach(day=>{
      const b=document.createElement('button');b.type='button';b.disabled=full.includes(i++);b.setAttribute('aria-label',`${day} ${t}${b.disabled?', full':''}`);
      if(!b.disabled){b.setAttribute('aria-pressed',false);b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);b.textContent=on?'✓':'';say.textContent=on?`Booked: ${day} at ${t}. Tap again to cancel.`:`${day} at ${t} is open again.`}}
      w.append(b);
    });
  });
}

/* skills room: round tools with simple physics */
{
  const room=$('.room'),pit=$('.pit'),portal=$('.portal'),again=$('.again');
  const T=[['Jira','jira','#0052cc'],['Redmine','redmine','#a4161a'],['GitHub','github','#30363d'],['Notion','notion','#454545'],['Slack','slack','#5b1f5e'],['MS Teams','microsoftteams','#5059c9'],['Sheets','googlesheets','#188038'],['Power BI','powerbi','#8a6500'],['Figma','figma','#c23a16'],['Illustrator','adobeillustrator','#8f4a00'],['Canva','canva','#007c82'],['Postman','postman','#c94a1a'],['Python','python','#2f6595'],['React','react','#146c84'],['Node.js','nodedotjs','#3c7a34'],['Laravel','laravel','#c4271b'],['MySQL','mysql','#2f6079'],['MongoDB','mongodb','#2d7a34'],['Firebase','firebase','#a35a00'],['TensorFlow','tensorflow','#b84f00']];
  let W,H,D,B=[],raf=0,still=0,held=null,timers=[];
  const els=T.map(([n,s,c])=>{const e=document.createElement('div');e.className='tool';e.style.setProperty('--c',c);
    const im=new Image();im.alt='';im.draggable=false;im.onerror=()=>im.remove();im.src=`https://cdn.jsdelivr.net/npm/simple-icons@11.0.0/icons/${s}.svg`;e.append(im,n);return e});
  const size=()=>{W=room.clientWidth;H=room.clientHeight-(W<600?58:34);D=W<600?74:Math.min(116,Math.max(88,W/12));pit.style.setProperty('--d',D+'px')};
  const paint=()=>B.forEach(b=>b.e.style.transform=`translate(${b.x-D/2}px,${b.y-D/2}px) rotate(${b.a}rad)`);
  function step(){
    const r=D/2,L=W*.05,n=4;let move=0;
    for(let s=0;s<n;s++){
      for(const b of B){
        if(b===held){b.vx=Math.max(-26,Math.min(26,(b.tx-b.x)*.3));b.vy=Math.max(-26,Math.min(26,(b.ty-b.y)*.3))}else b.vy+=.55/n;
        b.vx*=.998;b.vy*=.998;b.x+=b.vx/n;b.y+=b.vy/n;
        if(b.x<L+r){b.x=L+r;b.vx=Math.abs(b.vx)*.4}if(b.x>W-L-r){b.x=W-L-r;b.vx=-Math.abs(b.vx)*.4}
        if(b.y<r){b.y=r;b.vy=Math.abs(b.vy)*.4}
        if(b.y>H-r){b.y=H-r;b.vy=b.vy>1?-b.vy*.35:0;b.vx*=.97}
      }
      for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){
        const p=B[i],q=B[j];let dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||.01;if(d>=D)continue;
        dx/=d;dy/=d;const o=(D-d)*.5*.8;p.x-=dx*o;p.y-=dy*o;q.x+=dx*o;q.y+=dy*o;
        const v=(q.vx-p.vx)*dx+(q.vy-p.vy)*dy;if(v<0){const k=v*(v<-1.5?.65:.5);p.vx+=k*dx;p.vy+=k*dy;q.vx-=k*dx;q.vy-=k*dy}
      }
    }
    for(const b of B){b.va=(b.va+b.vx*.0025-b.a*.012)*.93;b.a+=b.va;move=Math.max(move,Math.hypot(b.x-b.px,b.y-b.py));b.px=b.x;b.py=b.y}
    paint();still=move<.12&&!held&&B.length===T.length?still+1:0;
    raf=still>50?0:requestAnimationFrame(step);
  }
  const wake=()=>{still=0;if(!raf)raf=requestAnimationFrame(step)};
  const add=(i,x,y)=>{const e=els[i],b={e,x,y,px:x,py:y,vx:(Math.random()-.5)*9,vy:2,a:(Math.random()-.5)*1.4,va:0};e._b=b;B.push(b);pit.append(e)};
  function drop(){
    timers.forEach(clearTimeout);timers=[];B=[];pit.replaceChildren();size();
    if(calm){const per=Math.floor(W*.88/(D+8));T.forEach((_,i)=>{const row=Math.floor(i/per);add(i,W*.06+D/2+(i%per)*(D+8),H-D/2-row*(D+8));B[i].a=0});paint();return}
    portal.classList.add('open');
    T.forEach((_,i)=>timers.push(setTimeout(()=>{add(i,W/2+(Math.random()-.5)*Math.min(200,W*.3),158+D*.2);wake()},600+i*170)));
    timers.push(setTimeout(()=>portal.classList.remove('open'),900+T.length*170));
  }
  const pos=e=>{const b=room.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
  pit.addEventListener('pointerdown',e=>{const t=e.target.closest('.tool');if(!t||calm)return;held=t._b;[held.tx,held.ty]=pos(e);pit.setPointerCapture(e.pointerId);wake()});
  pit.addEventListener('pointermove',e=>{if(held)[held.tx,held.ty]=pos(e)});
  ['pointerup','pointercancel'].forEach(n=>pit.addEventListener(n,()=>held=null));
  again.onclick=drop;if(calm)again.hidden=true;
  let w0=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w0&&B.length){w0=innerWidth;size();wake()}});
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();drop()}},{threshold:.4}).observe(room);
}

/* accounts: pick an icon, the card turns over, its chip opens the profile */
{
  const card=$('.bank'),front=$('.front',card),chip=$('.chip',card),picks=$$('.pick'),say=$('.tapsay');let open=null,t;
  const fill=b=>{
    const d=b.dataset;front.className='face front '+d.k;$('.brand',front).innerHTML=$('svg',b).outerHTML+(d.word?`<span>${d.word}</span>`:'');
    $('.stat small',front).textContent=d.label;$('.stat b',front).textContent=d.stat;$('.url',front).textContent=d.url;
    chip.href=d.href;chip.setAttribute('aria-label',`Open my ${d.name} page in a new tab`);
  };
  const turn=b=>{open=b;picks.forEach(p=>p.setAttribute('aria-pressed',p===b));card.classList.toggle('on',!!b);front.inert=!b;say.textContent=b?`${b.dataset.name} card shown. Click the chip to open it.`:'Click an icon to show its card'};
  picks.forEach(b=>b.addEventListener('click',()=>{
    clearTimeout(t);if(open===b)return turn(null);
    if(open){turn(null);t=setTimeout(()=>{fill(b);turn(b)},calm?0:420)}else{fill(b);turn(b)}
  }));
  fill(picks[0]);turn(null);
  if(fine&&!calm){
    card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;card.style.setProperty('--ty',(x-.5)*16+'deg');card.style.setProperty('--tx',(.5-y)*14+'deg');card.style.setProperty('--sx',x*100+'%')});
    card.addEventListener('pointerleave',()=>['--ty','--tx'].forEach(v=>card.style.removeProperty(v)));
  }
}

/* certificate viewer: the links still open the image if this can't run */
{
  const v=$('.viewer'),all=$$('.see'),pic=$('img',v),steps=$$('[data-go]',v);let at=0;
  const put=i=>{at=(i+all.length)%all.length;const a=all[at];$('h3',v).textContent=a.dataset.name;$('.vbar p',v).textContent=a.dataset.org;
    pic.src=a.href;pic.alt=`Certificate: ${a.dataset.name}, ${a.dataset.org}, awarded to Navin Vishwakarma`;$('.full',v).href=a.href;
    const c=$('.verify',v),u=a.dataset.verify;c.hidden=!u;if(u){c.href=u;c.textContent='Verify on '+(u.includes('credly')?'Credly':'Coursera')}};
  steps.forEach(b=>{b.hidden=all.length<2;b.onclick=()=>put(at+ +b.dataset.go)});
  all.forEach((a,i)=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();put(i);v.showModal()}));
  $('.vclose',v).onclick=()=>v.close();
  v.addEventListener('click',e=>{if(e.target!==v)return;const r=v.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)v.close()});
  v.addEventListener('keydown',e=>{if(all.length>1&&/^Arrow(Left|Right)$/.test(e.key))put(at+(e.key==='ArrowRight'?1:-1))});
}

$('#copy').onclick=async e=>{
  try{await navigator.clipboard.writeText('navin.cvish@gmail.com');e.target.textContent='Copied'}catch{e.target.textContent='Copy failed'}
  setTimeout(()=>e.target.textContent='Copy email',1800);
};
