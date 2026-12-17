/* 겹쳐 뜨는 화면(서랍·모달)의 키보드·스크린리더 동작 — 겉모습은 건드리지 않습니다 (#195 CG-195-3)
   cgFocus.open(root, {from})   초점을 안으로 옮기고 Tab 을 안에 가둡니다. 연 단추를 기억합니다
   cgFocus.close(root)          가둠을 풀고 연 단추로 초점을 돌려줍니다 */
(function(){
  if (window.cgFocus) return;
  var SEL = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  var stack = [];
  function items(root){
    return Array.prototype.filter.call(root.querySelectorAll(SEL), function(el){
      return el.offsetWidth || el.offsetHeight || el.getClientRects().length;
    });
  }
  function top(){ return stack[stack.length - 1]; }
  document.addEventListener('keydown', function(e){
    var t = top(); if (!t || e.key !== 'Tab') return;
    var list = items(t.root);
    if (!list.length) { e.preventDefault(); t.root.focus && t.root.focus(); return; }
    var first = list[0], last = list[list.length - 1], a = document.activeElement;
    if (!t.root.contains(a)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
  }, true);
  function focusIn(t, tries){
    var list = items(t.root), el = list[0];
    if (el) { el.focus({preventScroll:true}); if (t.root.contains(document.activeElement)) return; }
    if (tries > 0) setTimeout(function(){ focusIn(t, tries - 1); }, 60);
    else { if (!t.root.hasAttribute('tabindex')) t.root.setAttribute('tabindex','-1'); t.root.focus({preventScroll:true}); }
  }
  window.cgFocus = {
    open: function(root, o){
      if (!root) return;
      o = o || {};
      for (var i = stack.length - 1; i >= 0; i--) if (stack[i].root === root) return;
      var t = { root: root, from: o.from || document.activeElement };
      stack.push(t);
      focusIn(t, 6); /* 전환(transition) 동안 숨은 상태일 수 있어 잠깐 다시 시도합니다 */
    },
    close: function(root){
      for (var i = stack.length - 1; i >= 0; i--) if (stack[i].root === root) {
        var t = stack.splice(i, 1)[0];
        /* 닫는 순간에는 연 단추가 아직 가려져 있을 수 있어(본문 클래스 정리 직후) 잠깐 다시 시도합니다 */
        (function back(n){
          var f = t.from;
          if (!f || !f.focus || !document.contains(f)) return;
          f.focus({preventScroll:true});
          if (document.activeElement !== f && n > 0) setTimeout(function(){ back(n - 1); }, 50);
        })(6);
        return;
      }
    }
  };
})();
