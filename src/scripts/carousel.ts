/**
 * 無限ループ横スクロール・カルーセル（設計書 Block 3 / Block 4）
 *
 * - 3倍クローン（前後にクローンを1セットずつ）で無限ループ。スクロールが止まった時点で中央セットへ無音で再配置
 * - scroll-snap-type: x mandatory ＋ scroll-snap-stop: always で1枚ずつ吸着
 * - ピル型ドット（現在地が28pxへ伸長）＋件数カウンター（1 / N）
 * - 指とマウスのドラッグに対応。離すと1枚分の位置で、行き過ぎずに止まる（ドラッグ後のクリックは無効化）
 * - data-autoplay を付けると自動で送ります。マウスを乗せている・指で触れている・キーボードで操作している間は止まり、離してしばらくすると再開します
 *   画面にあまり見えていないとき・メニューを開いているとき・動きを減らす設定のときも送りません。止めるボタンも出します
 * - 送った直後に carousel:enter（detail.index = 新しく見えてくる項目）を発火します
 * - クローンは aria-hidden ＋ tabindex=-1 で支援技術・キーボードからは除外（HTML本体は1セットのみ＝クローラー向けに重複なし）
 */

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const behavior = (): ScrollBehavior => (reduceMotion() ? 'auto' : 'smooth');

