try{
/* 스크롤 위치에 따라 탭 강조 */
(function(){
  var nav=document.querySelector('.m-nav');
  if(!nav) return;
  var links=[].slice.call(nav.querySelectorAll('a'));
  function mark(){
    var y=window.scrollY||0;
    var best=0;
    var best_ = document.getElementById('best');
    if(best_ && y >= best_.offsetTop-160) best=1;
    links.forEach(function(a,i){ a.classList.toggle('on', i===best); });
  }
  links.forEach(function(a){
    a.addEventListener('click',function(){
      links.forEach(function(x){x.classList.remove('on');});
      a.classList.add('on');
    });
  });
  var tick2=false;
  window.addEventListener('scroll',function(){
    if(tick2) return; tick2=true;
    requestAnimationFrame(function(){ mark(); tick2=false; });
  },{passive:true});
  /* 처음 표시는 첫 화면이 그려진 뒤로 미룹니다 — 파싱 도중에 읽으면 화면 배치가 강제로 먼저 계산됩니다 */
  requestAnimationFrame(function(){ requestAnimationFrame(mark); });
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 스크롤 등장 효과 — 전체 카드에 적용 */
(function(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var sel='.grid .card,.comm-card,.plan,.perk,.rv-item,.sub-cta .sc-box';
  var els=[].slice.call(document.querySelectorAll(sel));
  if(!els.length) return;
  els.forEach(function(e){ e.classList.add('reveal'); });
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e,i){
      if(!e.isIntersecting) return;
      setTimeout(function(){ e.target.classList.add('in'); }, Math.min(i*70,420));
      io.unobserve(e.target);
    });
  },{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  els.forEach(function(e){ io.observe(e); });
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 섹션 제목 진입 효과 */
(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var heads=[].slice.call(document.querySelectorAll('.sec-head'));
  if(reduce){ heads.forEach(function(x){x.classList.add('in');}); }
  else if(heads.length){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting) return;
        e.target.classList.add('in'); io.unobserve(e.target);
      });
    },{threshold:.25,rootMargin:'0px 0px -50px 0px'});
    heads.forEach(function(x){ io.observe(x); });
  }

  /* 헤더 그림자 */
  var hd=document.querySelector('header');
  if(hd){
    var tick=false, stuck=false;
    function upd(){
      var y=window.scrollY||document.documentElement.scrollTop||0;
      /* 켤 때 64, 끌 때 16 — 경계에서 깜빡이지 않도록 여유를 둔다 */
      if(!stuck && y>64){ stuck=true; hd.classList.add('stuck'); }
      else if(stuck && y<16){ stuck=false; hd.classList.remove('stuck'); }
      tick=false;
    }
    window.addEventListener('scroll',function(){
      if(tick) return; tick=true; requestAnimationFrame(upd);
    },{passive:true});
    requestAnimationFrame(function(){ requestAnimationFrame(upd); }); /* 파싱 도중에 스크롤 위치를 읽지 않도록 미룹니다 */
  }
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 상품 카드에 라인별 리뷰 수 표시 */
(function(){
  var SB='https://psynvpuedzjvytsgdhgg.supabase.co';
  var KEY='sb_publishable_Tz7vgJXgYHQ3tyUfm87WTw_vV1Dxfuk';
  fetch(SB+'/rest/v1/review_total_summary?select=*',
    {headers:{apikey:KEY,Authorization:'Bearer '+KEY}})
  .then(function(r){return r.ok?r.json():[];})
  .then(function(t){
    if(t&&t[0]){ window._revTotal=t[0].review_count; window._revAvg=t[0].avg_rating;
      window._revPhoto=t[0].photo_count; }
  }).catch(function(){})
  .then(function(){
  return fetch(SB+'/rest/v1/review_product_summary?select=*',
    {headers:{apikey:KEY,Authorization:'Bearer '+KEY}})
  .then(function(r){return r.ok?r.json():[];})
  .then(function(rows){
    if(!rows||!rows.length) return;
    var M={};
    rows.forEach(function(r){ M[String(r.product_id)]={n:r.review_count,a:r.avg_rating}; });
    window._revByProduct = M;
    document.querySelectorAll('.card[data-no]').forEach(function(c){
      var d=M[c.getAttribute('data-no')]; if(!d||!d.n) return;
      if(c.querySelector('.rv-badge')) return;
      var n=d.n>999?'999+':d.n;
      var el=document.createElement('div');
      el.className='rv-badge';
      el.innerHTML='<span class="st">★★★★★</span>'+(d.a||'5.0')
        +' <b>('+n+')</b>'
        ;
      var pr=c.querySelector('.price-row');
      if(pr) pr.parentNode.insertBefore(el,pr);
      else c.appendChild(el);
    });
  });
  }).catch(function(){});
})();
}catch(e){setTimeout(function(){throw e})}

try{

}catch(e){setTimeout(function(){throw e})}
