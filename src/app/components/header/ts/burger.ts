import { inject, signal } from '@angular/core';
import { BurgerStateService } from '../../../core/burger-state';

type BurgerLine = {
  w: number;
  x: number;
  y: number;
  r: number;
};

type BurgerFrame = {
  top: BurgerLine;
  mid: BurgerLine;
  bot: BurgerLine;
};

const FRAME_DELAY = 50;

const FRAMES: BurgerFrame[] = [
  {
    top: { w: 30, x: 0, y: -10, r: 0 },
    mid: { w: 30, x: 0, y: 0, r: 0 },
    bot: { w: 30, x: 0, y: 10, r: 0 }
  },
  {
    top: { w: 15, x: 0, y: -10, r: 0 },
    mid: { w: 30, x: 0, y: 0, r: 0 },
    bot: { w: 15, x: 0, y: 10, r: 0 }
  },
  {
    top: { w: 15, x: 7.5, y: -10, r: 0 },
    mid: { w: 30, x: 0, y: 0, r: 0 },
    bot: { w: 15, x: -7.5, y: 10, r: 0 }
  },
  {
    top: { w: 15, x: 7.5, y: -7.5, r: -45 },
    mid: { w: 30, x: 0, y: 0, r: 45 },
    bot: { w: 15, x: -7.5, y: 7.5, r: -45 }
  },
  {
    top: { w: 30, x: 0, y: 0, r: -45 },
    mid: { w: 30, x: 0, y: 0, r: 45 },
    bot: { w: 0, x: 0, y: 0, r: 0 }
  }
];

/**
*Controls the five-frame burger animation.
*/
export class BurgerAnimation {
  private readonly burgerState = inject(BurgerStateService);

  readonly frame = signal<BurgerFrame>(FRAMES[0]);
  readonly isOpen = signal(false);
  readonly isAnimating = signal(false);

  private timer?: ReturnType<typeof setTimeout>;

/**
*Toggles the burger between open and closed.
*/
  toggle(): void {
    if (this.isAnimating()) return;
    const opening = !this.isOpen();
    opening ? this.burgerState.open() : this.burgerState.close();
    this.isOpen.set(opening);
    const frames = opening ? FRAMES : [...FRAMES].reverse();
    this.play(frames);
  }

/**
*Starts the frame sequence.
*@param {BurgerFrame[]} frames Ordered animation frames.
*/
  private play(frames: BurgerFrame[]): void {
    this.isAnimating.set(true);
    this.runFrame(frames, 0);
  }

/**
*Applies a frame and schedules the next one.
*@param {BurgerFrame[]} frames Animation frames.
*@param {number} index Current frame index.
*/
  private runFrame(frames: BurgerFrame[], index: number): void {
    this.frame.set(frames[index]);
    this.timer = setTimeout(() => {
      if (index + 1 < frames.length) {
        this.runFrame(frames, index + 1);
      } else {
        this.isAnimating.set(false);
      }
    }, FRAME_DELAY);
  }

/**
*Builds the CSS transform for a burger line.
*@param {BurgerLine} line Frame line properties.
*@returns {string} CSS transform value.
*/
  transform(line: BurgerLine): string {
    return `translate(-50%, -50%) translate(${line.x}px, ${line.y}px) rotate(${line.r}deg)`;
  }

/**
*Clears pending animation work.
*/
  destroy(): void {
    clearTimeout(this.timer);
  }
}