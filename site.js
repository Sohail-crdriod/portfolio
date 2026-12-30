const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
all('.chips').forEach(group=>{
  group.replaceChildren(...group.textContent.split('|').map(name=>{
    const item=document.createElement('span'); item.textContent=name; return item;
  }));
});
const header=$('header'), menu=$('.menu'), hero=$('#home');
function toggleMenu(open){
  header.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
}
menu.onclick=()=>toggleMenu(!header.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&header.classList.contains('open')){toggleMenu(false);menu.focus()}
});
header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))toggleMenu(false)});
const links=all('nav a');
const sections=all('main>section');
function updateNav(){
  header.classList.toggle('solid',scrollY>30);
  const current=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.33).pop();
  links.forEach(link=>{
    const active=link.hash==='#'+current?.id;
    link.classList.toggle('active',active);
    if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll',updateNav,{passive:true});updateNav();
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
function localTime(){$('time').textContent=clock.format(new Date())+' IST'}
localTime();setInterval(localTime,10000);
const steps=[$('#step').textContent,
  'Amazon API Gateway provides a single entry point for website requests and routes them to the orchestration layer.',
  'The proposed EC2 layer coordinates the services needed for each request and collects their results.',
  'AI, search, analytics and serverless services support tasks such as product discovery and demand forecasting.'];
const nodes=all('.nodes button');
nodes.forEach((button,i)=>button.onclick=()=>{
  nodes.forEach(n=>n.setAttribute('aria-pressed',n===button));
  $('#step').textContent=steps[i];
});
$('.email button').onclick=async()=>{
  const email=$('.email a'),status=$('.email small');
  try{await navigator.clipboard.writeText(email.textContent.trim());status.textContent='Email copied'}
  catch{
    const range=document.createRange();range.selectNodeContents(email);
    const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
    status.textContent='Email selected. Use Copy to save it.';
  }
  setTimeout(()=>status.textContent='',3500);
};
const sky=$('.sky'), canvas=$('canvas'), ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches,visible=true,frame,elapsed=0,last=0;
const stars=Array.from({length:95},()=>({x:Math.random(),y:Math.random()*.78,r:Math.random()*1.15+.3,speed:Math.random()*7+2}));
function resize(){
  canvas.width=hero.clientWidth;canvas.height=hero.clientHeight;updateNav();
  if(innerWidth>850)toggleMenu(false);
}
resize();addEventListener('resize',resize);
function animate(t){
  frame=requestAnimationFrame(animate);
  if(t-last<33)return;
  elapsed+=Math.min(t-last,80)/1000;last=t;
  const w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  for(const s of stars){
    const x=(s.x*w+elapsed*s.speed*.45)%w;
    const y=(s.y*h-elapsed*s.speed+h)%h;
    ctx.globalAlpha=(.28+.22*Math.sin(elapsed+s.x*200))*Math.min(1,y/100,(h-y)/100);
    ctx.fillStyle=y>h*.37?'#ffae64':'#ebf4ff';
    ctx.beginPath();ctx.arc(x,y,s.r,0,Math.PI*2);ctx.fill();
  }
}
function refresh(){
  cancelAnimationFrame(frame);
  document.body.classList.toggle('still',paused);
  if(paused){sky.style.transform='none';ctx.clearRect(0,0,canvas.width,canvas.height)}
  if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(animate);
}
reduced.onchange=()=>{paused=reduced.matches;refresh()};
document.addEventListener('visibilitychange',refresh);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(hero);
hero.onpointermove=e=>{
  if(!paused&&e.pointerType==='mouse')sky.style.transform='translate('+((e.clientX/innerWidth-.5)*-20)+'px,'+((e.clientY/innerHeight-.5)*-16)+'px)';
};
hero.onpointerleave=()=>sky.style.transform='none';
refresh();
const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.isIntersecting){
      entry.target.classList.remove('waiting');
      reveal.unobserve(entry.target);
    }
  }
},{rootMargin:'0px 0px 40px'});
all('.block').forEach(block=>{
  if(block.getBoundingClientRect().top>innerHeight)block.classList.add('waiting');
  reveal.observe(block);
});

// Local files cannot reliably trigger a browser download.
if(location.protocol==='file:'){
  const resume=$('a[download]');
  resume.removeAttribute('download');
  resume.target='_blank';
  resume.rel='noopener';
}

const infra=$('.infra'), services=all('.service'), info=$('#node-info');
const destinations=[
  ['Amazon EC2','I proposed an EC2 layer to coordinate requests between the website and AWS services.','Trace a request','#experience',2],
  ['AWS architecture','Explore the proposed architecture for Sparka AI 360, from API Gateway to cloud services.','Explore the design','#experience',1],
  ['Database safety','A database rename can trigger replacement. PlanVerdict shows which resources would be affected.','View the example','#projects',null]
];
let selected=null;
function placeInfo(){
  if(!selected)return;
  const box=selected.getBoundingClientRect(),edge=info.offsetWidth/2+14;
  const x=Math.max(edge,Math.min(innerWidth-edge,box.left+box.width/2));
  infra.style.setProperty('--anchor',x-infra.getBoundingClientRect().left+'px');
}
function closeInfo(){
  info.hidden=true;
  selected?.setAttribute('aria-expanded','false');
  selected=null;
}
services.forEach((service,i)=>{
  service.onclick=()=>{
    const wasOpen=selected===service;
    closeInfo();
    if(wasOpen)return;
    selected=service;
    service.setAttribute('aria-expanded','true');
    const [title,description,label,hash,step]=destinations[i];
    info.querySelector('strong').textContent=title;
    info.querySelector('p').textContent=description;
    const go=info.querySelector('a');
    go.textContent=label+' →';go.href=hash;
    go.onclick=()=>{
      if(step!==null)nodes[step].click();
      else $('.plan + .body details').open=true;
      closeInfo();
    };
    info.hidden=false;placeInfo();
    info.querySelector('button').focus({preventScroll:true});
  };
});
function dismiss(){const trigger=selected;closeInfo();trigger?.focus({preventScroll:true})}
info.querySelector('button').onclick=dismiss;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected)dismiss()});
document.addEventListener('click',e=>{if(!infra.contains(e.target))closeInfo()});
document.addEventListener('focusin',e=>{if(!infra.contains(e.target))closeInfo()});
addEventListener('resize',placeInfo);
