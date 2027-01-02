try{
/* ══ 스크롤이 막히지 않게 하는 안전장치 ══
   쿠폰 팝업(.popup-dim)은 화면 전체를 덮는 고정 레이어라,
   열려 있는 동안 마우스 휠이 팝업에 먹혀 본문이 스크롤되지 않습니다.
   손님이 스크롤을 시도하면 = 팝업을 그만 보겠다는 뜻이므로 닫아 줍니다. */
(function(){
  function pop(){ var p=document.getElementById('popup');
    return (p && !p.classList.contains('hide')) ? p : null; }

  function bye(){
    var p=pop(); if(!p) return;
    if(typeof closePopup==='function'){ try{ closePopup(true); }catch(e){} }
    p.classList.add('hide');
    document.body.style.overflow='';
    document.body.classList.remove('modal-open','drawer-on');
  }

  ['wheel','touchmove','keydown'].forEach(function(ev){
    window.addEventListener(ev, function(e){
      if(!pop()) return;
      if(ev==='keydown' && ['PageDown','PageUp','ArrowDown','ArrowUp',' ','End','Home']
          .indexOf(e.key)<0) return;
      bye();
    }, {passive:true, capture:true});
  });

  /* 어떤 이유로든 잠금이 남으면 3초마다 풀어 줍니다 */
  setInterval(function(){
    var open = pop()
      || document.querySelector('.drawer.open')
      || document.querySelector('.detail-dim:not(.hide)')
      || document.querySelector('.bl-dim:not(.hide)')
      || document.querySelector('.cartp.open, #cartP.open');
    if(open) return;
    if(document.body.style.overflow==='hidden') document.body.style.overflow='';
    document.body.classList.remove('modal-open','drawer-on');
    document.documentElement.style.overflowY='auto';
  }, 8000);
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 스크롤이 시작되면 무거운 효과를 끄고, 멈추면 되돌립니다 */
(function(){
  var t=null;
  addEventListener('scroll', function(){
    if(!t) document.body.classList.add('cg-scrolling');
    clearTimeout(t);
    t=setTimeout(function(){
      document.body.classList.remove('cg-scrolling'); t=null;
    }, 140);
  }, {passive:true});
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 스크롤이 잠긴 채 남지 않도록 — 마지막 확인 */
(function(){
  function anyOpen(){
    return document.querySelector('.drawer.open')
        || document.querySelector('.detail-dim:not(.hide)')
        || document.querySelector('.popup-dim:not(.hide)')
        || document.querySelector('.uf-dim:not(.hide)')
        || document.querySelector('.cart-dim:not(.hide)')
        || document.querySelector('.board-dim:not(.hide)');
  }
  function fix(){
    if (anyOpen()) return;
    var b = document.body, d = document.documentElement;
    b.classList.remove('modal-open','drawer-on');
    if (b.style.overflow === 'hidden') b.style.overflow = '';
    if (d.style.overflow === 'hidden') d.style.overflow = '';
    b.style.position = '';
    b.style.touchAction = '';
    b.style.height = '';
  }
  ['pageshow','focus','click','touchend'].forEach(function(e){
    window.addEventListener(e, function(){ setTimeout(fix, 60); }, { passive:true });
  });
  document.addEventListener('visibilitychange', function(){
    if (!document.hidden) setTimeout(fix, 100);
  });
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', fix);
  else fix();
  
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   상품 카드 클릭 — 어떤 카드든 팝업이 열리도록
   (없는 요소를 찾다 멈추던 문제를 막습니다)
   ══════════════════════════════════════════════ */
(function(){
  var real = window.openDetail;

  window.openDetail = function(card){
    try {
      if (typeof real === 'function') {
        var r = real.apply(this, arguments);
        var dim = document.getElementById('detail');
        if (dim && !dim.classList.contains('hide')) return r;
      }
    } catch (e) {
      /* 원래 코드가 멈췄습니다 — 직접 채웁니다 */
    }

    /* 손수 채워 넣기 */
    try {
      var dim = document.getElementById('detail');
      if (!dim) return false;

      function pick(sel){ var el = card.querySelector(sel); return el ? el.textContent.trim() : ''; }
      function put(id, txt, show){
        var el = document.getElementById(id);
        if (!el) return;
        el.textContent = txt;
        if (show !== undefined) el.style.display = show ? '' : 'none';
      }

      var img = card.querySelector('.thumb img');
      var dImg = document.getElementById('dImg');
      if (dImg && img) dImg.src = img.src;

      put('dName', pick('.name'));
      put('dLine', card.dataset.line === 'travel' ? 'TRAVEL-IT'
                 : card.dataset.line === 'triple' ? 'TRIPLE-IT' : 'DEW-IT');

      var org = pick('.p-origin');
      put('dOrigin', org, !!org);
      put('dSale', pick('.p-sale'));
      put('dDesc', card.dataset.desc || '');

      window._curCard = card;
      window._curLine = card.dataset.line;

      var no = card.dataset.no || '';
      var buy = document.getElementById('dBuy');
      if (buy) buy.href = 'checkout.html';

      /* 스마트스토어 */
      try {
        var np = document.getElementById('dNpay');
        if (np && typeof smartstoreUrl === 'function') {
          var su = smartstoreUrl((typeof cgCardName==='function' ? cgCardName(card) : pick('.name')));
          if (su) { np.href = su; np.classList.add('show'); }
          else np.classList.remove('show');
        }
      } catch (e2) {}

      /* 구성 선택 */
      try {
        var sel = document.getElementById('dOpt');
        if (sel && typeof CG_OPTIONS !== 'undefined') {
          var opts = CG_OPTIONS[card.dataset.line] || [];
          if (opts.length) {
            sel.innerHTML = opts.map(function(o){
              return '<option>' + o.label + ' — ₩' + o.sale.toLocaleString() + '</option>';
            }).join('');
            if (typeof findOptIndex === 'function')
              sel.selectedIndex = findOptIndex(card.dataset.line, pick('.name'), card.dataset.no);
            if (typeof applyOpt === 'function') applyOpt();
          }
        }
      } catch (e3) {}

      /* 후기 · 탭 · 상세 이미지 */
      try { if (no && window.loadDetailReviews) loadDetailReviews(no); } catch (e4) {}
      try { if (window.resetDetailTab) resetDetailTab(); } catch (e5) {}
      try {
        var dd = document.getElementById('dDetail');
        if (dd) dd.classList.remove('hide');
      } catch (e6) {}

      dim.classList.remove('hide');
      document.body.classList.add('modal-open');
    } catch (e7) {}

    return false;
  };
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   팝업 상세 이미지 — DB 에서 직접 불러옵니다
   ══════════════════════════════════════════════ */
(function(){
  var SB = 'https://psynvpuedzjvytsgdhgg.supabase.co';
  var K  = 'sb_publishable_Tz7vgJXgYHQ3tyUfm87WTw_vV1Dxfuk';
  var doing = '';

  function fill(no){
    var inner = document.getElementById('dDetailIn');
    var box   = document.getElementById('dDetail');
    if (!inner || !no) return;
    if (doing === no) return;
    doing = no;

    if (box) box.classList.remove('hide');
    inner.innerHTML = '<div class="d-detail-load">상세 이미지를 불러오는 중…</div>';

    fetch(SB + '/rest/v1/products?select=detail_images&id=eq.' + encodeURIComponent(no), {
      headers: { apikey: K, Authorization: 'Bearer ' + K }
    })
    .then(function(r){ return r.ok ? r.json() : []; })
    .then(function(rows){
      var p = (rows || [])[0];
      var list = (p && p.detail_images) || [];
      if (!list.length) {
        inner.innerHTML = '<div class="d-detail-load">상세 이미지가 없습니다.</div>';
        return;
      }
      inner.innerHTML = list.map(function(src, i){
        return '<img src="' + String(src).replace(/"/g, '&quot;') + '" '
          + 'alt="상세 이미지 ' + (i + 1) + '" '
          + (i < 2 ? '' : 'loading="lazy" ')
          + 'referrerpolicy="no-referrer" '
          + 'style="width:100%;height:auto;display:block;margin:0">';
      }).join('');
    })
    .catch(function(){
      inner.innerHTML = '<div class="d-detail-load">불러오지 못했습니다.</div>';
      doing = '';
    });
  }

  function now(){
    var card = window._curCard;
    var no = (card && card.dataset && card.dataset.no) || '';
    if (no) fill(no);
  }

  /* 팝업이 열릴 때 */
  function watch(){
    var dim = document.getElementById('detail');
    if (!dim || dim.dataset.imgWatch) return;
    dim.dataset.imgWatch = '1';
    if (!window.MutationObserver) return;
    new MutationObserver(function(){
      if (dim.classList.contains('hide')) { doing = ''; return; }
      setTimeout(now, 150);
    }).observe(dim, { attributes:true, attributeFilter:['class'] });
  }

  /* 카드를 누를 때도 곧바로 */
  document.addEventListener('click', function(e){
    var card = e.target.closest && e.target.closest('.card');
    if (card && card.dataset && card.dataset.no) {
      doing = '';
      setTimeout(function(){ fill(card.dataset.no); }, 260);
      return;
    }
    var tab = e.target.closest && e.target.closest('.d-tabs .dt');
    if (tab && tab.dataset.t === 'detail') setTimeout(now, 120);
  }, true);

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', watch);
  else watch();
  setTimeout(watch, 800);

  window.cgFillDetail = fill;
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   팝업 탭 — 누르면 그 자리로 이동합니다
   ══════════════════════════════════════════════ */
(function(){
  var MAP = {
    detail: '#dDetail',
    review: '#dRev',
    info:   '.detail .d-notice'
  };

  function goTab(kind){
    var info = document.querySelector('.detail .d-info');
    var tabs = document.getElementById('dTabs');
    if (!info || !tabs) return;

    /* 어느 탭인지 표시 */
    tabs.querySelectorAll('.dt').forEach(function(b){
      b.classList.toggle('on', b.dataset.t === kind);
    });
    info.setAttribute('data-tab', kind);

    /* 그 자리로 */
    var target = info.querySelector(MAP[kind]) || document.querySelector(MAP[kind]);
    if (!target) return;

    setTimeout(function(){
      /* 팝업 안에서 스크롤하는 경우 */
      var box = info.scrollHeight > info.clientHeight + 20 ? info : null;
      if (!box) {
        var card = document.querySelector('.detail');
        if (card && card.scrollHeight > card.clientHeight + 20) box = card;
      }
      if (!box) {
        var dim = document.getElementById('detail');
        if (dim && dim.scrollHeight > dim.clientHeight + 20) box = dim;
      }

      if (box) {
        var pad = tabs.offsetHeight + 14;
        var top = target.offsetTop - pad;
        box.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 90);
  }

  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('.d-tabs .dt');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    goTab(b.dataset.t || 'detail');
  }, true);

  window.cgGoTab = goTab;
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   팝업 옮기기 — 카드 빈 곳을 잡고 끕니다 (PC 만)
   ══════════════════════════════════════════════ */
(function(){
  function wide(){ return window.matchMedia('(min-width:861px)').matches; }

  /* 남아 있는 손잡이를 모두 없앱니다 */
  function clean(){
    document.querySelectorAll('.d-grip').forEach(function(x){ x.remove(); });
  }

  function setup(){
    clean();
    var card = document.querySelector('.detail');
    if (!card || card.dataset.freeDrag) return;
    card.dataset.freeDrag = '1';

    var ox = 0, oy = 0, sx = 0, sy = 0, on = false, moved = false;

    /* 누르면 안 되는 것들 */
    function skip(el){
      return el.closest('a, button, select, input, textarea, label, '
        + '.d-tabs, .d-rev-list, .d-detail, #dDetailIn, .d-qty, .d-opt');
    }

    card.addEventListener('mousedown', function(e){
      if (!wide()) return;
      if (e.button !== 0) return;
      if (skip(e.target)) return;
      on = true; moved = false;
      sx = e.clientX; sy = e.clientY;
      card.classList.add('cg-drag');
    });

    window.addEventListener('mousemove', function(e){
      if (!on) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
      var lim = 320;
      var nx = Math.max(-lim, Math.min(lim, ox + dx));
      var ny = Math.max(-lim, Math.min(lim, oy + dy));
      card.style.transform = 'translate(' + nx + 'px,' + ny + 'px)';
      card._nx = nx; card._ny = ny;
    });

    window.addEventListener('mouseup', function(){
      if (!on) return;
      on = false;
      ox = card._nx || 0; oy = card._ny || 0;
      card.classList.remove('cg-drag');
    });

    /* 빈 곳을 두 번 누르면 제자리 */
    card.addEventListener('dblclick', function(e){
      if (!wide() || skip(e.target)) return;
      ox = oy = 0; card._nx = card._ny = 0;
      card.style.transform = '';
    });

    /* 팝업을 닫으면 제자리 */
    var dim = document.getElementById('detail');
    if (dim && window.MutationObserver && !dim.dataset.dragReset) {
      dim.dataset.dragReset = '1';
      new MutationObserver(function(){
        if (dim.classList.contains('hide')) {
          ox = oy = 0; card._nx = card._ny = 0;
          card.style.transform = '';
        } else {
          setTimeout(clean, 100);
        }
      }).observe(dim, { attributes:true, attributeFilter:['class'] });
    }
  }

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', setup);
  else setup();
  setTimeout(setup, 700);
  setTimeout(clean, 1500);
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   팝업 후기 — 그 상품에 후기가 없으면 같은 제품군 후기를
   ══════════════════════════════════════════════ */
(function(){
  var SB = 'https://psynvpuedzjvytsgdhgg.supabase.co';
  var K  = 'sb_publishable_Tz7vgJXgYHQ3tyUfm87WTw_vV1Dxfuk';
  var doing = '';

  var esc = function(s){
    return String(s == null ? '' : s)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  };

  function stars(n){
    n = Math.round(Number(n) || 0);
    return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
  }

  function draw(rows, no){
    var list = document.getElementById('dRevList');
    var avgEl = document.getElementById('dRevAvg');
    var nEl = document.getElementById('dRevN');
    var tabN = document.getElementById('dtRevN');
    if (!list) return;

    if (!rows.length) {
      list.innerHTML = '<div class="d-rev-empty">첫 후기를 남겨주세요.</div>';
      if (avgEl) avgEl.textContent = '—';
      if (nEl) nEl.textContent = '';
      if (tabN) tabN.textContent = '0';
      return;
    }

    /* 개수·평균은 카드 바깥에 쓰는 것과 같은 값(라인 전체 요약)을 씁니다.
       예전에는 여기서 rows.length 를 그대로 써서, 바깥은 33건인데
       안에서는 불러온 20건만 나오던 문제가 있었습니다. */
    var S = (window._revByProduct || {})[String(no)] || {};
    var total = S.n || rows.length;
    var avg = S.a != null ? Number(S.a).toFixed(1)
      : (rows.reduce(function(s, r){ return s + (Number(r.rating) || 0); }, 0) / rows.length).toFixed(1);
    if (avgEl) avgEl.textContent = avg;
    if (nEl) nEl.textContent = total + '개';
    if (tabN) tabN.textContent = total;

    /* 다른 구성의 후기가 섞였는지 */
    var mine = rows.filter(function(r){ return r.same; }).length;
    var note = (mine === 0)
      ? '<div class="d-rev-note">같은 제품의 다른 구성 후기도 함께 보여드립니다.</div>' : '';
    if (total > rows.length)
      note += '<div class="d-rev-note">후기 ' + total + '건 가운데 최근 ' + rows.length + '건입니다.</div>';

    list.innerHTML = note + rows.map(function(r){
      var img = r.image_url
        ? '<img src="' + esc(r.image_url) + '" alt="" loading="lazy" referrerpolicy="no-referrer">'
        : '';
      var src = r.source && r.source !== '자사몰'
        ? '<span class="src">' + esc(r.source) + '</span>' : '';
      var d = r.created_at ? new Date(r.created_at) : null;
      var when = d ? (d.getMonth() + 1) + '월 ' + d.getDate() + '일' : '';
      return '<div class="d-rv">' + img
        + '<span class="t">'
        + '<span class="st">' + stars(r.rating) + '</span>'
        + '<p>' + esc(r.body) + '</p>'
        + '<span class="who">' + esc(r.author || '고객님') + ' · ' + when + src + '</span>'
        + '</span></div>';
    }).join('');
  }

  function load(no){
    if (!no || doing === no) return;
    doing = no;
    var list = document.getElementById('dRevList');
    if (list) list.innerHTML = '<div class="d-rev-empty">후기를 불러오는 중…</div>';

    cgRevFetch(no)
    .then(function(rows){ draw((rows || []).slice(0, 40), no); })
    .catch(function(){
      if (list) list.innerHTML = '<div class="d-rev-empty">불러오지 못했습니다.</div>';
      doing = '';
    });
  }

  function now(){
    var card = window._curCard;
    var no = (card && card.dataset && card.dataset.no) || '';
    if (no) load(no);
  }

  var dim = document.getElementById('detail');
  if (dim && window.MutationObserver && !dim.dataset.revWatch) {
    dim.dataset.revWatch = '1';
    new MutationObserver(function(){
      if (dim.classList.contains('hide')) { doing = ''; return; }
      setTimeout(now, 180);
    }).observe(dim, { attributes:true, attributeFilter:['class'] });
  }

  document.addEventListener('click', function(e){
    var card = e.target.closest && e.target.closest('.card');
    if (card && card.dataset && card.dataset.no) {
      doing = '';
      setTimeout(function(){ load(card.dataset.no); }, 300);
    }
  }, true);

  window.cgLoadReviews = load;
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 스크롤이 잠긴 채 남지 않도록 — 상태가 바뀔 때만 확인 */
(function(){
  function anyOpen(){
    return document.querySelector('.detail-dim:not(.hide)')
        || document.querySelector('.popup-dim:not(.hide)')
        || document.querySelector('.bl-dim:not(.hide)')
        || document.querySelector('.uf-dim:not(.hide)')
        || document.querySelector('.drawer.open')
        || document.querySelector('.cart-dim.open');
  }
  function fix(){
    if (anyOpen()) return;
    var b = document.body;
    if (b.style.overflow) b.style.overflow = '';
    if (b.style.position === 'fixed') b.style.position = '';
    if (b.style.height) b.style.height = '';
    b.classList.remove('modal-open', 'drawer-on');
    var d = document.documentElement;
    if (d.style.overflow === 'hidden') d.style.overflow = '';
  }

  if (window.MutationObserver) {
    var t = null;
    new MutationObserver(function(){
      clearTimeout(t);
      t = setTimeout(fix, 150);
    }).observe(document.documentElement, {
      attributes: true, subtree: true, attributeFilter: ['class', 'style']
    });
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', fix);
  else fix();
  window.addEventListener('pageshow', fix);
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   스크롤이 잠긴 채 남지 않도록 (열린 것이 없을 때만)
   ══════════════════════════════════════════════ */
(function(){
  function opened(){
    return document.querySelector('.drawer.open')
        || document.querySelector('.detail-dim:not(.hide)')
        || document.querySelector('.popup-dim:not(.hide)')
        || document.querySelector('.bl-dim:not(.hide)')
        || document.querySelector('.uf-view:not(.hide)')
        || document.querySelector('.uf-pop.on')
        || document.querySelector('.cart-dim.open')
        || document.querySelector('.join-dim:not(.hide)');
  }

  function free(){
    if (opened()) return;
    var b = document.body, d = document.documentElement;
    b.classList.remove('modal-open', 'drawer-on');
    if (b.style.overflow) b.style.overflow = '';
    if (b.style.position === 'fixed') { b.style.position = ''; b.style.top = ''; }
    if (b.style.height) b.style.height = '';
    if (b.style.touchAction) b.style.touchAction = '';
    if (d.style.overflow) d.style.overflow = '';
  }

  ['DOMContentLoaded','load','pageshow'].forEach(function(e){
    window.addEventListener(e, free);
  });
  document.addEventListener('click', function(){ setTimeout(free, 80); }, true);
  document.addEventListener('keyup', function(e){
    if (e.key === 'Escape') setTimeout(free, 80);
  });
  free();

  window.cgFreeScroll = free;
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 되돌아왔을 때 제목이 흐리게 남지 않도록 */
(function(){
  function show(){
    document.querySelectorAll('.sec-title, .nl-title').forEach(function(el){
      el.classList.add('inview');
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }
  ['DOMContentLoaded','load','pageshow'].forEach(function(e){
    window.addEventListener(e, show);
  });
  show();
  setTimeout(show, 600);
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   메인 배너 — 새로 만듦 (v199)
   슬라이드를 겹쳐 놓고 하나씩 보여줍니다.
   가로로 미는 방식이 계속 실패해 방식을 바꿉니다.
   ══════════════════════════════════════════════ */
(function(){
  var IMGS = [
    { src:'assets/hero-1.jpg', alt:'트리플잇 보기',    line:'all' },
    { src:'assets/hero-2.jpg', alt:'듀잇 그레이프 보기', line:'doit' },
    { src:'assets/hero-3.jpg', alt:'듀잇 레몬민트 보기', line:'doit' },
    { src:'assets/hero-4.jpg', alt:'트래블잇 보기',    line:'travel' }
  ];

  function start(){
    var hero = document.getElementById('heroSlider');
    if (!hero || hero.dataset.v199) return;
    hero.dataset.v199 = '1';

    /* 배너는 HTML 에 이미 들어 있습니다(첫 장은 바로 보이도록). 없을 때만 새로 만듭니다 */
    var wrap = hero.querySelector('.cgb-wrap');
    var dots = hero.querySelector('.cgb-dots');
    var cur = 0, timer = null;

    if (!wrap) {
      hero.innerHTML = '';
      wrap = document.createElement('div');
      wrap.className = 'cgb-wrap';
      hero.appendChild(wrap);
      dots = document.createElement('div');
      dots.className = 'cgb-dots';
      dots.setAttribute('role', 'group');
      dots.setAttribute('aria-label', '배너 선택');
      hero.appendChild(dots);
      IMGS.forEach(function(o, i){
        var a = document.createElement('a');
        a.className = 'cgb-slide' + (i === 0 ? ' on' : '');
        a.href = '#all';
        a.setAttribute('data-line', o.line);
        a.setAttribute('aria-label', o.alt);
        var im = document.createElement('img');
        im.src = o.src;
        im.alt = o.alt;
        im.className = 'cgb-img';
        im.decoding = 'async';
        a.appendChild(im);
        wrap.appendChild(a);
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'cgb-dot' + (i === 0 ? ' on' : '');
        b.setAttribute('aria-label', (i + 1) + '번 배너');
        dots.appendChild(b);
      });
    }

    var slides = wrap.querySelectorAll('.cgb-slide');
    var buttons = dots.querySelectorAll('.cgb-dot');

    /* 첫 장 말고는 화면이 다 그려진 뒤에 받습니다 */
    function loadRest(){
      for (var i = 1; i < slides.length; i++) {
        var im = slides[i].querySelector('img[data-srcset]');
        if (!im) continue;
        im.srcset = im.getAttribute('data-srcset');
        im.removeAttribute('data-srcset');
      }
    }
    if (document.readyState === 'complete') setTimeout(loadRest, 300);
    else window.addEventListener('load', function(){ setTimeout(loadRest, 300); });

    Array.prototype.forEach.call(slides, function(a, i){
      var line = a.getAttribute('data-line') || 'all';
      a.onclick = function(e){
        e.preventDefault();
        if (typeof filterLine === 'function') filterLine(line);
        var all = document.getElementById('all');
        if (all) all.scrollIntoView({ behavior:'smooth', block:'start' });
        return false;
      };
      buttons[i].onclick = function(e){
        e.preventDefault(); e.stopPropagation();
        go(i); play();
        return false;
      };
    });

    function go(k){
      cur = ((k % IMGS.length) + IMGS.length) % IMGS.length;
      for (var i = 0; i < slides.length; i++) {
        slides[i].classList.toggle('on', i === cur);
        buttons[i].classList.toggle('on', i === cur);
      }
    }
    function play(){
      clearInterval(timer);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      timer = setInterval(function(){ go(cur + 1); }, 5000);
    }

    hero.addEventListener('mouseenter', function(){ clearInterval(timer); });
    hero.addEventListener('mouseleave', play);
    document.addEventListener('visibilitychange', function(){
      if (document.hidden) clearInterval(timer); else play();
    });

    /* 손가락으로 넘기기 */
    var sx = 0, sy = 0;
    hero.addEventListener('touchstart', function(e){
      var t = e.touches[0]; sx = t.clientX; sy = t.clientY;
      clearInterval(timer);
    }, { passive:true });
    hero.addEventListener('touchend', function(e){
      var t = e.changedTouches[0];
      var dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1));
      play();
    }, { passive:true });

    go(0);
    play();
  }

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', start);
  else start();
  setTimeout(start, 600);
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 스마트스토어 버튼 — 상품에 맞는 주소 연결 */
(function(){
  var STORE = {
    doit:   'https://smartstore.naver.com/chewgumi/products/13393122244',
    travel: 'https://smartstore.naver.com/chewgumi',
    triple: ''
  };

  function set(){
    var btn = document.getElementById('dSS');
    var card = window._curCard;
    if (!btn) return;
    var line = (card && card.dataset && card.dataset.line) || '';
    var url = STORE[line] || '';
    if (url) { btn.href = url; btn.classList.remove('hide'); }
    else btn.classList.add('hide');
  }

  var dim = document.getElementById('detail');
  if (dim && window.MutationObserver && !dim.dataset.ssWatch) {
    dim.dataset.ssWatch = '1';
    new MutationObserver(function(){
      if (!dim.classList.contains('hide')) setTimeout(set, 150);
    }).observe(dim, { attributes:true, attributeFilter:['class'] });
  }
  document.addEventListener('click', function(e){
    var c = e.target.closest && e.target.closest('.card');
    if (c) setTimeout(set, 300);
  }, true);
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* 장바구니 비우기 */
window.cgClearCart = function(){
  if (typeof CART === 'undefined') return;
  if (!CART.length) return;
  if (!confirm('장바구니를 모두 비울까요?')) return;
  CART.length = 0;
  try{ localStorage.setItem('cg_cart', '[]'); }catch(e){}
  if (typeof renderCart === 'function') renderCart();
};
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   팝업 후기 — 사진 있는 것 먼저 · 더 보기
   ══════════════════════════════════════════════ */
(function(){
  var SHOW = 6;

  function fold(){
    var list = document.getElementById('dRevList');
    if (!list || list.dataset.folded) return;
    var items = list.querySelectorAll('.d-rv');
    if (items.length <= SHOW) return;
    list.dataset.folded = '1';

    for (var i = SHOW; i < items.length; i++) items[i].classList.add('rv-hide');

    var old = list.parentElement.querySelector('.d-rev-more-btn');
    if (old) old.remove();

    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'd-rev-more-btn';
    b.textContent = '후기 ' + items.length + '개 모두 보기';
    b.onclick = function(e){
      e.preventDefault(); e.stopPropagation();
      for (var i = 0; i < items.length; i++) items[i].classList.remove('rv-hide');
      b.remove();
      return false;
    };
    list.insertAdjacentElement('afterend', b);
  }

  function reset(){
    var list = document.getElementById('dRevList');
    if (list) delete list.dataset.folded;
    var b = document.querySelector('.d-rev-more-btn');
    if (b) b.remove();
  }

  var dim = document.getElementById('detail');
  if (dim && window.MutationObserver && !dim.dataset.revFold) {
    dim.dataset.revFold = '1';
    new MutationObserver(function(){
      if (dim.classList.contains('hide')) { reset(); return; }
      setTimeout(fold, 700);
      setTimeout(fold, 1500);
    }).observe(dim, { attributes:true, attributeFilter:['class'] });
  }

  var list = document.getElementById('dRevList');
  if (list && window.MutationObserver) {
    var t = null;
    new MutationObserver(function(){
      clearTimeout(t);
      t = setTimeout(function(){ reset(); fold(); }, 300);
    }).observe(list, { childList:true });
  }
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   팝업 — 바깥을 누르면 닫힙니다 · Esc 로도
   ══════════════════════════════════════════════ */
(function(){
  function close(){
    var dim = document.getElementById('detail');
    if (!dim || dim.classList.contains('hide')) return;
    if (typeof closeDetail === 'function') { try{ closeDetail(); return; }catch(e){} }
    dim.classList.add('hide');
    document.body.style.overflow = '';
    document.body.classList.remove('modal-open');
  }

  function ready(){
    var dim = document.getElementById('detail');
    if (!dim || dim.dataset.outClose) return;
    dim.dataset.outClose = '1';

    var onCard = false;

    /* 카드 안에서 시작한 누름은 바깥 닫기로 치지 않습니다 */
    dim.addEventListener('mousedown', function(e){
      onCard = !!(e.target.closest && e.target.closest('.detail'));
    }, true);

    dim.addEventListener('mouseup', function(e){
      if (onCard) { onCard = false; return; }
      if (e.target === dim) close();
    });

    /* 손가락 */
    dim.addEventListener('touchstart', function(e){
      var t = e.target;
      onCard = !!(t.closest && t.closest('.detail'));
    }, { passive:true, capture:true });

    dim.addEventListener('touchend', function(e){
      if (onCard) { onCard = false; return; }
      if (e.target === dim) close();
    }, { passive:true });
  }

  /* Esc 로도 닫힙니다 */
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape') close();
  });

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', ready);
  else ready();
  setTimeout(ready, 700);

  window.cgCloseDetail = close;
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   USER FILMS — DB 에서 불러옵니다
   화면에 박아둔 것 대신 관리 화면에서 고칠 수 있게
   ══════════════════════════════════════════════ */
(function(){
  var SB2='https://psynvpuedzjvytsgdhgg.supabase.co';
  var K2='sb_publishable_Tz7vgJXgYHQ3tyUfm87WTw_vV1Dxfuk';

  function esc2(s){
    return String(s==null?'':s).replace(/[&<>"]/g,function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];
    });
  }

  function draw(rows){
    var grid = document.getElementById('ufGrid');
    if (!grid || !rows || !rows.length) return;

    grid.innerHTML = rows.map(function(f){
      var thumb = f.thumb_url || f.media_url || '';
      var isVid = f.kind === 'video' && f.drive_id;
      var isIg  = f.kind === 'instagram';

      var badge = isVid ? '<span class="uf-play">▶</span>'
                : isIg  ? '<span class="uf-ig">Instagram</span>' : '';

      var click = isVid
        ? 'ufPlay(\'' + esc2(f.drive_id) + '\')'
        : (isIg && f.link_url)
          ? 'window.open(\'' + esc2(f.link_url) + '\',\'_blank\',\'noopener\')'
          : 'ufView(\'' + esc2(thumb) + '\')';

      return '<div class="uf-card" data-line="' + esc2(f.product_line) + '"'
        + ' data-kind="' + esc2(f.kind) + '"'
        + ' onclick="' + click + '">'
        + '<img src="' + esc2(thumb) + '" alt="" loading="lazy" referrerpolicy="no-referrer"'
        + ' onerror="this.closest(\'.uf-card\').style.display=\'none\'">'
        + badge
        + '<div class="uf-b">'
        + '<span class="uf-like">♥ ' + (f.likes || 0) + '</span>'
        + '<b>' + esc2(f.author) + '</b>'
        + '<p>' + esc2(f.caption) + '</p>'
        + '</div></div>';
    }).join('');

    /* 개수 다시 세기 */
    var n = document.getElementById('ufN');
    if (n) n.textContent = rows.length + '개의 순간';

    /* 거르기 다시 붙이기 */
    try{ if (typeof ufFilter === 'function') ufFilter('all'); }catch(e){}
  }

  function load(){
    fetch(SB2 + '/rest/v1/user_films'
      + '?select=id,kind,media_url,thumb_url,link_url,author,caption,'
      + 'product_line,likes,drive_id,sort_order'
      + '&status=eq.approved&order=sort_order.asc,likes.desc&limit=24', {
      headers:{ apikey:K2, Authorization:'Bearer ' + K2 }
    })
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(rows){ if (rows && rows.length) draw(rows); })
    .catch(function(){});
  }

  /* DOMContentLoaded 와 setTimeout(900) 이 각각 불러 두 번 받고 있었습니다. */
  var _done = false;
  function loadOnce(){ if (_done) return; _done = true; return load(); }

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', loadOnce);
  else loadOnce();

  window.cgLoadFilms = function(){ _done = false; return loadOnce(); };
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   후기 사진 — 네이버 이미지가 안 뜨던 문제
   · referrerpolicy 를 no-referrer 로 두면 네이버가 막습니다
   · 원본이 3MB 를 넘어 느립니다 → 작은 크기로 받습니다
   ══════════════════════════════════════════════ */
(function(){
  function fix(img){
    if (img.dataset.cgFix) return;
    var src = img.getAttribute('src') || '';
    if (src.indexOf('pstatic.net') < 0) return;
    img.dataset.cgFix = '1';

    /* 참조자를 보내야 네이버가 열어줍니다 */
    img.setAttribute('referrerpolicy', 'origin');

    /* 작은 크기로 받습니다 (네이버 자체 기능) */
    if (src.indexOf('?type=') < 0) {
      img.setAttribute('src', src + '?type=w360');
    }

    /* 그래도 안 되면 원본으로 한 번 더 */
    img.addEventListener('error', function(){
      if (img.dataset.cgRetry) {
        var box = img.closest('.d-rv, .rv-card, .rv, li');
        if (box) box.classList.add('no-photo');
        img.style.display = 'none';
        return;
      }
      img.dataset.cgRetry = '1';
      img.setAttribute('src', src);
    }, { once:false });
  }

  function run(){
    document.querySelectorAll('img[src*="pstatic.net"]').forEach(fix);
  }

  if (window.MutationObserver) {
    var t = null;
    new MutationObserver(function(){
      clearTimeout(t); t = setTimeout(run, 200);
    }).observe(document.documentElement, { childList:true, subtree:true });
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', run);
  else run();
  setTimeout(run, 800);
  setTimeout(run, 2000);
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   알림 받기 — 앱 없이 웹으로
   ══════════════════════════════════════════════ */
(function(){
  var SHOWN = 'cg_push_asked';

  var waited = 0;
  function make(){
    if (document.getElementById('cgPushBar')) return;
    /* 한 번에 하나만 — 「홈 화면에 추가」 띠가 떠 있으면 그것이 닫힌 뒤에 띄웁니다 (2027-01-02) */
    var pw = document.getElementById('cgPwa');
    if (pw && pw.classList.contains('on')) { if (waited++ < 40) setTimeout(make, 3000); return; }
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;

    /* 이미 켰거나 거절했으면 안 띄웁니다 */
    if (Notification.permission !== 'default') return;
    try{ if (localStorage.getItem(SHOWN)) return; }catch(e){}

    var bar = document.createElement('div');
    bar.id = 'cgPushBar';
    bar.className = 'cg-push-bar';
    bar.innerHTML =
      '<div class="cp-t"><b>재입고 · 쿠폰 소식을 받아보시겠어요?</b>'
      + '<span>앱을 설치하지 않아도 됩니다</span></div>'
      + '<button class="cp-yes" onclick="cgPushYes()">알림 받기</button>'
      + '<button class="cp-no" onclick="cgPushNo()" aria-label="닫기">✕</button>';
    document.body.appendChild(bar);
    setTimeout(function(){ bar.classList.add('on'); }, 80);
  }

  window.cgPushYes = function(){
    try{ localStorage.setItem(SHOWN, '1'); }catch(e){}
    var bar = document.getElementById('cgPushBar');
    if (bar) bar.classList.remove('on');
    if (typeof cgPushToggle === 'function') cgPushToggle();
    setTimeout(function(){ if (bar) bar.remove(); }, 400);
  };

  window.cgPushNo = function(){
    try{ localStorage.setItem(SHOWN, '1'); }catch(e){}
    var bar = document.getElementById('cgPushBar');
    if (bar) { bar.classList.remove('on'); setTimeout(function(){ bar.remove(); }, 400); }
  };

  /* 조금 둘러본 뒤에 물어봅니다 */
  var t = null;
  function later(){
    clearTimeout(t);
    t = setTimeout(make, 1200);
  }
  window.addEventListener('scroll', function(){
    if (window.scrollY > 900) { later(); window.removeEventListener('scroll', arguments.callee); }
  }, { passive:true });
  setTimeout(make, 25000);
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   재고 확인 — 품절인데 담기지 않도록
   ══════════════════════════════════════════════ */
(function(){
  var SB2='https://psynvpuedzjvytsgdhgg.supabase.co';
  var K2='sb_publishable_Tz7vgJXgYHQ3tyUfm87WTw_vV1Dxfuk';
  var STOCK = {};

  function load(){
    return fetch(SB2 + '/rest/v1/stock_view?select=id,name,stock,state', {
      headers:{ apikey:K2, Authorization:'Bearer ' + K2 }
    })
    .then(function(r){ return r.ok ? r.json() : []; })
    .then(function(rows){
      (rows || []).forEach(function(p){ STOCK[p.id] = p; });
      mark();
      return STOCK;
    })
    .catch(function(){ return {}; });
  }

  /* 품절·임박 표시 */
  function mark(){
    document.querySelectorAll('.card[data-no]').forEach(function(c){
      var id = Number(c.dataset.no);
      var p = STOCK[id];
      if (!p) return;

      c.classList.toggle('is-sold', p.state === 'sold');
      c.classList.toggle('is-few', p.state === 'few');

      var old = c.querySelector('.stock-tag');
      if (old) old.remove();

      if (p.state === 'sold' || p.state === 'few') {
        var t = document.createElement('span');
        t.className = 'stock-tag ' + p.state;
        t.textContent = p.state === 'sold' ? 'SOLD OUT' : '남은 수량 ' + p.stock + '개';
        var img = c.querySelector('.p-img, .card-img, img');
        (img && img.parentElement ? img.parentElement : c).appendChild(t);
      }
    });
  }

  function toast(t){
    var b = document.getElementById('cgStockMsg');
    if (!b) {
      b = document.createElement('div');
      b.id = 'cgStockMsg';
      b.className = 'stock-msg';
      document.body.appendChild(b);
    }
    b.textContent = t;
    b.className = 'stock-msg on';
    clearTimeout(b._t);
    b._t = setTimeout(function(){ b.className = 'stock-msg'; }, 3200);
  }

  /* 담기 전에 확인합니다 */
  window.cgCanAdd = function(id, qty){
    var p = STOCK[Number(id)];
    if (!p) return true;              /* 모르면 통과 — 서버가 다시 봅니다 */
    if (p.state === 'sold') {
      toast('죄송합니다. 지금은 품절입니다.');
      return false;
    }
    var have = 0;
    try {
      var cart = JSON.parse(localStorage.getItem('cg_cart') || '[]');
      /* QA: 이름이 아니라 담을 때 저장한 상품번호로 짝을 맞춥니다.
         (영어 화면에서 담으면 이름이 달라 재고 검사가 통째로 건너뛰어졌습니다) */
      cart.forEach(function(x){
        var xid = Number(x.id || x.no) || 0;
        if (xid ? (xid === Number(id)) : (x.name === p.name)) have += x.qty;
      });
    } catch(e){}

    if (have + qty > p.stock) {
      toast('남은 수량은 ' + p.stock + '개입니다.');
      return false;
    }
    return true;
  };

  /* 결제 직전 다시 확인 */
  window.cgCheckStock = function(){
    var items = [];
    try {
      var cart = JSON.parse(localStorage.getItem('cg_cart') || '[]');
      cart.forEach(function(x){
        var xid = Number(x.id || x.no) || 0;
        if (xid && STOCK[xid]) { items.push({ id: xid, qty: x.qty }); return; }
        for (var k in STOCK) {
          if (STOCK[k].name === x.name) { items.push({ id: Number(k), qty: x.qty }); break; }
        }
      });
    } catch(e){}
    if (!items.length) return Promise.resolve({ ok: true });

    return fetch(SB2 + '/rest/v1/rpc/check_stock', {
      method:'POST',
      headers:{ apikey:K2, Authorization:'Bearer ' + K2, 'Content-Type':'application/json' },
      body: JSON.stringify({ p_items: items })
    })
    .then(function(r){ return r.ok ? r.json() : { ok:true }; })
    .catch(function(){ return { ok:true }; });
  };

  /* 원래 담기 함수를 감쌉니다 */
  ['addToCart','addCart'].forEach(function(n){
    var f = window[n];
    if (typeof f !== 'function') return;
    window[n] = function(){
      var id = (typeof no !== 'undefined') ? no : null;
      try { if (window._curCard) id = Number(window._curCard.dataset.no); } catch(e){}
      var q = 1;
      try { if (typeof dQty !== 'undefined') q = dQty; } catch(e){}
      if (id && !cgCanAdd(id, q)) return false;
      return f.apply(this, arguments);
    };
  });

  /* 전에는 DOMContentLoaded · setTimeout(1200) · pageshow 가 각각 load 를 불러
     한 화면에서 재고를 세 번씩 받아 왔습니다. 한 번만 받도록 묶습니다. */
  var _busy = null, _at = 0;
  function loadOnce(force){
    var now = Date.now();
    if (!force && _busy) return _busy;                 /* 이미 받는 중 */
    if (!force && now - _at < 30000) return Promise.resolve();  /* 30초 안엔 다시 안 받음 */
    _at = now;
    _busy = load().then(function(r){ _busy = null; return r; },
                        function(e){ _busy = null; });
    return _busy;
  }

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', function(){ loadOnce(); });
  else loadOnce();
  setTimeout(mark, 2500);
  /* 뒤로 돌아왔을 때만 다시 받습니다 (캐시에서 살아난 화면) */
  window.addEventListener('pageshow', function(e){ if (e.persisted) loadOnce(true); });

  window.cgStock = STOCK;
  window.cgLoadStock = function(){ return loadOnce(true); };
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   PC 후기 — 게시판 표 형식 (10건씩 · 페이지 나눔)
   좁은 화면에서는 지금 모습 그대로 둡니다.
   ══════════════════════════════════════════════ */
(function(){
  var SB2='https://psynvpuedzjvytsgdhgg.supabase.co';
  var K2='sb_publishable_Tz7vgJXgYHQ3tyUfm87WTw_vV1Dxfuk';
  var PER = 10;
  var ROWS = [], PAGE = 1, NO = null;

  function wide(){ return window.matchMedia('(min-width:900px)').matches; }

  function esc2(s){
    return String(s==null?'':s).replace(/[&<>"]/g,function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];
    });
  }
  function ymd(s){
    var t = new Date(s);
    if (isNaN(t)) return '-';
    return t.getFullYear() + '-'
      + String(t.getMonth()+1).padStart(2,'0') + '-'
      + String(t.getDate()).padStart(2,'0');
  }
  function cut(s, n){
    s = String(s||'').replace(/\s+/g,' ').trim();
    return s.length > n ? s.slice(0, n) + '…' : s;
  }

  function load(no){
    NO = no;
    return cgRevFetch(no)
    .then(function(rows){
      ROWS = rows || [];
      PAGE = 1;
      draw();
      return ROWS;
    })
    .catch(function(){ return []; });
  }

  function draw(){
    var box = document.getElementById('dRev');
    if (!box || !wide() || !ROWS.length) return;

    var old = document.getElementById('cgRevTable');
    if (old) old.remove();

    var total = ROWS.length;
    var pages = Math.max(1, Math.ceil(total / PER));
    if (PAGE > pages) PAGE = pages;
    var from = (PAGE - 1) * PER;
    var page = ROWS.slice(from, from + PER);

    var t = document.createElement('div');
    t.id = 'cgRevTable';
    t.className = 'rev-table';

    /* 머리글(REVIEW · 총 N건)은 바로 위 요약줄과 겹쳐서 넣지 않습니다.
       예전에는 'REVIEW 4.8 33개' 와 'REVIEW 총 33건' 이 나란히 두 번 나왔습니다. */
    t.innerHTML =
      '<table><thead><tr>'
      + '<th class="c-no">번호</th>'
      + '<th class="c-th">사진</th>'
      + '<th class="c-ti">제목</th>'
      + '<th class="c-wr">작성자</th>'
      + '<th class="c-dt">작성일</th>'
      + '<th class="c-st">평점</th>'
      + '</tr></thead><tbody>'
      + page.map(function(r, i){
          var n = total - from - i;
          var thumb = r.image_url
            ? '<img class="rt-th" src="' + esc2(r.image_url) + '" alt="후기 사진"'
              + ' loading="lazy" referrerpolicy="no-referrer"'
              + ' onerror="this.parentNode.classList.add(\'no\');this.remove()">'
            : '<span class="rt-nothumb">—</span>';
          return '<tr onclick="cgRevOpen(' + r.id + ')">'
            + '<td class="c-no">' + n + '</td>'
            + '<td class="c-th">' + thumb + '</td>'
            + '<td class="c-ti">' + esc2(cut(r.body, 30)) + '</td>'
            + '<td class="c-wr">' + esc2(r.author) + '</td>'
            + '<td class="c-dt">' + ymd(r.written_at || r.created_at) + '</td>'
            + '<td class="c-st"><span class="rt-star">'
              + '★'.repeat(r.rating) + '</span></td>'
            + '</tr>'
            + '<tr class="rt-full" id="rf' + r.id + '"><td colspan="6">'
            + (r.image_url
                ? '<img src="' + esc2(r.image_url) + '" alt="후기 사진" loading="lazy"'
                  + ' referrerpolicy="no-referrer"'
                  + ' onerror="this.style.display=\'none\'">'
                : '')
            + '<p>' + esc2(r.body) + '</p>'
            + '<span class="rt-meta">' + esc2(r.source || '') + '</span>'
            + '</td></tr>';
        }).join('')
      + '</tbody></table>'
      + (pages > 1
        ? '<div class="rt-page">'
          + (PAGE > 1 ? '<button onclick="cgRevPage(' + (PAGE-1) + ')">‹</button>' : '')
          + nums(pages)
          + (PAGE < pages ? '<button onclick="cgRevPage(' + (PAGE+1) + ')">›</button>' : '')
          + '</div>'
        : '');

    box.appendChild(t);
  }

  function nums(pages){
    var s = '', a = Math.max(1, PAGE - 2), b = Math.min(pages, a + 4);
    if (b - a < 4) a = Math.max(1, b - 4);
    for (var i = a; i <= b; i++) {
      s += '<button class="' + (i === PAGE ? 'on' : '') + '"'
        + ' onclick="cgRevPage(' + i + ')">' + i + '</button>';
    }
    return s;
  }

  window.cgRevPage = function(n){
    PAGE = n;
    draw();
    var t = document.getElementById('cgRevTable');
    if (t) t.scrollIntoView({ behavior:'smooth', block:'nearest' });
  };

  window.cgRevOpen = function(id){
    var r = document.getElementById('rf' + id);
    if (!r) return;
    document.querySelectorAll('.rt-full.on').forEach(function(x){
      if (x !== r) x.classList.remove('on');
    });
    r.classList.toggle('on');
  };

  /* 팝업이 열릴 때 */
  var dim = document.getElementById('detail');
  if (dim && window.MutationObserver && !dim.dataset.revTable) {
    dim.dataset.revTable = '1';
    new MutationObserver(function(){
      if (dim.classList.contains('hide')) {
        var t = document.getElementById('cgRevTable');
        if (t) t.remove();
        return;
      }
      setTimeout(function(){
        var n = null;
        try { if (window._curCard) n = Number(window._curCard.dataset.no); } catch(e){}
        if (!n) { try { n = Number(no); } catch(e){} }
        if (n) load(n);
      }, 500);
    }).observe(dim, { attributes:true, attributeFilter:['class'] });
  }

  window.addEventListener('resize', function(){
    var t = document.getElementById('cgRevTable');
    if (!wide() && t) t.remove();
    else if (wide() && !t && ROWS.length) draw();
  });

  window.cgRevLoad = load;
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   인스타그램 — 계정으로 이어주기
   (API 심사 전까지는 링크만)
   ══════════════════════════════════════════════ */
(function(){
  var URL2 = 'https://www.instagram.com/chewgumi_official/';

  function add(){
    if (document.getElementById('cgIg')) return;
    var host = document.getElementById('ufGrid');
    if (!host) return;
    var sec = host.closest('section') || host.parentElement;
    if (!sec) return;

    var d = document.createElement('div');
    d.id = 'cgIg';
    d.className = 'ig-band';
    d.innerHTML =
      '<div class="ig-in">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
      + 'stroke-width="1.6" stroke-linecap="round">'
      + '<rect x="2" y="2" width="20" height="20" rx="5.5"/>'
      + '<circle cx="12" cy="12" r="4.2"/><path d="M17.6 6.4h.01"/></svg>'
      + '<div class="ig-t"><b>@chewgumi_official</b>'
      + '<span>새 소식과 사진을 먼저 만나보세요</span></div>'
      + '<a href="' + URL2 + '" target="_blank" rel="noopener">인스타그램에서 보기</a>'
      + '</div>';
    sec.appendChild(d);
  }

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', add);
  else add();
  setTimeout(add, 1400);
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   재입고 알림 — 품절 상품에 신청 단추
   ══════════════════════════════════════════════ */
(function(){
  var SB3='https://psynvpuedzjvytsgdhgg.supabase.co';
  var K3='sb_publishable_Tz7vgJXgYHQ3tyUfm87WTw_vV1Dxfuk';

  function mine(){
    try{
      var s = (window.cgSession ? cgSession() : null);
      if (s && s.em) return s.em;
    }catch(e){}
    try{ return localStorage.getItem('cg_last_email') || ''; }catch(e){ return ''; }
  }

  window.askRestock = function(id, name){
    var em = prompt(
      '「' + (name || '이 상품') + '」이(가) 들어오면 알려드릴게요.\n\n'
      + '알림 받으실 이메일을 넣어주세요.',
      mine());
    if (em === null) return;
    em = em.trim();
    if (!em) return;

    fetch(SB3 + '/rest/v1/rpc/ask_restock', {
      method:'POST',
      headers:{ apikey:K3, Authorization:'Bearer ' + K3, 'Content-Type':'application/json' },
      body: JSON.stringify({ p_product_id: Number(id), p_email: em, p_phone: '' })
    })
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(d){
      if (!d) { alert('신청하지 못했습니다.'); return; }
      alert(d.msg || (d.ok ? '신청했습니다.' : '신청하지 못했습니다.'));
      if (d.ok) {
        try{ localStorage.setItem('cg_last_email', em); }catch(e){}
        mark();
      }
    })
    .catch(function(){ alert('신청하지 못했습니다.'); });
  };

  /* 품절 카드에 단추를 답니다 */
  function mark(){
    document.querySelectorAll('.card.is-sold').forEach(function(c){
      if (c.querySelector('.restock-btn')) return;
      var id = Number(c.dataset.no);
      if (!id) return;
      var nm = (c.querySelector('.p-name, .name, h3') || {}).textContent || '';

      var b = document.createElement('button');
      b.className = 'restock-btn';
      b.type = 'button';
      b.textContent = '재입고 알림 받기';
      b.onclick = function(e){
        e.preventDefault(); e.stopPropagation();
        askRestock(id, nm.trim());
      };
      c.appendChild(b);
    });
  }

  if (window.MutationObserver) {
    var t = null;
    new MutationObserver(function(){
      clearTimeout(t); t = setTimeout(mark, 300);
    }).observe(document.documentElement, { childList:true, subtree:true });
  }
  setTimeout(mark, 1500);
  setTimeout(mark, 3000);
  window.cgMarkRestock = mark;
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* USER FILMS — 사진·영상 보내기 */
(function(){
  if (window.filmClose) return;

  window.filmClose = function(){
    var d = document.getElementById('filmDim')
         || document.querySelector('.uf-send, .film-dim');
    if (d) d.classList.add('hide');
    var m = document.getElementById('ufMsg');
    if (m) { m.textContent = ''; m.className = 'uf-msg'; }
  };

  window.filmSubmit = function(){
    var m = document.getElementById('ufMsg');
    function say(t, k){
      if (!m) { alert(t); return; }
      m.className = 'uf-msg' + (k ? ' ' + k : '');
      m.textContent = t;
    }

    var url = (document.getElementById('ufUrl') || {}).value || '';
    var memo = (document.getElementById('ufMemo') || {}).value || '';
    url = String(url).trim();

    if (!url) { say('사진이나 영상 주소를 넣어주세요.', 'bad'); return; }
    if (!/^https?:\/\//.test(url)) {
      say('http 로 시작하는 주소를 넣어주세요.', 'bad'); return;
    }

    var btn = document.getElementById('ufGo');
    if (btn) btn.disabled = true;
    say('보내는 중…');

    fetch('https://psynvpuedzjvytsgdhgg.supabase.co/rest/v1/reports', {
      method:'POST',
      headers:{
        apikey:'sb_publishable_Tz7vgJXgYHQ3tyUfm87WTw_vV1Dxfuk',
        Authorization:'Bearer sb_publishable_Tz7vgJXgYHQ3tyUfm87WTw_vV1Dxfuk',
        'Content-Type':'application/json',
        Prefer:'return=minimal'
      },
      body: JSON.stringify({
        kind: 'user_film',
        title: '고객 사진·영상',
        body: String(memo).trim(),
        link: url
      })
    })
    .then(function(r){
      if (btn) btn.disabled = false;
      if (!r.ok) { say('보내지 못했습니다. 잠시 뒤 다시 해주세요.', 'bad'); return; }
      say('고맙습니다. 확인 후 올려드리겠습니다.', 'ok');
      var u = document.getElementById('ufUrl');
      var mm = document.getElementById('ufMemo');
      if (u) u.value = '';
      if (mm) mm.value = '';
      setTimeout(filmClose, 1800);
    })
    .catch(function(){
      if (btn) btn.disabled = false;
      say('보내지 못했습니다.', 'bad');
    });
  };
})();
}catch(e){setTimeout(function(){throw e})}

try{
/* ══════════════════════════════════════════════
   USER FILMS — 사진 크게 보기 · 영상 재생
   ══════════════════════════════════════════════ */
(function(){
  if (window.ufView) return;

  function dim(inner){
    var old = document.getElementById('ufDim');
    if (old) old.remove();

    var d = document.createElement('div');
    d.id = 'ufDim';
    d.className = 'uf-dim';
    d.innerHTML = '<div class="uf-w">'
      + '<button class="uf-close" type="button" aria-label="닫기">✕</button>'
      + inner + '</div>';
    document.body.appendChild(d);

    function close(){
      d.remove();
      document.removeEventListener('keydown', esc);
    }
    function esc(e){ if (e.key === 'Escape') close(); }

    d.querySelector('.uf-close').onclick = close;
    d.onclick = function(e){ if (e.target === d) close(); };
    document.addEventListener('keydown', esc);
  }

  /* 사진 크게 보기 */
  window.ufView = function(src){
    if (!src) return;
    dim('<img src="' + String(src).replace(/"/g,'&quot;') + '" alt="" '
      + 'referrerpolicy="origin" loading="eager">');
  };

  /* 구글 드라이브 영상 */
  window.ufPlay = function(id){
    if (!id) return;
    var url = 'https://drive.google.com/file/d/'
      + String(id).replace(/[^\w-]/g,'') + '/preview';
    dim('<iframe src="' + url + '" allow="autoplay" '
      + 'allowfullscreen title="영상"></iframe>');
  };
})();
}catch(e){setTimeout(function(){throw e})}
