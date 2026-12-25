/**
 * ヘッダーの動き：トップの絵に重なっている間の色、PCの開くメニュー、スマホの引き出しメニュー
 * 開いている間は <html data-menu-open> が付き、トップの絵やカードの自動送りはこれを見て止まります
 */
import { SCENES } from '../data/scenes';
import { createShapes, applyShapes } from './shapes';

const root = document.documentElement;
const header = document.getElementById('siteHeader');
const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

// ---- トップの絵に重なっている間は、絵と同じ色にする ----
const hero = byId('hero');
if (header && hero && header.classList.contains('is-overlay')) {
  let pending = false;
  const update = () => {
    pending = false;
    header.classList.toggle('is-over', window.scrollY <= hero.offsetHeight - header.offsetHeight);
  };
  const request = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  update();
}

// ---- PC：横いっぱいに開くメニュー ----
const mega = byId('megaMenu');
if (header && mega) {
  const triggers = Array.from(header.querySelectorAll<HTMLAnchorElement>('[data-menu]'));
  const blocks = Array.from(mega.querySelectorAll<HTMLElement>('[data-menu-block]'));
  const art = byId('megaArt');
  let open: string | null = null;
  let timer = 0;

  const show = (key: string | null) => {
    if (key === open) return;
    open = key;
    if (key) {
      if (art && !art.childElementCount) createShapes(art, SCENES[0].shapes);
      blocks.forEach((b) => (b.hidden = b.dataset.menuBlock !== key));
    }
    header.classList.toggle('is-open', !!key);
    root.toggleAttribute('data-menu-open', !!key);
    triggers.forEach((t) => t.setAttribute('aria-expanded', String(t.dataset.menu === key)));
  };
  const plan = (key: string | null, ms: number) => {
    window.clearTimeout(timer);
    if (ms) timer = window.setTimeout(() => show(key), ms);
    else show(key);
  };

  let pointer = '';
  header.addEventListener('pointerdown', (e) => (pointer = e.pointerType), true);
  const mouseOnly = (fn: () => void) => (e: PointerEvent) => {
    if (e.pointerType === 'mouse') fn();
  };

  header.querySelectorAll<HTMLElement>('[data-header-bar] a').forEach((link) => {
    const key = link.dataset.menu ?? null;
    link.addEventListener('pointerenter', mouseOnly(() => plan(key, key ? (open ? 60 : 110) : 60)));
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) plan(key, 0);
    });
    if (!key) return;
    // タッチの大きな画面では、1回目のタップで開き、2回目で一覧ページへ
    link.addEventListener('click', (e) => {
      if (pointer !== 'touch' || open === key) return;
      e.preventDefault();
      plan(key, 0);
    });
    link.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown') return;
      e.preventDefault();
      plan(key, 0);
      blocks.find((b) => !b.hidden)?.querySelector<HTMLElement>('a')?.focus();
    });
  });
  mega.addEventListener('pointerenter', mouseOnly(() => window.clearTimeout(timer)));
  header.addEventListener('pointerleave', mouseOnly(() => plan(null, 220)));
  header.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !header.contains(e.relatedTarget as Node)) plan(null, 0);
  });
  byId('megaDim')?.addEventListener('click', () => plan(null, 0));
  window.addEventListener('scroll', () => open && plan(null, 0), { passive: true });
  window.addEventListener('resize', () => open && window.innerWidth < 1024 && plan(null, 0), { passive: true });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !open) return;
    const trigger = triggers.find((t) => t.dataset.menu === open);
    const inside = mega.contains(document.activeElement);
    if (inside) trigger?.focus({ preventScroll: true });
    plan(null, 0);
  });

  // 選んでいるプロダクトに合わせて、右の絵を組み変える
  const card = byId<HTMLAnchorElement>('megaCard');
  const cardName = byId('megaCardName');
  mega.querySelectorAll<HTMLAnchorElement>('[data-scene]').forEach((link) => {
    const scene = SCENES[Number(link.dataset.scene)];
    const pick = () => {
      if (!card || !cardName || !art) return;
      card.href = link.href;
      card.style.background = scene.bg;
      card.style.color = scene.fg;
      cardName.textContent = link.dataset.name ?? '';
      applyShapes(art, scene.shapes);
    };
    link.addEventListener('pointerenter', pick);
    link.addEventListener('focus', pick);
  });

  // 選んでいる記事の画像を出す
  const photos = mega.querySelectorAll<HTMLElement>('[data-news-image]');
  mega.querySelectorAll<HTMLElement>('[data-news]').forEach((link) => {
    const pick = () => photos.forEach((p, i) => p.classList.toggle('is-on', i === Number(link.dataset.news)));
    link.addEventListener('pointerenter', pick);
    link.addEventListener('focus', pick);
  });
}

// ---- スマホ・タブレット：引き出しメニュー ----
const drawer = byId('siteDrawer');
const opener = byId<HTMLButtonElement>('drawerOpen');
const closer = byId<HTMLButtonElement>('drawerClose');
const dim = byId('drawerDim');
if (drawer && opener && closer && dim) {
  const behind = [header, byId('main'), document.querySelector('body > footer'), byId('backToTopBtn')];
  let open = false;
  const set = (next: boolean, focus = true) => {
    if (next === open) return;
    open = next;
    drawer.classList.toggle('is-open', next);
    dim.classList.toggle('is-open', next);
    opener.setAttribute('aria-expanded', String(next));
    root.toggleAttribute('data-menu-open', next);
    document.body.style.overflow = next ? 'hidden' : '';
    behind.forEach((el) => el?.toggleAttribute('inert', next));
    if (focus) (next ? closer : opener).focus({ preventScroll: true });
  };
  opener.addEventListener('click', () => set(true));
  closer.addEventListener('click', () => set(false));
  dim.addEventListener('click', () => set(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) set(false);
  });
  window.addEventListener('resize', () => window.innerWidth >= 1024 && set(false, false), { passive: true });
  // 戻る操作でページが復元されたときに、開いたまま残さない
  window.addEventListener('pageshow', (e) => e.persisted && set(false, false));

  const tools = byId<HTMLButtonElement>('drawerTools');
  const list = byId('drawerToolsList');
  tools?.addEventListener('click', () => {
    if (!list) return;
    list.hidden = !list.hidden;
    tools.setAttribute('aria-expanded', String(!list.hidden));
  });

  // 左へスワイプして閉じる
  let x = 0;
  let y = 0;
  drawer.addEventListener('touchstart', (e) => ({ clientX: x, clientY: y } = e.touches[0]), { passive: true });
  drawer.addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0].clientX - x;
      const dy = e.changedTouches[0].clientY - y;
      if (dx < -56 && Math.abs(dx) > Math.abs(dy) * 1.5) set(false);
    },
    { passive: true },
  );
}
