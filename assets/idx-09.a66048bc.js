try{
/* 리뷰 띠 — 저절로 흐르고, 손대면 멈춥니다 */
(function(){
  function setup(){
    var list = document.getElementById('dRevList');
    if (!list) return;
    var cards = list.querySelectorAll(':scope > .d-rv');
    if (!cards.length) return;

    /* 이미 만들어졌으면 다시 하지 않습니다 */
    if (list.querySelector('.d-rev-track')) return;

    var track = document.createElement('div');
    track.className = 'd-rev-track';
    while (list.firstChild) track.appendChild(list.firstChild);

    /* 끊기지 않게 한 벌 더 붙입니다 */
    var n = track.children.length;
    if (n >= 2) {
      for (var i = 0; i < n; i++) {
        track.appendChild(track.children[i].cloneNode(true));
      }
      /* 장수에 맞춰 속도를 정합니다 */
      track.style.animationDuration = Math.max(24, n * 7) + 's';
    } else {
      track.style.animation = 'none';
    }
    list.appendChild(track);

    /* 손으로 밀면 흐름을 멈추고 자유롭게 */
    var down = false, sx = 0, sl = 0, moved = false;
    function grab(x){
      down = true; moved = false;
      sx = x; sl = list.scrollLeft;
      list.classList.add('stop', 'free');
    }
    function drag(x){
      if (!down) return;
      var d = sx - x;
      if (Math.abs(d) > 3) moved = true;
      list.scrollLeft = sl + d;
    }
    function release(){
      down = false;
      /* 3초 뒤 다시 흐릅니다 */
      clearTimeout(list._t);
      list._t = setTimeout(function(){
        if (list.scrollLeft < 4) {
          list.classList.remove('stop', 'free');
        }
      }, 3000);
    }

    list.addEventListener('mousedown', function(e){ grab(e.clientX); e.preventDefault(); });
    window.addEventListener('mousemove', function(e){ drag(e.clientX); });
    window.addEventListener('mouseup', release);

    list.addEventListener('touchstart', function(e){
      list.classList.add('stop', 'free');
      clearTimeout(list._t);
    }, { passive:true });
    list.addEventListener('touchend', release);

    /* 흐르는 중에 눌러도 링크가 열리지 않게 */
    list.addEventListener('click', function(e){
      if (moved) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  }

  /* 리뷰가 새로 채워질 때마다 다시 준비 */
  if (window.MutationObserver) {
    var t = null;
    new MutationObserver(function(){
      clearTimeout(t);
      t = setTimeout(setup, 120);
    }).observe(document.documentElement, { childList:true, subtree:true });
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', setup);
  else setup();
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 상품 팝업 탭 — 상세정보 · 리뷰 · 배송 */
(function(){
  function setup(){
    var tabs = document.getElementById('dTabs');
    var info = document.querySelector('.detail .d-info');
    if (!tabs || !info || tabs.dataset.ready) return;
    tabs.dataset.ready = '1';
    info.setAttribute('data-tab', 'detail');

    tabs.addEventListener('click', function(e){
      var b = e.target.closest('.dt');
      if (!b) return;
      tabs.querySelectorAll('.dt').forEach(function(x){ x.classList.remove('on'); });
      b.classList.add('on');
      info.setAttribute('data-tab', b.dataset.t);
      /* 탭을 바꾸면 그 자리로 */
      tabs.scrollIntoView({ behavior:'smooth', block:'start' });
    });
  }

  /* 리뷰 개수를 탭에 표시 */
  window.setRevCount = function(n){
    var el = document.getElementById('dtRevN');
    if (el) el.textContent = n || 0;
  };

  /* 팝업을 열 때마다 상세정보 탭으로 */
  window.resetDetailTab = function(){
    var tabs = document.getElementById('dTabs');
    var info = document.querySelector('.detail .d-info');
    if (!tabs || !info) return;
    tabs.querySelectorAll('.dt').forEach(function(x, i){
      x.classList.toggle('on', i === 0);
    });
    info.setAttribute('data-tab', 'detail');
  };

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', setup);
  else setup();
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 배너 점을 배너 안쪽으로 옮깁니다 */
(function(){
  function move(){
    var dots = document.getElementById('hDots');
    var hero = document.querySelector('.hero');
    if (!dots || !hero) return;
    if (dots.parentElement === hero) return;
    hero.appendChild(dots);
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', move);
  else move();
  setTimeout(move, 400);
  setTimeout(move, 1200);
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 배너 좌우 화살표 · 띠 배너 쪽수 */
(function(){
  function arrows(){
    var hero = document.querySelector('.hero');
    if (!hero || hero.dataset.arw) return;
    hero.dataset.arw = '1';

    function mk(dir, d){
      var b = document.createElement('button');
      b.className = 'hero-arw ' + dir;
      b.setAttribute('aria-label', dir === 'prev' ? '이전 배너' : '다음 배너');
      b.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>';
      b.addEventListener('click', function(e){
        e.preventDefault(); e.stopPropagation();
        step(dir === 'prev' ? -1 : 1);
      });
      hero.appendChild(b);
    }
    mk('prev', 'M15 6l-6 6 6 6');
    mk('next', 'M9 6l6 6-6 6');

    function step(d){
      var dots = document.querySelectorAll('#hDots i, #hDots button, #hDots .dot');
      if (!dots.length) return;
      var now = 0;
      dots.forEach(function(x, i){ if (x.classList.contains('on')) now = i; });
      var next = (now + d + dots.length) % dots.length;
      dots[next].click();
    }
  }

  /* 띠 배너에 1/2 */
  function pages(){
    var cards = document.querySelectorAll('.bb-grid .bb-card');
    if (!cards.length) return;
    cards.forEach(function(c, i){
      if (c.querySelector('.bb-page')) return;
      var s = document.createElement('span');
      s.className = 'bb-page';
      s.textContent = (i + 1) + ' / ' + cards.length;
      c.appendChild(s);
    });
  }

  function run(){ arrows(); pages(); }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', run);
  else run();
  setTimeout(run, 500);
  setTimeout(run, 1500);
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 메인 리뷰 띠 — 저절로 흐르고, 손대면 멈춥니다 */
(function(){
  function setup(){
    var row = document.getElementById('rvRow');
    if (!row) return;
    var cards = row.querySelectorAll(':scope > *:not(.rev-track)');
    if (!cards.length) return;
    if (row.querySelector('.rev-track')) return;

    var track = document.createElement('div');
    track.className = 'rev-track';
    while (row.firstChild) track.appendChild(row.firstChild);

    var n = track.children.length;
    if (n >= 3) {
      for (var i = 0; i < n; i++) track.appendChild(track.children[i].cloneNode(true));
      track.style.animationDuration = Math.max(36, n * 8) + 's';
    } else {
      track.style.animation = 'none';
    }
    row.appendChild(track);

    var down = false, sx = 0, sl = 0, moved = false;
    function grab(x){ down = true; moved = false; sx = x; sl = row.scrollLeft; row.classList.add('stop','free'); }
    function drag(x){
      if (!down) return;
      var d = sx - x;
      if (Math.abs(d) > 3) moved = true;
      row.scrollLeft = sl + d;
    }
    function release(){
      down = false;
      clearTimeout(row._t);
      row._t = setTimeout(function(){
        if (row.scrollLeft < 4) row.classList.remove('stop','free');
      }, 3000);
    }
    row.addEventListener('mousedown', function(e){ grab(e.clientX); e.preventDefault(); });
    window.addEventListener('mousemove', function(e){ drag(e.clientX); });
    window.addEventListener('mouseup', release);
    row.addEventListener('touchstart', function(){
      row.classList.add('stop','free'); clearTimeout(row._t);
    }, { passive:true });
    row.addEventListener('touchend', release);
    row.addEventListener('click', function(e){
      if (moved) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  }

  /* 리뷰가 새로 채워질 때마다 */
  if (window.MutationObserver) {
    var t = null;
    var row = document.getElementById('rvRow');
    if (row) {
      new MutationObserver(function(){
        clearTimeout(t); t = setTimeout(setup, 150);
      }).observe(row, { childList:true });
    }
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', function(){ setTimeout(setup, 300); });
  else setTimeout(setup, 300);
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 배너 위에서도 화면이 정상으로 내려가게 */
(function(){
  function fix(){
    var hero = document.getElementById('heroSlider');
    if (!hero || hero.dataset.wheel) return;
    hero.dataset.wheel = '1';
    /* 배너가 세로 스크롤을 가로채지 않도록 */
    hero.style.touchAction = 'pan-y';
    var track = document.getElementById('hTrack');
    if (track) track.style.touchAction = 'pan-y';
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', fix);
  else fix();
  setTimeout(fix, 800);
})();
}catch(e){setTimeout(function(){throw e})}
