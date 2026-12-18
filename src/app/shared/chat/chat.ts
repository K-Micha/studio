import { computed, Injectable, signal } from '@angular/core';

export type ChatState = 'hidden' | 'open' | 'minimized';
export type ChatMode = 'selection' | 'appointment' | 'support';

export type AppointmentContext = {
  serviceId: string;
  serviceTitle: string;
};

/**
*Manages the global chat state and consultation context.
*/
@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private readonly state = signal<ChatState>('hidden');
  private readonly activeMode = signal<ChatMode>('selection');
  private readonly activeContext = signal<AppointmentContext | null>(null);

  readonly isOpen = computed(() => this.state() === 'open');
  readonly isMinimized = computed(() => this.state() === 'minimized');
  readonly mode = this.activeMode.asReadonly();
  readonly appointmentContext = this.activeContext.asReadonly();

/**
*Opens the normal chat, preserving minimized conversations.
*/
  open(): void {
    if (this.state() !== 'minimized') this.selectMode('selection');
    this.state.set('open');
  }

/**
*Opens the appointment consultation directly.
*@param {AppointmentContext} context Optional selected service.
*/
  openAppointment(context: AppointmentContext | null = null): void {
    this.activeContext.set(context);
    this.activeMode.set('appointment');
    this.state.set('open');
  }

/**
*Changes the active consultation mode.
*@param {ChatMode} mode Selected mode.
*/
  selectMode(mode: ChatMode): void {
    if (mode !== 'appointment') this.activeContext.set(null);
    this.activeMode.set(mode);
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