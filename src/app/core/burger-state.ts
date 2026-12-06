import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

const OVERLAY_LEAVE_DURATION = 350;

@Injectable({
  providedIn: 'root'
})
export class BurgerStateService {
  private readonly document = inject(DOCUMENT);
  private readonly openState = signal(false);

  private unlockTimer?: ReturnType<typeof setTimeout>;
  private restoreScroll?: () => void;

  readonly isOpen = this.openState.asReadonly();

/**
*Locks scrolling before opening the burger overlay.
*/
  open(): void {
    if (this.openState()) return;
    clearTimeout(this.unlockTimer);
    this.restoreScroll ??= this.lockScroll();
    this.openState.set(true);
  }

/**
*Closes the overlay and releases scrolling after the leave animation.
*/
  close(): void {
    if (!this.openState()) return;
    this.openState.set(false);
    this.unlockTimer = setTimeout(() => {
      this.restoreScroll?.();
      this.restoreScroll = undefined;
    }, OVERLAY_LEAVE_DURATION);
  }

/**
*Toggles the burger overlay.
*/
  toggle(): void {
    this.openState() ? this.close() : this.open();
  }

/**
*Locks page scrolling while preserving the original styles.
*@returns Function restoring the previous scroll styles.
*/
  private lockScroll(): () => void {
    const { documentElement: root, body, defaultView: view } = this.document;
    if (!view) return () => {};
    const rootOverflow = root.style.overflowY;
    const bodyOverflow = body.style.overflowY;
    const gutter = root.style.scrollbarGutter;
    if (view.innerWidth > root.clientWidth && !view.getComputedStyle(root).scrollbarGutter.includes('stable')) {
      root.style.scrollbarGutter = 'stable';
    }
    root.style.overflowY = 'hidden';
    body.style.overflowY = 'hidden';
    return () => {
      root.style.overflowY = rootOverflow;
      body.style.overflowY = bodyOverflow;
      root.style.scrollbarGutter = gutter;
    };
  }
}