/** 自動送り。go は「1枚送る」処理 */
function setupAutoplay(track: HTMLElement, controls: HTMLElement, live: HTMLElement, go: (dir: 1 | -1) => void) {
  const section = track.closest('section') ?? track;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  /** 1枚ずつ見せるスマホは、読む時間を長めに取る */
  const interval = () => (window.innerWidth < 640 ? 6500 : 5000);
  let playing = true;
  let mouse = false;
  let touching = false;
  let auto = false;
  let nextAt = 0;
  const rest = (ms: number) => (nextAt = Math.max(nextAt, performance.now() + ms));

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'carousel-toggle';
  toggle.innerHTML =
    '<svg class="icon-pause" aria-hidden="true" width="18" height="18" viewBox="0 0 22 22" fill="currentColor"><path d="M5 4h4v14H5zM13 4h4v14h-4z"></path></svg><svg class="icon-play" aria-hidden="true" width="18" height="18" viewBox="0 0 22 22" fill="currentColor"><path d="M6 3.5v15l12-7.5z"></path></svg>';
  controls.append(toggle);
  const sync = () => {
    toggle.dataset.playing = String(playing);
    toggle.setAttribute('aria-label', playing ? 'カードの自動送りを止める' : 'カードの自動送りを始める');
    // 自動で送っている間は、件数を読み上げ続けない
    live.setAttribute('aria-live', playing && !reduce.matches ? 'off' : 'polite');
  };
  toggle.addEventListener('click', () => {
    playing = !playing;
    sync();
  });
  reduce.addEventListener('change', sync);
  sync();

  // ページのスクロールで、止まっているマウスの下にカードが来ただけのときは「触っている」と見なさない
  track.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) mouse = true;
  });
  track.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    mouse = false;
    rest(2500);
  });
  section.addEventListener('pointerdown', () => (touching = true));
  const release = () => {
    if (!touching) return;
    touching = false;
    rest(8000);
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  section.addEventListener('keydown', () => rest(8000));
  window.addEventListener('scroll', () => rest(1500), { passive: true });
  // 指やトラックパッドで横に動かしたとき（自動送りによるスクロールは除く）
  track.addEventListener('scroll', () => !auto && rest(8000), { passive: true });

  window.setInterval(() => {
    const now = performance.now();
    const r = track.getBoundingClientRect();
    const seen = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 64);
    if (!playing || reduce.matches || document.hidden || document.documentElement.hasAttribute('data-menu-open') || seen < r.height * 0.6) {
      nextAt = now + interval() - 1500;
      return;
    }
    if (mouse || touching || section.querySelector(':focus-visible')) {
      rest(2500);
      return;
    }
    if (now < nextAt) return;
    auto = true;
    window.setTimeout(() => (auto = false), 1400);
    go(1);
    nextAt = now + interval();
  }, 200);
}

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
    count$.className = 'text-[13px] tabular-nums text-slate shrink-0';
    count$.setAttribute('aria-live', 'polite');
    count$.innerHTML = `<span data-current class="font-bold" style="color:${accent}">1</span><span class="mx-0.5">/</span><span>${count}</span>`;
    counter = count$.querySelector('[data-current]');
    const side = document.createElement('div');
    side.className = 'flex items-center gap-1';
    side.append(count$);
    indicator.replaceChildren(dotWrap, side);
    if (track.hasAttribute('data-autoplay')) setupAutoplay(track, side, count$, (dir) => go(dir));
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
    if (dragging) return;
    rebase();
    const s = step();
    const target = (Math.round(track.scrollLeft / s) + dir) * s;
    const visible = Math.max(1, Math.round(track.clientWidth / s));
    const index = (currentIndex() + (dir > 0 ? visible : -1) + count) % count;
    track.dispatchEvent(new CustomEvent('carousel:enter', { detail: { index } }));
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

  // ---- 指・マウスのドラッグ ----
  // 指の横スクロールもここで動かす。標準の慣性スクロールに任せると、iPhone で止まるときに行き過ぎて戻る（バウンドする）ため
  let dragging = false;
  let moved = false;
  let pointerId: number | null = null;
  let startX = 0;
  let startLeft = 0;
  let lastX = 0;
  let lastTime = 0;
  /** 直近の指の速さ（px/ms。右へ動かすと正） */
  let velocity = 0;
  let frame = 0;

  /** 行き過ぎずに left で止まる。止まるまでスナップと再配置は休ませる */
  const glideTo = (left: number) => {
    const begin = track.scrollLeft;
    const began = performance.now();
    const duration = reduceMotion() ? 0 : 320;
    const tick = (now: number) => {
      const t = duration ? Math.min(1, Math.max(0, now - began) / duration) : 1;
      track.scrollLeft = begin + (left - begin) * (1 - (1 - t) ** 3);
      if (t < 1) {
        frame = requestAnimationFrame(tick);
        return;
      }
      stopGlide();
      rebase();
      updateIndicator();
    };
    frame = requestAnimationFrame(tick);
  };
  const stopGlide = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    dragging = false;
    track.classList.remove('is-dragging');
  };

  track.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    pointerId = e.pointerId;
    moved = false;
    startX = lastX = e.clientX;
    lastTime = e.timeStamp;
    velocity = 0;
  });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pointerId) return;
    if (!moved) {
      if (Math.abs(e.clientX - startX) <= 6) return;
      // 止まる途中でつかみ直しても吸着で戻らないよう、スナップは外したままにする
      cancelAnimationFrame(frame);
      dragging = true;
      moved = true;
      track.classList.add('is-dragging');
      rebase();
      startX = lastX = e.clientX;
      startLeft = track.scrollLeft;
    }
    const elapsed = e.timeStamp - lastTime;
    if (elapsed > 0) velocity = (e.clientX - lastX) / elapsed;
    lastX = e.clientX;
    lastTime = e.timeStamp;
    track.scrollLeft = startLeft - (e.clientX - startX) * (e.pointerType === 'mouse' ? 1.15 : 1);
  });
  const endDrag = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    if (!moved) return;
    const s = step();
    const delta = track.scrollLeft - startLeft;
    const base = Math.round(startLeft / s);
    let idx = Math.round(track.scrollLeft / s);
    const flicked = e.timeStamp - lastTime < 80 && Math.abs(velocity) > 0.3 && velocity * delta < 0;
    if (idx === base && (Math.abs(delta) > 35 || flicked)) idx = base + (delta > 0 ? 1 : -1);
    const cards = track.children as HTMLCollectionOf<HTMLElement>;
    const card = cards[Math.min(cards.length - 1, Math.max(0, idx))];
    glideTo(card.offsetLeft - cards[0].offsetLeft);
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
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
