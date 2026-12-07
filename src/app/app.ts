import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { WebsiteModeService } from './core/website-mode.service';
import { WebsiteContentService } from './core/website-content.service';
import { SHARED_IMPORTS } from './imports';
import { Hero } from './components/hero/hero';
import { Touch } from './animations/touch/touch';
import { Services } from './components/services/services';
import { AboutMe } from './components/about-me/about-me';
import { Reviews } from './components/reviews/reviews';
import { Footer } from './components/footer/footer';

/**
*Root component of the StudioFlow website.
*/
@Component({
  selector: 'app-root',
  imports: [
    ...SHARED_IMPORTS,
    Hero,
    Touch,
    Services,
    AboutMe,
    Reviews,
    Footer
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