try{
/* 탭 — JS 없이도 카드가 보이고, 눌러야 걸러진다 */
(function(){
  var tabs=document.getElementById('ufTabs');
  var grid=document.getElementById('ufGrid');
  if(!tabs||!grid) return;
  tabs.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b) return;
    tabs.querySelectorAll('button').forEach(function(x){x.classList.remove('on');});
    b.classList.add('on');
    var f=b.dataset.f||'';
    grid.querySelectorAll('.uf-card').forEach(function(c){
      var ok = !f ? true
        : (f==='video' ? (c.dataset.kind==='video'||c.dataset.kind==='youtube')
                       : c.dataset.line===f);
      c.classList.toggle('hide', !ok);
    });
  });
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ── REVIEW ── */
(function(){
  var SBr='https://psynvpuedzjvytsgdhgg.supabase.co';
  var Kr='sb_publishable_Tz7vgJXgYHQ3tyUfm87WTw_vV1Dxfuk';
  var row=document.getElementById('rvRow');
  if(!row) return;
  var ALL=[];
  function esc(s){ return String(s==null?'':s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function draw(f){
    var v = f ? ALL.filter(function(x){return x.line===f;}) : ALL;
    if(!v.length){ row.innerHTML='<p style="font-size:13px;color:var(--gray)">후기가 없습니다.</p>'; return; }
    row.innerHTML=v.slice(0,12).map(function(r){
      var d=new Date(r.created_at);
      var ds=(d.getMonth()+1)+'월 '+d.getDate()+'일';
      return '<div class="rev-card">'
        +'<span class="st">'+'★★★★★'.slice(0,r.rating||5)+'</span>'
        +'<p>'+esc(r.body)+'</p>'
        +'<span class="who"><b>'+esc(r.author||'익명')+'</b> · '+ds
        +'<span class="tag">'+(r.line==='travel'?'Travel-it':'Dew-it')+'</span></span></div>';
    }).join('');
  }
  document.querySelectorAll('#rvTabs button').forEach(function(b){
    b.onclick=function(){
      document.querySelectorAll('#rvTabs button').forEach(function(x){x.classList.remove('on');});
      b.classList.add('on'); draw(b.dataset.f);
    };
  });
  fetch(SBr+'/rest/v1/product_reviews?select=id,line,author,body,rating,created_at'
    +'&visible=eq.true&order=created_at.desc&limit=60',
    {headers:{apikey:Kr,Authorization:'Bearer '+Kr}})
  .then(function(r){ return r.ok?r.json():[]; })
  .then(function(rows){
    ALL=rows||[];
    var c=document.getElementById('rvCnt');
    var tot=window._revTotal||ALL.length;
    if(c) c.textContent=tot?(tot+'개의 후기'
      +(window._revPhoto?(' · 포토 '+window._revPhoto):'')):'첫 후기를 기다립니다';
    if(ALL.length){
      var a=ALL.reduce(function(s,x){return s+(x.rating||5);},0)/ALL.length;
      var e=document.getElementById('rvAvg'); if(e) e.textContent=a.toFixed(1);
    }
    draw('');
  }).catch(function(){
    row.innerHTML='<p style="font-size:13px;color:var(--gray)">후기를 불러오지 못했습니다.</p>';
  });
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* BEST ITEMS 라인 탭 */
(function(){
  var tabs = document.getElementById('bestTabs');
  var sec = document.getElementById('best');
  if (!tabs || !sec) return;
  var cards = sec.querySelectorAll('.card');
  tabs.querySelectorAll('button').forEach(function(b){
    b.onclick = function(){
      tabs.querySelectorAll('button').forEach(function(x){ x.classList.remove('on'); });
      b.classList.add('on');
      var f = b.dataset.b;
      cards.forEach(function(c){
        c.classList.toggle('hidden', !!f && c.dataset.line !== f);
      });
    };
  });
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* USER FILMS — 크게 보기 */
(function(){
  var grid = document.getElementById('ufGrid');
  var view = document.getElementById('ufView');
  if (!grid || !view) return;

  var cards = [].slice.call(grid.querySelectorAll('.uf-card'));
  var liked = {};
  try { liked = JSON.parse(localStorage.getItem('cg_film_like') || '{}'); } catch(e){}

  function pick(i){
    var c = cards[i];
    if (!c) return null;
    var img = c.querySelector('img');
    var ov  = c.querySelector('.ov');
    var lk  = c.querySelector('.lk');
    return {
      i: i,
      src: img ? img.getAttribute('src') : '',
      who: ov && ov.querySelector('b') ? ov.querySelector('b').textContent : '익명',
      cap: c.dataset.cap || (img ? (img.getAttribute('alt')||'') : ''),
      kind: c.dataset.kind || 'image',
      line: c.dataset.line || '',
      likes: lk ? (parseInt(lk.textContent.replace(/\D/g,''),10) || 0) : 0,
      link: c.dataset.link || '',
      drive: c.dataset.drive || ''
    };
  }

  var cur = null;

  window.ufOpen = function(i){
    var f = pick(i);
    if (!f) return;
    cur = f;
    var m = document.getElementById('ufMedia');
    if (m) {
      if (f.drive) {
        m.innerHTML = '<iframe src="https://drive.google.com/file/d/' + f.drive
          + '/preview" allow="autoplay" allowfullscreen '
          + 'style="width:100%;aspect-ratio:9/16;border:0;display:block;background:#000"></iframe>';
      } else if (f.kind === 'video' && /\.mp4/i.test(f.src)) {
        m.innerHTML = '<video src="' + f.src + '" controls playsinline autoplay muted></video>';
      } else {
        m.innerHTML = '<img src="' + f.src + '" alt="">';
      }
    }
    var set = function(id, t){ var e = document.getElementById(id); if (e) e.textContent = t; };
    set('ufWho', f.who);
    set('ufHandle', '');
    set('ufCap', f.cap);
    set('ufRate', '★★★★★');
    set('ufLikeN', f.likes);
    var lb = document.getElementById('ufLike');
    if (lb) lb.classList.toggle('on', !!liked[i]);
    var lk = document.getElementById('ufLink');
    if (lk) {
      if (f.kind === 'instagram') {
        lk.href = f.link || 'https://www.instagram.com/chewgumi_official/';
        lk.style.display = '';
      } else lk.style.display = 'none';
    }
    var was = !view.classList.contains('hide');
    view.classList.remove('hide');
    document.body.style.overflow = 'hidden';
    if (window.cgFocus && !was) cgFocus.open(view.querySelector('.uf-box'), { from: cards[i] });
  };

  window.ufClose = function(){
    var was = !view.classList.contains('hide');
    view.classList.add('hide');
    document.body.style.overflow = '';
    var v = view.querySelector('video');
    if (v) v.pause();
    if (window.cgFocus && was) cgFocus.close(view.querySelector('.uf-box'));
  };

  /* 카드가 div 라 키보드로는 닿지도 열리지도 않았습니다 — 눈에 보이는 것은 그대로 두고 단추처럼 동작하게 합니다 */
  cards.forEach(function(c, i){
    c.setAttribute('role', 'button');
    c.setAttribute('tabindex', '0');
    c.addEventListener('keydown', function(e){
      if (e.target !== c) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ufOpen(i); }
    });
  });

  window.ufLike = function(){
    if (!cur || liked[cur.i]) return;
    liked[cur.i] = 1;
    try { localStorage.setItem('cg_film_like', JSON.stringify(liked)); } catch(e){}
    var n = cur.likes + 1;
    var e = document.getElementById('ufLikeN');
    if (e) e.textContent = n;
    var lb = document.getElementById('ufLike');
    if (lb) lb.classList.add('on');
    var lk = cards[cur.i] && cards[cur.i].querySelector('.lk');
    if (lk) lk.textContent = '♥ ' + n;
    cur.likes = n;
  };

  view.addEventListener('click', function(e){ if (e.target === view) ufClose(); });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && !view.classList.contains('hide')) ufClose();
  });

  var c = document.getElementById('ufCnt');
  if (c) c.textContent = cards.length ? (cards.length + '개의 순간') : '첫 주인공을 기다립니다';
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 모바일 메뉴 — 열림 상태를 본문에 표시 (헤더 겹침 방지) */
(function(){
  var dr = document.querySelector('.drawer');
  if (!dr) return;
  function sync(){
    document.body.classList.toggle('drawer-on', dr.classList.contains('open'));
  }
  if (window.MutationObserver) {
    new MutationObserver(sync).observe(dr, { attributes:true, attributeFilter:['class'] });
  }
  sync();
  /* 뒤로가기로 나갈 때 정리 */
  window.addEventListener('pageshow', function(){
    dr.classList.remove('open');
    document.body.classList.remove('drawer-on');
  });
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 모바일 메뉴 — 항상 맨 위에 오도록 본문 끝으로 옮긴다 */
(function(){
  var dr  = document.getElementById('drawer');
  var dim = document.getElementById('drawerDim');
  if (!dr) return;

  /* 헤더 안에 있으면 층 순서가 꼬이므로 body 마지막으로 이동 */
  if (dr.parentElement !== document.body) document.body.appendChild(dr);
  if (dim && dim.parentElement !== document.body) document.body.appendChild(dim);

  function sync(){
    var open = dr.classList.contains('open');
    document.body.classList.toggle('drawer-on', open);
  }
  if (window.MutationObserver) {
    new MutationObserver(sync).observe(dr, { attributes:true, attributeFilter:['class'] });
  }
  sync();

  /* Esc 로 닫기 */
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && dr.classList.contains('open')) {
      if (window.toggleDrawer) toggleDrawer(false);
      else { dr.classList.remove('open'); sync(); }
    }
  });

  /* 화면을 옮기거나 돌아올 때 정리 */
  function reset(){
    dr.classList.remove('open');
    if (dim) dim.classList.remove('on');
    document.body.classList.remove('drawer-on');
  }
  window.addEventListener('pageshow', reset);
  window.addEventListener('popstate', reset);

  /* 메뉴 안 링크를 누르면 닫는다 */
  dr.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href]');
    if (a && a.getAttribute('href') && a.getAttribute('href').charAt(0) !== '#') reset();
  });
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   후기를 가져오는 곳을 한 군데로 모읍니다.
   전에는 팝업 하나 열 때 세 곳에서 따로 불렀습니다.
     loadDetailReviews  product_reviews?product_id=eq.N&limit=60
     cgLoadReviews      rpc/reviews_for(N, 40)
     cgRevLoad          rpc/reviews_for(N, 200)
   같은 자료를 세 번 받아 오고, 화면도 두 벌이 그려졌습니다.
   이제 rpc/reviews_for(N, 200) 를 한 번만 부르고 결과를 나눠 씁니다.
   ══════════════════════════════════════════════ */
(function(){
  var SBr2='https://psynvpuedzjvytsgdhgg.supabase.co';
  var Kr2='sb_publishable_Tz7vgJXgYHQ3tyUfm87WTw_vV1Dxfuk';
  var cache = {};   /* 상품번호 → Promise */

  window.cgRevFetch = function(no, fresh){
    var k = String(Number(no) || 0);
    if (k === '0') return Promise.resolve([]);
    if (fresh) delete cache[k];
    if (cache[k]) return cache[k];
    cache[k] = fetch(SBr2 + '/rest/v1/rpc/reviews_for', {
      method:'POST',
      headers:{ apikey:Kr2, Authorization:'Bearer '+Kr2, 'Content-Type':'application/json' },
      body: JSON.stringify({ p_no: Number(no), p_limit: 200 })
    })
    .then(function(r){ return r.ok ? r.json() : []; })
    .then(function(rows){ return rows || []; })
    .catch(function(){ delete cache[k]; return []; });
    return cache[k];
  };
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 상품 팝업 — 리뷰 표시 · 이미지 끌어서 보기 */
(function(){
  var SBd='https://psynvpuedzjvytsgdhgg.supabase.co';
  var Kd='sb_publishable_Tz7vgJXgYHQ3tyUfm87WTw_vV1Dxfuk';
  function esc(s){ return String(s==null?'':s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  /* 예전 이름을 부르는 곳이 남아 있어도 새 경로로 흘러가게 둡니다.
     따로 부르지 않으므로 통신은 한 번뿐입니다. */
  window.loadDetailReviews = function(no){
    if (window.cgLoadReviews) return window.cgLoadReviews(no);
  };
  window._loadDetailReviewsOld = function(no){
    var box = document.getElementById('dRevList');
    if (!box) return;
    box.innerHTML = '<p style="font-size:12.5px;color:var(--gray)">불러오는 중…</p>';
    (window.cgRevFetch ? cgRevFetch(no) : Promise.resolve([]))
    .then(function(rows){
      if (!rows.length) {
        box.innerHTML = '<p style="font-size:12.5px;color:var(--gray)">첫 후기를 남겨주세요.</p>';
        var a=document.getElementById('dRevAvg'); if(a) a.textContent='—';
        var n=document.getElementById('dRevN'); if(n) n.textContent='';
        return;
      }
      var sum = (window._revByProduct||{})[String(no)];
      var total = sum && sum.n ? sum.n : rows.length;
      var avg = sum && sum.a ? Number(sum.a)
              : rows.reduce(function(s,x){ return s + (x.rating||5); }, 0) / rows.length;
      var ae=document.getElementById('dRevAvg'); if(ae) ae.textContent=avg.toFixed(1);
      var ne=document.getElementById('dRevN'); if(ne) ne.textContent=total+'개';
      if(window.setRevCount) setRevCount(total);
      box.innerHTML = rows.map(function(v){
        var d=new Date(v.created_at);
        return '<div class="d-rv">'
          + (v.image_url ? '<img src="'+esc(v.image_url)+'" alt="" loading="lazy" '
              + 'referrerpolicy="no-referrer" onerror="this.style.display=\'none\'">' : '')
          + '<span class="t"><span class="st">'+'★★★★★'.slice(0,v.rating||5)+'</span>'
          + '<p>'+esc(v.body)+'</p>'
          + '<span class="who">'+esc(v.author||'구매자')+' · '
          + (d.getMonth()+1)+'월 '+d.getDate()+'일</span></span></div>';
      }).join('');
    })
    .catch(function(){ box.innerHTML='<p style="font-size:12.5px;color:var(--gray)">불러오지 못했습니다.</p>'; });
  };

  /* 이미지 칸을 끌어서 위아래로 */
  var img = null; /* 끌어서 보기 해제 */
  if (img) {
    var down=false, sy=0, st=0;
    img.addEventListener('mousedown', function(e){
      down=true; sy=e.clientY; st=img.scrollTop; e.preventDefault();
    });
    window.addEventListener('mousemove', function(e){
      if(!down) return;
      img.scrollTop = st - (e.clientY - sy);
    });
    window.addEventListener('mouseup', function(){ down=false; });
  }
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 영상 — 화면에 들어오면 저절로 재생, 나가면 멈춤 */
(function(){
  var films = document.querySelectorAll('.film');
  if (!films.length) return;

  films.forEach(function (film) {
    var v = film.querySelector('video');
    if (!v) return;

    /* 소리 없이 자동 재생 — 브라우저가 막지 않는 유일한 방법 */
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('muted', '');
    v.preload = 'auto';

    /* 소리 켜기 단추 */
    if (!film.querySelector('.film-sound')) {
      var b = document.createElement('button');
      b.className = 'film-sound';
      b.type = 'button';
      b.setAttribute('aria-label', '소리 켜기');
      b.textContent = '🔇';
      b.onclick = function (e) {
        e.stopPropagation();
        v.muted = !v.muted;
        b.textContent = v.muted ? '🔇' : '🔊';
        b.setAttribute('aria-label', v.muted ? '소리 켜기' : '소리 끄기');
        if (!v.muted) v.play().catch(function(){});
      };
      film.appendChild(b);
    }

    function start(){
      film.classList.add('playing');
      var p = v.play();
      if (p && p.catch) p.catch(function(){ film.classList.remove('playing'); });
    }
    function stop(){ try { v.pause(); } catch(e){} }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (ents) {
        ents.forEach(function (e) {
          if (e.isIntersecting) start(); else stop();
        });
      }, { threshold: 0.35 }).observe(film);
    } else {
      start();
    }

    /* 탭을 떠나면 멈춤 */
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
    });
  });
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 팝업 안에서 상세 이미지를 펼쳐 본다 */
(function(){
  var SBd='https://psynvpuedzjvytsgdhgg.supabase.co';
  var Kd='sb_publishable_Tz7vgJXgYHQ3tyUfm87WTw_vV1Dxfuk';
  var loadedFor = null;

  function setOf(no){
    var n = +no;
    if (n >= 11 && n <= 15) return 'travel';
    if (n === 16) return 'dew-lemon';
    if (n === 17) return 'dew-grape';
    return 'dew';
  }

  /* 파일이 있는지 하나씩 두드려 본다 */
  function probe(base, i){
    var exts = ['jpg','gif','webp','png'];
    var num = ('0' + i).slice(-2);
    return new Promise(function(done){
      var k = 0;
      function next(){
        if (k >= exts.length) { done(null); return; }
        var url = 'assets/detail/' + base + '-' + num + '.' + exts[k++];
        var im = new Image();
        im.onload = function(){ done(url); };
        im.onerror = next;
        im.src = url;
      }
      next();
    });
  }

  function collect(base){
    var out = [], miss = 0;
    function step(i){
      if (i > 24 || miss >= 2) return Promise.resolve(out);
      return probe(base, i).then(function(u){
        if (u) { out.push(u); miss = 0; } else { miss++; }
        return step(i + 1);
      });
    }
    return step(1);
  }

  window.toggleDetailImgs = function(){
    var box = document.getElementById('dDetail');
    var inner = document.getElementById('dDetailIn');
    var btn = document.getElementById('dFull');
    if (!box || !inner) return;

    if (!box.classList.contains('hide')) {
      box.classList.add('hide');
      if (btn) btn.textContent = '상세 이미지 보기';
      return;
    }

    box.classList.remove('hide');
    if (btn) btn.textContent = '상세 이미지 접기';

    var card = window._curCard;
    var no = (card && card.dataset.no) || '';
    if (!no) return;

    if (loadedFor === no) {
      box.scrollIntoView({ behavior:'smooth', block:'nearest' });
      return;
    }

    inner.innerHTML = '<div class="d-detail-load">상세 이미지를 불러오는 중…</div>';

    fetch(SBd + '/rest/v1/products?select=detail_images&id=eq.' + no,
      { headers:{ apikey:Kd, Authorization:'Bearer '+Kd } })
      .then(function(r){ return r.ok ? r.json() : []; })
      .then(function(rows){
        var p = (rows||[])[0];
        var d = (p && p.detail_images) || [];
        if (d.length) { show(d, no); return null; }
        return collect(setOf(no)).then(function(imgs){
          if (imgs && imgs.length) show(imgs, no);
          else inner.innerHTML = '<div class="d-detail-load">상세 이미지가 없습니다.</div>';
        });
    }).catch(function(){
      inner.innerHTML = '<div class="d-detail-load">불러오지 못했습니다.</div>';
    });

    function show(list, key){
      loadedFor = key;
      inner.innerHTML = list.map(function(u, i){
        return '<img src="' + u + '" alt="상세 이미지 ' + (i+1) + '"'
          + ' loading="' + (i < 2 ? 'eager' : 'lazy') + '"'
          + ' decoding="async" referrerpolicy="no-referrer"'
          + ' onerror="this.style.display=\'none\'">';
      }).join('');
      setTimeout(function(){
        box.scrollIntoView({ behavior:'smooth', block:'nearest' });
      }, 120);
    }
  };

  window.goProductPage = function(){
    var card = window._curCard;
    var no = (card && card.dataset.no) || '';
    var q = /[?&]qa=1/.test(location.search) ? '&qa=1' : '';
    location.href = 'product.html' + (no ? '?no=' + no + q : '');
  };

  /* 다른 상품을 열면 접어둔다 */
  var _old = window.openDetail;
  if (typeof _old === 'function') {
    window.openDetail = function(card){
      var box = document.getElementById('dDetail');
      var btn = document.getElementById('dFull');
      if (box) box.classList.add('hide');
      if (btn) btn.textContent = '상세 이미지 보기';
      loadedFor = null;
      return _old.apply(this, arguments);
    };
  }
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* cg-unlock : 스크롤이 잠긴 채 남지 않도록 */
(function(){
  function unlock(){
    var open = document.querySelector('.drawer.open')
      || document.querySelector('.detail-dim:not(.hide)')
      || document.querySelector('.board-dim:not(.hide)');
    if(!open){
      document.body.classList.remove('modal-open','drawer-on');
      document.body.style.overflow='';
      document.body.style.touchAction='';
    }
  }
  ['pageshow','focus'].forEach(function(e){ window.addEventListener(e, unlock); });
  window.addEventListener('popstate', function(){ setTimeout(unlock,120); });
  document.addEventListener('visibilitychange', function(){
    if(document.visibilityState==='visible') setTimeout(unlock,120);
  });
  
  unlock();
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 상세 이미지는 팝업 안에서 항상 펼쳐 둡니다.
   옛 접기 코드가 남아 있어 다시 닫는 것을 막습니다. */
(function(){
  function openDetailImgs(){
    var box = document.getElementById('dDetail');
    if (box) box.classList.remove('hide');
  }
  /* 접기 함수를 펼치기로 바꿉니다 */
  window.toggleDetailImgs = function(){
    openDetailImgs();
    if (typeof window.fillDetailImgs === 'function') {
      try { window.fillDetailImgs(); } catch(e){}
    }
    return false;
  };
  if (window.MutationObserver) {
    var box = document.getElementById('dDetail');
    if (box) {
      new MutationObserver(function(){
        if (box.classList.contains('hide')) box.classList.remove('hide');
      }).observe(box, { attributes:true, attributeFilter:['class'] });
    }
  }
  document.addEventListener('DOMContentLoaded', openDetailImgs);
  openDetailImgs();
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 관리자로 로그인했을 때만 ADMIN · ORDERS 를 보여줍니다 */
(function(){
  var SB='https://psynvpuedzjvytsgdhgg.supabase.co';
  var K='sb_publishable_Tz7vgJXgYHQ3tyUfm87WTw_vV1Dxfuk';
  function tok(){
    try { return (window.cgSession ? (cgSession()||{}).t : (JSON.parse(localStorage.getItem('cg_sb')||'{}')).t) || ''; }
    catch(e){ return ''; }
  }
  function check(){
    var t = tok();
    if (!t) { document.body.classList.remove('is-admin'); return; }
    /* 권한은 assets/role.js 가 한 번만 받아 나눠 줍니다 */
    (window.cgMyRole ? cgMyRole()
      : fetch(SB + '/rest/v1/rpc/my_role', {
          method:'POST',
          headers:{ apikey:K, Authorization:'Bearer '+t, 'Content-Type':'application/json' },
          body:'{}'
        }).then(function(r){ return r.ok ? r.json() : 'guest'; }))
    .then(function(role){
      role = String(role == null ? 'guest' : role).replace(/"/g,'');
      if (role && role !== 'guest') document.body.classList.add('is-admin');
      else document.body.classList.remove('is-admin');
    })
    .catch(function(){});
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', check);
  else check();
  window.addEventListener('pageshow', check);
})();
}catch(e){setTimeout(function(){throw e})}
