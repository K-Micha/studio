import { computed, Injectable, signal } from '@angular/core';

export type ChatState = 'hidden' | 'open' | 'minimized';

/**
*Manages the global chat visibility state.
*/
@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private readonly state = signal<ChatState>('hidden');

  readonly isOpen = computed(() => this.state() === 'open');
  readonly isMinimized = computed(() => this.state() === 'minimized');

/**
*Opens the chat overlay.
*/
  open(): void {
    this.state.set('open');
  }

/**
*Minimizes the chat overlay.
*/
  minimize(): void {
    this.state.set('minimized');
  }

/**
*Hides the chat overlay and bubble.
*/
  close(): void {
    this.state.set('hidden');
  }
}