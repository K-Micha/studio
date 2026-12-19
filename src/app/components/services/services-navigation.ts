import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

const NAVIGATION_DELAY = 2000;

/**
*Handles service navigation, viewport alignment and scroll locking.
*/
@Injectable()
export class ServicesNavigation {
  private readonly router = inject(Router);
  private previousHtmlOverflow = '';
  private previousBodyOverflow = '';

  readonly loadingServiceId = signal<string | null>(null);

/**
*Starts navigation for an ordinary service link click.
*@param event - Service link click event.
*@param id - Selected service identifier.
*/
  navigate(event: MouseEvent, id: string): void {
    if (this.loadingServiceId() !== null) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (this.isModifiedClick(event)) return;
    event.preventDefault();
    event.stopPropagation();
    this.loadingServiceId.set(id);
    this.alignSelectedCard(event);
    this.lockScroll();
    void this.openService(id);
  }

/**
*Checks whether the click should use native browser navigation.
*@param event - Service link click event.
*@returns Whether the click is modified.
*/
  private isModifiedClick(event: MouseEvent): boolean {
    return event.button !== 0 || event.altKey || event.ctrlKey ||
      event.metaKey || event.shiftKey;
  }

/**
*Smoothly centers the selected service card within the viewport.
*@param event - Click event originating from the service link.
*/
  private alignSelectedCard(event: MouseEvent): void {
    if (!(event.currentTarget instanceof Element)) return;
    event.currentTarget.closest('article')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
      inline: 'center'
    });
  }

/**
*Disables document scrolling during navigation.
*/
  private lockScroll(): void {
    this.previousHtmlOverflow = document.documentElement.style.overflow;
    this.previousBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }

/**
*Restores the original document scrolling behavior.
*/
  private unlockScroll(): void {
    document.documentElement.style.overflow = this.previousHtmlOverflow;
    document.body.style.overflow = this.previousBodyOverflow;
  }

/**
*Waits for the loader before navigating to the selected service.
*@param id - Selected service identifier.
*/
  private async openService(id: string): Promise<void> {
    let success = false;
    try {
      await this.waitForLoader();
      success = await this.router.navigateByUrl('/' + encodeURIComponent(id));
      if (!success) console.warn('Service navigation cancelled:', id);
    } catch (error: unknown) {
      console.error('Service navigation failed:', error);
    } finally {
      this.finishNavigation(success);
    }
  }

/**
*Keeps the loading animation visible before route navigation.
*@returns Promise resolving after the loading delay.
*/
  private waitForLoader(): Promise<void> {
    return new Promise(resolve => {
      window.setTimeout(resolve, NAVIGATION_DELAY);
    });
  }

/**
*Restores scrolling and resets the navigation state.
*@param success - Whether routing completed successfully.
*/
  private finishNavigation(success: boolean): void {
    this.unlockScroll();
    this.loadingServiceId.set(null);
    if (success) window.scrollTo({ top: 0, behavior: 'instant' });
  }
}