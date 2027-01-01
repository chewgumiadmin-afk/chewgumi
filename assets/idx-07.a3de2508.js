try{
/* 스크롤 중에는 등장 애니메이션을 다시 실행하지 않는다 */
(function(){
  if (window.innerWidth > 900) return;
  var seen = new WeakSet();
  function lock(){
    var els = document.querySelectorAll('.card,.tri-card,.nl-card,.comm-card');
    for (var i=0;i<els.length;i++){
      var e = els[i];
      if (e.classList.contains('inview') || e.classList.contains('in')) {
        if (!seen.has(e)) { seen.add(e); }
      }
      if (seen.has(e)) {
        e.classList.add('inview'); e.classList.add('in');
      }
    }
  }
  var t=null;
  window.addEventListener('scroll', function(){
    clearTimeout(t); t=setTimeout(lock, 60);
  }, {passive:true});
  if (document.readyState==='loading')
    document.addEventListener('DOMContentLoaded', lock);
  else lock();
  setTimeout(lock, 600);
})();

/* 모바일 — 헤더 상태 변경 중단 (떨림 방지) */
(function(){
  if (window.innerWidth > 900) return;
  var hd = document.querySelector('header');
  if (!hd) return;
  /* 이미 붙은 상태 클래스 제거 후 고정 */
  function fix(){
    hd.classList.add('solid');
    hd.classList.remove('shrink');
    hd.classList.remove('stuck');
  }
  fix();
  /* 다른 코드가 클래스를 바꿔도 되돌린다 */
  if (window.MutationObserver) {
    new MutationObserver(function(){
      if (hd.classList.contains('shrink') || hd.classList.contains('stuck')) fix();
    }).observe(hd, { attributes:true, attributeFilter:['class'] });
  }
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* USER FILMS — 화면 마크업의 카드를 그대로 씁니다.
   승인된 고객 사진이 늘어나면 관리자 화면에서 교체하세요. */
(function(){
  var grid = document.getElementById('ufGrid');
  if (!grid) return;
  var cards = grid.querySelectorAll('.uf-card');
  var c = document.getElementById('ufCnt');
  if (c) c.textContent = cards.length ? (cards.length + '개의 순간') : '첫 주인공을 기다립니다';
})();
}catch(e){setTimeout(function(){throw e})}
