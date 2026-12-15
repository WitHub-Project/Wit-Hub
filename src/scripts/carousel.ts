/**
 * 無限ループ横スクロール・カルーセル（設計書 Block 3 / Block 4）
 *
 * - 3倍クローン（前後にクローンを1セットずつ）で無限ループ。スクロールが止まった時点で中央セットへ無音で再配置
 * - scroll-snap-type: x mandatory ＋ scroll-snap-stop: always で1枚ずつ吸着
 * - ピル型ドット（現在地が28pxへ伸長）＋件数カウンター（1 / N）
 * - PCではマウスドラッグにも対応（ドラッグ後のクリックは無効化）
 * - クローンは aria-hidden ＋ tabindex=-1 で支援技術・キーボードからは除外（HTML本体は1セットのみ＝クローラー向けに重複なし）
 */

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const behavior = (): ScrollBehavior => (reduceMotion() ? 'auto' : 'smooth');

function setupCarousel(track: HTMLElement) {
  if (track.dataset.carouselReady) return;
  track.dataset.carouselReady = '1';

  const originals = Array.from(track.children) as HTMLElement[];
  const count = originals.length;
  if (count < 2) return;

  const makeClone = (node: HTMLElement) => {
    const clone = node.cloneNode(true) as HTMLElement;
    clone.setAttribute('aria-hidden', 'true');
    clone.dataset.loopClone = '1';
    clone.querySelectorAll('a, button, [tabindex]').forEach((el) => el.setAttribute('tabindex', '-1'));
    clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    return clone;
  };
  track.prepend(...originals.map(makeClone));
  track.append(...originals.map(makeClone));

  const step = () => {
    const a = track.children[0] as HTMLElement | undefined;
    const b = track.children[1] as HTMLElement | undefined;
    return a && b ? Math.max(1, b.offsetLeft - a.offsetLeft) : track.clientWidth;
  };
  const setWidth = () => {
    const first = track.children[count] as HTMLElement | undefined;
    const firstAfter = track.children[count * 2] as HTMLElement | undefined;
    return first && firstAfter ? firstAfter.offsetLeft - first.offsetLeft : step() * count;
  };

  /** スナップを一時的に外してスクロール位置を瞬時にずらす */
  const silentShift = (delta: number) => {
    if (!delta) return;
    const prev = track.style.scrollSnapType;
    track.style.scrollSnapType = 'none';
    track.scrollLeft += delta;
    void track.offsetWidth;
    track.style.scrollSnapType = prev;
  };

  /** 中央セットの範囲外にいれば、同じ見た目の位置へ再配置 */
  const rebase = () => {
    const sw = setWidth();
    if (!sw) return;
    if (track.scrollLeft < sw * 0.5) silentShift(sw);
    else if (track.scrollLeft >= sw * 1.5) silentShift(-sw);
  };

  const currentIndex = () => {
    const sw = setWidth();
    const s = step();
    if (!sw || !s) return 0;
    const pos = (((track.scrollLeft - sw) % sw) + sw) % sw;
    return Math.round(pos / s) % count;
  };

  // ---- インジケーター（ピル型ドット＋カウンター） ----
  const indicator = track.dataset.indicator ? document.getElementById(track.dataset.indicator) : null;
  const accent = track.dataset.accent || '#0f4c63';
  const label = track.getAttribute('aria-label') || 'カルーセル';
  let dots: HTMLButtonElement[] = [];
  let counter: HTMLElement | null = null;

  if (indicator) {
    indicator.style.setProperty('--dot-accent', accent);
    const dotWrap = document.createElement('div');
    dotWrap.className = 'flex items-center gap-2';
    dots = originals.map((_, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'carousel-dot p-1.5 -m-1';
      btn.setAttribute('aria-label', `${label}：${i + 1}件目を表示`);
      btn.setAttribute('aria-current', i === 0 ? 'true' : 'false');
      const pill = document.createElement('span');
      pill.className = 'carousel-dot-pill';
      btn.append(pill);
      btn.addEventListener('click', () => {
        rebase();
        track.scrollTo({ left: setWidth() + i * step(), behavior: behavior() });
      });
      dotWrap.append(btn);
      return btn;
    });
    const count$ = document.createElement('div');
    count$.className = 'text-xs font-mono tabular-nums text-subtle tracking-tight shrink-0';
    count$.setAttribute('aria-live', 'polite');
    count$.innerHTML = `<span data-current class="font-bold text-[13px]" style="color:${accent}">1</span><span class="mx-0.5 text-[#c2beb5]">/</span><span>${count}</span>`;
    counter = count$.querySelector('[data-current]');
    indicator.replaceChildren(dotWrap, count$);
  }

  let lastIdx = -1;
  const updateIndicator = () => {
    const idx = currentIndex();
    if (idx === lastIdx) return;
    lastIdx = idx;
    dots.forEach((d, i) => d.setAttribute('aria-current', String(i === idx)));
    if (counter) counter.textContent = String(idx + 1);
  };

  // ---- スクロール処理 ----
  let settleTimer = 0;
  let rafPending = false;
  track.addEventListener(
    'scroll',
    () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          updateIndicator();
        });
      }
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        if (!dragging) rebase();
      }, 140);
    },
    { passive: true },
  );
  if ('onscrollend' in window) {
    track.addEventListener('scrollend', () => {
      if (!dragging) rebase();
      updateIndicator();
    });
  }

  // ---- 前へ / 次へボタン ----
  const go = (dir: 1 | -1) => {
    rebase();
    const s = step();
    const target = (Math.round(track.scrollLeft / s) + dir) * s;
    track.scrollTo({ left: target, behavior: behavior() });
  };
  document.querySelectorAll<HTMLElement>(`[data-carousel-prev="${track.id}"]`).forEach((b) => b.addEventListener('click', () => go(-1)));
  document.querySelectorAll<HTMLElement>(`[data-carousel-next="${track.id}"]`).forEach((b) => b.addEventListener('click', () => go(1)));

  // キーボード（トラックにフォーカスがあるとき左右キー）
  track.addEventListener('keydown', (e) => {
    if (e.target !== track) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(-1);
    }
  });

  // ---- マウスドラッグ（タッチは標準スクロールに任せる） ----
  let dragging = false;
  let pointerDown = false;
  let moved = false;
  let startX = 0;
  let startLeft = 0;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    pointerDown = true;
    moved = false;
    startX = e.clientX;
    startLeft = track.scrollLeft;
  });
  window.addEventListener('pointermove', (e) => {
    if (!pointerDown) return;
    const dx = e.clientX - startX;
    if (!dragging && Math.abs(dx) > 6) {
      dragging = true;
      moved = true;
      track.classList.add('is-mouse-dragging');
    }
    if (dragging) track.scrollLeft = startLeft - dx * 1.15;
  });
  window.addEventListener('pointerup', () => {
    if (!pointerDown) return;
    pointerDown = false;
    if (!dragging) return;
    dragging = false;
    track.classList.remove('is-mouse-dragging');
    const s = step();
    const delta = track.scrollLeft - startLeft;
    let idx = Math.round(track.scrollLeft / s);
    if (Math.abs(delta) > 35 && Math.abs(delta) < s * 0.5) idx = Math.round(startLeft / s) + (delta > 0 ? 1 : -1);
    track.scrollTo({ left: idx * s, behavior: behavior() });
  });
  // ドラッグ直後のクリック（リンク遷移）を抑止
  track.addEventListener(
    'click',
    (e) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    },
    true,
  );
  track.addEventListener('dragstart', (e) => e.preventDefault());

  // ---- 初期位置・リサイズ ----
  const align = () => {
    const idx = Math.max(0, lastIdx);
    silentShift(setWidth() + idx * step() - track.scrollLeft);
    lastIdx = -1;
    updateIndicator();
  };
  requestAnimationFrame(() => {
    silentShift(setWidth() - track.scrollLeft);
    lastIdx = -1;
    updateIndicator();
  });
  let resizeTimer = 0;
  window.addEventListener(
    'resize',
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(align, 120);
    },
    { passive: true },
  );
}

export function initCarousels() {
  document.querySelectorAll<HTMLElement>('[data-loop-carousel]').forEach(setupCarousel);
}
