import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class BurgerStateService {
  private readonly openState = signal(false);

  readonly isOpen = this.openState.asReadonly();

/**
*Opens the burger overlay.
*/
  open(): void {
    if (this.openState()) return;
    this.openState.set(true);
  }

/**
*Closes the burger overlay.
*/
  close(): void {
    if (!this.openState()) return;
    this.openState.set(false);
  }

/**
*Toggles the burger overlay.
*/
  toggle(): void {
    this.openState() ? this.close() : this.open();
  }
}