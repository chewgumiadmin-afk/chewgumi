/*! ChewGumi PWA v1 · MedIT */
(function () {
  'use strict';

  /* 서비스워커 등록 */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {});
    });
  }

  /* 설치 안내 */
  var deferred = null;
  var KEY = 'cg_pwa_hide';
  function hidden() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function hide() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }

  /* 한 번에 하나만 — 「재입고 · 쿠폰 소식」 알림 띠가 떠 있으면 그것이 닫힌 뒤에 띄웁니다 (2027-01-02) */
  var waited = 0;
  function bar() {
    if (document.getElementById('cgPwa')) return;
    var pb = document.getElementById('cgPushBar');
    if (pb && pb.classList.contains('on') && waited++ < 40) { setTimeout(bar, 3000); return; }
    var d = document.createElement('div');
    d.id = 'cgPwa';
    d.className = 'cg-pwa';
    d.innerHTML =
      '<img src="assets/icon-192.png" alt="">' +
      '<div class="t"><b>홈 화면에 추가</b>' +
      '<span>앱처럼 빠르게 열 수 있어요</span></div>' +
      '<button class="go" id="cgPwaGo">추가</button>' +
      '<button class="cl" id="cgPwaNo" aria-label="홈 화면 추가 안내 닫기">&times;</button>';
    document.body.appendChild(d);
    requestAnimationFrame(function () { d.classList.add('on'); });

    d.querySelector('#cgPwaGo').onclick = function () {
      if (!deferred) { d.classList.remove('on'); return; }
      deferred.prompt();
      deferred.userChoice.then(function () {
        deferred = null;
        d.classList.remove('on');
        hide();
      });
    };
    d.querySelector('#cgPwaNo').onclick = function () {
      d.classList.remove('on');
      hide();
    };
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    /* 장바구니·주문서에서는 띠를 띄우지 않습니다 — 「주문서 작성하기」 단추와 결제 금액을 덮습니다 */
    if (/\/(cart|checkout)(\.html)?$/.test(location.pathname)) return;
    if (!hidden() && !window.matchMedia('(display-mode: standalone)').matches) {
      setTimeout(bar, 2600);
    }
  });

  window.addEventListener('appinstalled', function () {
    hide();
    var d = document.getElementById('cgPwa');
    if (d) d.classList.remove('on');
  });

  /* 수동 호출용 */
  window.cgInstall = function () {
    if (deferred) { deferred.prompt(); return true; }
    alert('브라우저 메뉴에서 "홈 화면에 추가"를 선택해 주세요.');
    return false;
  };
})();
