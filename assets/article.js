/* 춘천IN — 기사 상세 페이지 공통 기능 (assets/article.js)
 * 이 파일 하나만 수정하면 articles/ 폴더의 모든 기사 기능·메뉴·댓글 확장이 일괄 반영됩니다.
 */
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window.__t);
  window.__t = setTimeout(() => t.classList.remove('show'), 2600);
}
function robustCopy(text, okMsg, promptLabel) {
  function legacyCopy() {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) {
        showToast(okMsg);
        return true;
      }
    } catch (e) {}
    return false;
  }
  function promptFallback() {
    window.prompt(promptLabel + ' (길게 눌러 복사하세요)', text);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () {
      showToast(okMsg);
    }).catch(function () {
      if (!legacyCopy()) promptFallback();
    });
  } else {
    if (!legacyCopy()) promptFallback();
  }
}
function copyTextFallback(url) {
  robustCopy(url, '기사 주소가 복사되었습니다. 카카오톡이나 밴드에 붙여넣으세요.', '기사 주소 복사');
}
function shareArticle() {
  const ogUrlMeta = document.querySelector('meta[property="og:url"]');
  const fallbackUrl = (ogUrlMeta && ogUrlMeta.content) ? ogUrlMeta.content : window.location.href;
  const shareUrl = window.location.protocol === 'file:' ? fallbackUrl : window.location.href;
  if (navigator.share) {
    navigator.share({ title: document.title, url: shareUrl }).catch(err => {
      if (err && err.name !== 'AbortError') copyTextFallback(shareUrl);
    });
  } else {
    copyTextFallback(shareUrl);
  }
}
function toggleSupportDrawer(btn) {
  const body = document.getElementById('supportDrawerBody');
  if (!body) return;
  const isOpen = body.classList.toggle('is-open');
  btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
}
function copyArtistAccount() {
  const el = document.getElementById('artistAccount');
  if (!el) return;
  robustCopy(el.innerText.trim(), '작가·필자의 응원 계좌번호가 복사되었습니다.', '작가·필자 응원 계좌번호');
}
document.querySelectorAll('.hl-target').forEach(p => {
  p.addEventListener('dblclick', () => {
    const on = p.classList.toggle('is-highlighted');
    showToast(on ? '문장에 밑줄을 그었습니다. (다시 더블클릭하면 해제)' : '밑줄을 해제했습니다.');
  });
});
(function () {
  const targets = document.querySelectorAll('.article-body p, .article-body h2, .article-body blockquote, .inline-figure, .ba-slider-wrap, .inline-video');
  if (!('IntersectionObserver' in window)) return;
  targets.forEach(el => el.classList.add('ink-reveal'));
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  targets.forEach(el => io.observe(el));
})();
const darkroomPhotos = Array.from(document.querySelectorAll('.darkroom-trigger'));
let currentDarkroomIdx = 0;
function openDarkroom(idx) {
  const overlay = document.getElementById('darkroomOverlay');
  const imgEl = document.getElementById('darkroomImg');
  const capEl = document.getElementById('darkroomCaption');
  const cntEl = document.getElementById('darkroomCounter');
  const stripEl = document.getElementById('darkroomStrip');
  const prevBtn = document.getElementById('darkroomPrev');
  const nextBtn = document.getElementById('darkroomNext');
  if (!overlay || darkroomPhotos.length === 0) return;
  const safeIdx = (idx + darkroomPhotos.length) % darkroomPhotos.length;
  currentDarkroomIdx = safeIdx;
  const target = darkroomPhotos[safeIdx];
  imgEl.src = target.src;
  capEl.textContent = target.getAttribute('data-caption') || target.alt || '';
  cntEl.textContent = 'GALLERY · ' + (safeIdx + 1) + ' / ' + darkroomPhotos.length;
  const showNav = darkroomPhotos.length > 1;
  if (prevBtn) prevBtn.style.display = showNav ? 'flex' : 'none';
  if (nextBtn) nextBtn.style.display = showNav ? 'flex' : 'none';
  stripEl.innerHTML = '';
  let activeThumb = null;
  darkroomPhotos.forEach((ph, i) => {
    const th = document.createElement('img');
    th.src = ph.src;
    th.className = 'darkroom-thumb' + (i === safeIdx ? ' active' : '');
    th.onclick = () => openDarkroom(i);
    if (i === safeIdx) activeThumb = th;
    stripEl.appendChild(th);
  });
  overlay.classList.add('is-open');
  if (activeThumb && activeThumb.scrollIntoView) {
    activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }
}
function stepDarkroom(delta) {
  if (darkroomPhotos.length <= 1) return;
  openDarkroom(currentDarkroomIdx + delta);
}
function closeDarkroom() {
  const overlay = document.getElementById('darkroomOverlay');
  if (overlay) overlay.classList.remove('is-open');
}
darkroomPhotos.forEach((img, idx) => img.addEventListener('click', () => openDarkroom(idx)));
(function () {
  const stage = document.getElementById('darkroomStage');
  if (!stage) return;
  let startX = 0, startY = 0;
  stage.addEventListener('touchstart', function (e) {
    if (!e.touches || e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (!e.changedTouches || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      stepDarkroom(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
})();
document.addEventListener('keydown', e => {
  const overlay = document.getElementById('darkroomOverlay');
  if (!overlay || !overlay.classList.contains('is-open')) return;
  if (e.key === 'Escape') closeDarkroom();
  else if (e.key === 'ArrowLeft') stepDarkroom(-1);
  else if (e.key === 'ArrowRight') stepDarkroom(1);
});
(function () {
  if (window.location.protocol === 'file:') return;
  fetch('../top.html?v=' + Date.now())
    .then(res => res.ok ? res.text() : '')
    .then(html => {
      if (!html || !html.trim()) return;
      var headerEl = document.getElementById('siteHeader') || document.querySelector('header');
      if (!headerEl) return;
      var activeCat = document.body.getAttribute('data-cat') || '';
      if (activeCat === 'notice' && document.body.getAttribute('data-notice-tag') === '창간사') {
        activeCat = 'launch';
      }
      if (!activeCat) {
        var activeLink = headerEl.querySelector('a.is-active-nav');
        if (activeLink) {
          activeCat = activeLink.getAttribute('data-nav') || '';
          if (!activeCat) {
            var m = (activeLink.getAttribute('href') || '').match(/[?&]cat=([^&]+)/);
            if (m) activeCat = m[1];
          }
        }
      }
      var tmp = document.createElement('div');
      tmp.innerHTML = html.trim();
      var newHeader = tmp.firstElementChild;
      if (!newHeader) return;
      newHeader.querySelectorAll('a[href]').forEach(function (a) {
        var href = a.getAttribute('href') || '';
        if (href && !/^(?:https?:|mailto:|\/|#|data:|\.\.\/)/i.test(href)) {
          a.setAttribute('href', '../' + href);
        }
        if (activeCat && a.getAttribute('data-nav') === activeCat) {
          a.classList.add('is-active-nav');
          var subWrap = a.closest('.nav-has-sub');
          if (subWrap) {
            var parentTrigger = subWrap.querySelector(':scope > a');
            if (parentTrigger) parentTrigger.classList.add('is-active-nav');
          }
        }
      });
      headerEl.outerHTML = newHeader.outerHTML;
    })
    .catch(() => {});
  fetch('../bottom.html?v=' + Date.now())
    .then(res => res.ok ? res.text() : '')
    .then(html => {
      if (html && html.trim()) {
        var footerEl = document.getElementById('footer');
        if (footerEl) {
          var fTmp = document.createElement('div');
          fTmp.innerHTML = html.trim();
          var newFooter = fTmp.firstElementChild;
          if (newFooter) {
            newFooter.querySelectorAll('a[href]').forEach(function (a) {
              var href = a.getAttribute('href') || '';
              if (href && !/^(?:https?:|mailto:|\/|#|data:|\.\.\/)/i.test(href)) {
                a.setAttribute('href', '../' + href);
              }
            });
            footerEl.outerHTML = newFooter.outerHTML;
          }
        }
      }
    })
    .catch(() => {});
})();
(function () {
  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('.nav-has-sub > a');
    if (trigger && window.matchMedia('(hover: none), (max-width: 1180px)').matches) {
      var li = trigger.parentElement;
      if (!li.classList.contains('is-open')) {
        e.preventDefault();
        document.querySelectorAll('.nav-has-sub.is-open').forEach(function (el) {
          if (el !== li) el.classList.remove('is-open');
        });
        li.classList.add('is-open');
      }
      return;
    }
    if (!e.target.closest('.nav-has-sub')) {
      document.querySelectorAll('.nav-has-sub.is-open').forEach(function (el) {
        el.classList.remove('is-open');
      });
    }
  });
})();
document.addEventListener('contextmenu', function (e) {
  if (e.target && e.target.tagName === 'IMG') {
    e.preventDefault();
    showToast('저작권 보호를 위해 사진의 우클릭 저장이 제한됩니다.');
  }
});
document.addEventListener('dragstart', function (e) {
  if (e.target && e.target.tagName === 'IMG') e.preventDefault();
});
document.querySelectorAll('.ba-slider').forEach(function (slider) {
  var beforeWrap = slider.querySelector('.ba-before-wrap');
  var handle = slider.querySelector('.ba-handle');
  var isDragging = false;
  function updatePosition(clientX) {
    var rect = slider.getBoundingClientRect();
    var percent = ((clientX - rect.left) / rect.width) * 100;
    percent = Math.max(0, Math.min(100, percent));
    beforeWrap.style.clipPath = 'inset(0 ' + (100 - percent) + '% 0 0)';
    handle.style.left = percent + '%';
  }
  var startPercent = parseFloat(slider.dataset.start) || 50;
  beforeWrap.style.clipPath = 'inset(0 ' + (100 - startPercent) + '% 0 0)';
  handle.style.left = startPercent + '%';
  slider.addEventListener('pointerdown', function (e) {
    isDragging = true;
    slider.classList.add('dragging');
    slider.setPointerCapture(e.pointerId);
    updatePosition(e.clientX);
  });
  slider.addEventListener('pointermove', function (e) {
    if (!isDragging) return;
    updatePosition(e.clientX);
  });
  function stopDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    slider.classList.remove('dragging');
    if (slider.hasPointerCapture(e.pointerId)) slider.releasePointerCapture(e.pointerId);
  }
  slider.addEventListener('pointerup', stopDrag);
  slider.addEventListener('pointercancel', stopDrag);
});
