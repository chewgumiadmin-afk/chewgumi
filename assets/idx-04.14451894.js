try{

}catch(e){setTimeout(function(){throw e})}

try{

}catch(e){setTimeout(function(){throw e})}

try{
/* 푸터에 닿으면 떠 있는 버튼을 감춘다 */
(function(){
  var ft=document.querySelector('footer');
  if(!ft||!('IntersectionObserver' in window)) return;
  new IntersectionObserver(function(es){
    es.forEach(function(e){
      document.body.classList.toggle('at-foot', e.isIntersecting);
    });
  },{threshold:.12}).observe(ft);
})();
}catch(e){setTimeout(function(){throw e})}
