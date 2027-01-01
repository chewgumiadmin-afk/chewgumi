try{
/* New Arrivals 카드 자동 흐름 */
(function(){
  const rail=document.getElementById('arRail');
  const dots=document.getElementById('arDots');
  if(!rail||!dots) return;
  const figs=[...rail.querySelectorAll('figure')];
  dots.innerHTML=figs.map((_,i)=>'<span'+(i?'':' class="on"')+'></span>').join('');
  const ds=[...dots.children];
  let idx=0, timer=null;

  function go(i){
    idx=(i+figs.length)%figs.length;
    const f=figs[idx];
    rail.scrollTo({left:f.offsetLeft-rail.offsetLeft-16,behavior:'smooth'});
    ds.forEach((d,k)=>d.classList.toggle('on',k===idx));
  }
  window.arMove=function(d){ stop(); go(idx+d); start(); };
  ds.forEach((d,i)=>d.onclick=()=>{stop();go(i);start();});

  function start(){ if(timer)return; timer=setInterval(()=>go(idx+1),4500); }
  function stop(){ if(timer){clearInterval(timer);timer=null;} }
  rail.addEventListener('mouseenter',stop);
  rail.addEventListener('mouseleave',start);
  rail.addEventListener('touchstart',stop,{passive:true});
  /* 사용자가 직접 스크롤하면 현재 위치를 점에 반영 */
  let t=null;
  rail.addEventListener('scroll',()=>{
    clearTimeout(t);
    t=setTimeout(()=>{
      const c=rail.scrollLeft+rail.clientWidth/2;
      let best=0,bd=1e9;
      figs.forEach((f,i)=>{const d=Math.abs(f.offsetLeft+f.clientWidth/2-c); if(d<bd){bd=d;best=i;}});
      idx=best; ds.forEach((d,k)=>d.classList.toggle('on',k===idx));
    },120);
  },{passive:true});
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches) start();
})();

/* Triple-it 카드 등장 + 포인터 반응 */
(function(){
  const grid=document.getElementById('triGrid');
  if(!grid) return;
  const cards=[...grid.querySelectorAll('.tri-card')];
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if(reduce){ cards.forEach(c=>c.classList.add('in')); return; }

  /* 스크롤 진입 시 순차 등장 */
  const io=new IntersectionObserver(es=>{
    es.forEach(e=>{
      if(!e.isIntersecting) return;
      const i=+e.target.dataset.i||0;
      setTimeout(()=>e.target.classList.add('in'), i*120);
      io.unobserve(e.target);
    });
  },{threshold:.2});
  cards.forEach(c=>io.observe(c));

  /* 마우스 위치에 따라 살짝 기울기 */
  cards.forEach(c=>{
    c.addEventListener('pointermove',ev=>{
      const r=c.getBoundingClientRect();
      const x=(ev.clientX-r.left)/r.width, y=(ev.clientY-r.top)/r.height;
      c.style.setProperty('--mx',(x*100)+'%');
      c.style.setProperty('--my',(y*100)+'%');
      c.style.transform=`rotateY(${(x-.5)*7}deg) rotateX(${(.5-y)*7}deg) translateZ(8px)`;
    });
    c.addEventListener('pointerleave',()=>{ c.style.transform=''; });
  });
})();
}catch(e){setTimeout(function(){throw e})}
