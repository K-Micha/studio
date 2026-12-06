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
    this.openState.set(true);
  }

/**
*Closes the burger overlay.
*/
  close(): void {
    this.openState.set(false);
  }

/**
*Toggles the burger overlay.
*/
  toggle(): void {
    this.openState.update(value => !value);
  }
}