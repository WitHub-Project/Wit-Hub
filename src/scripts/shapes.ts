/** 図形の絵を作る・別の場面へ組み変える（動きそのものは global.css の .shapes.is-live .shape の transition） */
import type { Shape } from '../data/scenes';

export function applyShapes(stage: HTMLElement, shapes: Shape[]) {
  Array.from(stage.children).forEach((el, i) => {
    if (shapes[i]) Object.assign((el as HTMLElement).style, shapes[i]);
  });
}

export function createShapes(stage: HTMLElement, shapes: Shape[]) {
  stage.replaceChildren(
    ...shapes.map(() => {
      const el = document.createElement('span');
      el.className = 'shape';
      return el;
    }),
  );
  applyShapes(stage, shapes);
}
