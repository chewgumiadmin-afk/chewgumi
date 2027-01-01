try{
/* 모바일에서는 등장 애니메이션 없이 바로 표시 */
(function(){
  if (window.innerWidth > 900) return;
  function showAll(){
    var c = document.querySelectorAll('.card, .tri-card, .nl-card');
    for (var i = 0; i < c.length; i++) {
      c[i].classList.add('inview');
      c[i].classList.add('in');
    }
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', showAll);
  else showAll();
  setTimeout(showAll, 400);
  window.addEventListener('load', showAll);
})();
}catch(e){setTimeout(function(){throw e})}
