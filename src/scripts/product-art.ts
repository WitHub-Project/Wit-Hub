/**
 * 公開プロダクトのカードの絵：小さな点から図形が膨らんで、絵が組み上がります
 * - カードが見えてきたとき・横に送って新しく見えてきたとき・マウスを乗せたとき（押せることが分かるように）
 * - 動きを減らす設定では、最初から完成した絵のままにします
 * initCarousels() より先に呼んでください（ループ用の複製にも同じ状態を引き継ぐため）
 */
type Box = Pick<CSSStyleDeclaration, 'left' | 'top' | 'width' | 'height' | 'borderRadius'>;
const PROPS = ['left', 'top', 'width', 'height', 'border-radius'];

export function initProductArt() {
  const track = document.getElementById('productShelfTrack');
  if (!track) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const originals = Array.from(track.children) as HTMLElement[];
  const count = originals.length;

  // 完成した形は、複製される前に要素へ控えておく
  originals.forEach((card) =>
    card.querySelectorAll<HTMLElement>('.shape').forEach((el) => {
      const { left, top, width, height, borderRadius } = el.style;
      el.dataset.box = JSON.stringify({ left, top, width, height, borderRadius });
    }),
  );
  const boxOf = (el: HTMLElement): Box => JSON.parse(el.dataset.box ?? '{}');

  const toDots = (art: HTMLElement) =>
    art.querySelectorAll<HTMLElement>('.shape').forEach((el) => {
      const b = boxOf(el);
      const w = 5;
      const h = (w * 700) / 640;
      const cx = parseFloat(b.left) + parseFloat(b.width) / 2;
      const cy = Math.min(95, parseFloat(b.top) + parseFloat(b.height) / 2);
      Object.assign(el.style, { left: `${cx - w / 2}%`, top: `${cy - h / 2}%`, width: `${w}%`, height: `${h}%`, borderRadius: '50%' });
    });
  const toPicture = (art: HTMLElement) => art.querySelectorAll<HTMLElement>('.shape').forEach((el) => Object.assign(el.style, boxOf(el)));
  const ease = (art: HTMLElement, ms: number, lag: number) =>
    art.querySelectorAll<HTMLElement>('.shape').forEach((el, i) => {
      el.style.transition = ms ? PROPS.map((p) => `${p} ${ms}ms cubic-bezier(.65,0,.2,1) ${(i % 9) * lag}ms`).join(',') : 'none';
    });

  const timers = new WeakMap<HTMLElement, number>();
  const busyUntil = new WeakMap<HTMLElement, number>();
  const later = (art: HTMLElement, fn: () => void, ms: number) => {
    window.clearTimeout(timers.get(art));
    timers.set(art, window.setTimeout(fn, ms));
  };
  const artOf = (card: Element) => card.querySelector<HTMLElement>('.shapes');

  const build = (art: HTMLElement, delay: number) => {
    busyUntil.set(art, performance.now() + delay + 900);
    ease(art, 0, 0);
    toDots(art);
    later(
      art,
      () => {
        ease(art, 620, 22);
        toPicture(art);
      },
      delay,
    );
  };
  const replay = (art: HTMLElement) => {
    if (held || reduce.matches || performance.now() < (busyUntil.get(art) ?? 0)) return;
    busyUntil.set(art, performance.now() + 1200);
    ease(art, 260, 6);
    toDots(art);
    later(
      art,
      () => {
        ease(art, 560, 18);
        toPicture(art);
      },
      320,
    );
  };

  // カードが見えてくるまで点のまま待つ（すでに見えているときは完成した絵のまま）
  let held = !reduce.matches && 'IntersectionObserver' in window && track.getBoundingClientRect().top > window.innerHeight * 0.72;
  if (held) {
    originals.forEach((card) => {
      const art = artOf(card);
      if (art) toDots(art);
    });
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting || e.boundingClientRect.top < 0)) return;
        io.disconnect();
        held = false;
        Array.from(track.children).forEach((card, i) => {
          const art = artOf(card);
          if (art) build(art, 120 + ((i % count) % 3) * 140);
        });
      },
      { rootMargin: '0px 0px -28% 0px' },
    );
    io.observe(track);
  }

  // 同じカードは複製も含めて同じ状態にする（ループの継ぎ目で絵が飛ばないように）
  track.addEventListener('carousel:enter', (e) => {
    if (held || reduce.matches) return;
    const { index } = (e as CustomEvent<{ index: number }>).detail;
    Array.from(track.children).forEach((card, i) => {
      const art = i % count === index ? artOf(card) : null;
      if (art) build(art, 260);
    });
  });
  track.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const card = (e.target as Element).closest('[data-art-card]');
    if (!card || card.contains(e.relatedTarget as Node | null)) return;
    const art = artOf(card);
    if (art) replay(art);
  });
}
