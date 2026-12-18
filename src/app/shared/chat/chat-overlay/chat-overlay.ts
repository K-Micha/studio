import { Component, effect, inject, signal, viewChild } from '@angular/core';
import type { ElementRef } from '@angular/core';
import { ChatService } from '../chat';
import type { ChatMode } from '../chat';

/**
*Provides the AI consultation interface.
*/
@Component({
  selector: 'app-chat-overlay',
  imports: [],
  templateUrl: './chat-overlay.html',
  styleUrl: './chat-overlay.scss'
})
export class ChatOverlay {
  readonly chat = inject(ChatService);
  readonly chatMode = this.chat.mode;
  readonly inputExpanded = signal(false);

  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  private readonly msgs = viewChild<ElementRef<HTMLDivElement>>('msgs');

/**
*Synchronizes the native dialog with the global chat state.
*/
  constructor() {
    effect(() => this.syncDialog());
  }

/**
*Updates the native dialog visibility.
*/
  private syncDialog(): void {
    const dialog = this.dialog()?.nativeElement;
    if (!dialog) return;
    if (this.chat.isOpen() && !dialog.open) dialog.showModal();
    if (!this.chat.isOpen() && dialog.open) dialog.close();
  }

/**
*Handles native dialog cancellation.
*@param {Event} event Dialog cancellation event.
*/
  onCancel(event: Event): void {
    event.preventDefault();
    this.chat.close();
  }

/**
*Selects the active chat mode.
*@param {ChatMode} mode Selected consultation mode.
*/
  selectMode(mode: ChatMode): void {
    this.chat.selectMode(mode);
    this.inputExpanded.set(false);
  }

/**
*Expands the chat input.
*/
  expandInput(): void {
    this.inputExpanded.set(true);
  }

/**
*Collapses the chat input without clearing its content.
*/
  collapseInput(): void {
    this.inputExpanded.set(false);
  }

/**
*Scrolls to the latest message after the input transition.
*@param {TransitionEvent} event Completed CSS transition.
*/
  onInputTransition(event: TransitionEvent): void {
    if (event.propertyName !== 'height' || event.target !== event.currentTarget) return;
    this.scrollToBottom();
  }

/**
*Scrolls the message container to its bottom.
*/
  private scrollToBottom(): void {
    const container = this.msgs()?.nativeElement;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }
}