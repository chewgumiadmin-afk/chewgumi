try{
/* 눌렀을 때만 드라이브 영상을 불러온다 */
(function(){
  var box=document.getElementById('filmBox');
  if(!box) return;
  var id=box.getAttribute('data-drive');
  if(!id) return;
  function play(){
    if(box.classList.contains('playing')) return;
    var f=document.createElement('iframe');
    f.src='https://drive.google.com/file/d/'+id+'/preview?autoplay=1';
    f.allow='autoplay; fullscreen';
    f.setAttribute('allowfullscreen','');
    f.title='ChewGumi Travel-it 홍보영상';
    box.appendChild(f);
    box.classList.add('playing');
  }
  box.addEventListener('click',play);
  var b=box.querySelector('.film-play');
  if(b) b.addEventListener('click',function(e){ e.stopPropagation(); play(); });
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 상단 메뉴 — 터치 기기에서 한 번 눌러 서브메뉴 열기 */
(function(){
  if(!window.matchMedia('(hover:none)').matches) return;
  document.querySelectorAll('.gnb > li').forEach(function(li){
    var sub=li.querySelector('.sub');
    if(!sub) return;
    var a=li.querySelector(':scope > a');
    if(!a) return;
    a.addEventListener('click',function(e){
      if(!li.classList.contains('open')){
        e.preventDefault();
        document.querySelectorAll('.gnb > li.open').forEach(function(x){
          if(x!==li) x.classList.remove('open'); });
        li.classList.add('open');
      }
    });
  });
  document.addEventListener('click',function(e){
    if(!e.target.closest('.gnb'))
      document.querySelectorAll('.gnb > li.open').forEach(function(x){x.classList.remove('open');});
  });
})();

/* 팝업 본문을 스크롤 영역으로 묶는다 */
(function(){
  var p=document.querySelector('.popup');
  if(!p||p.querySelector('.p-body')) return;
  var t=p.querySelector('.p-title'), acts=p.querySelector('.p-acts');
  if(!t||!acts) return;
  var body=document.createElement('div');
  body.className='p-body';
  var n=t;
  while(n && n!==acts){ var next=n.nextSibling; body.appendChild(n); n=next; }
  p.insertBefore(body, acts);
})();
}catch(e){setTimeout(function(){throw e})}
