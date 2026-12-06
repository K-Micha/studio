import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { WebsiteModeService } from './core/website-mode.service';
import { WebsiteContentService } from './core/website-content.service';
import { SHARED_IMPORTS, FREELANCER_IMPORTS } from './imports';
import { Reviews } from './components/reviews/reviews';
import { BurgerOverlay } from './components/burger-overlay/burger-overlay';
import { ChatBubble } from './shared/chat/chat-bubble/chat-bubble';
import { ChatOverlay } from './shared/chat/chat-overlay/chat-overlay';

/**
*Root component of the StudioFlow website.
*/
@Component({
  selector: 'app-root',
  imports: [
    ...SHARED_IMPORTS,
    ...FREELANCER_IMPORTS,
    Reviews,
    BurgerOverlay,
    ChatBubble,
    ChatOverlay
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  readonly mode = inject(WebsiteModeService);
  readonly content = inject(WebsiteContentService);

  private readonly router = inject(Router);

  readonly isHome = signal(this.router.url === '/');

/**
*Tracks completed navigation to toggle home page content.
*/
  constructor() {
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntilDestroyed()
    ).subscribe(event => this.isHome.set(event.urlAfterRedirects === '/'));
  }
}