import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, inject, signal, ViewChild } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { WebsiteModeService } from './core/website-mode.service';
import { WebsiteContentService } from './core/website-content.service';
import { ServiceNavigationService } from './core/service-navigation.service';
import { SHARED_IMPORTS } from './imports';
import { Header } from './components/header/header';
import { Hero } from './components/hero/hero';
import { Touch } from './animations/touch/touch';
import { Services } from './components/services/services';
import { AboutMe } from './components/about-me/about-me';
import { Reviews } from './components/reviews/reviews';
import { Footer } from './components/footer/footer';
import { ChatService } from './shared/chat/chat';
import type { OverlayLink } from './components/burger-overlay/burger-overlay';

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
  private readonly document = inject(DOCUMENT);
  private readonly chat = inject(ChatService);
  private readonly serviceNavigation = inject(ServiceNavigationService);
  private readonly destroyRef = inject(DestroyRef);
  private navigationTimer?: ReturnType<typeof setTimeout>;

  @ViewChild(Header) private header?: Header;

  readonly isHome = signal(this.document.location?.pathname === '/');

/**
*Tracks completed navigation to toggle home page content.
*/
  constructor() {
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntilDestroyed()
    ).subscribe(event => this.isHome.set(event.urlAfterRedirects === '/'));

    this.destroyRef.onDestroy(() => clearTimeout(this.navigationTimer));
  }

/**
*Processes the selected burger-overlay navigation target.
*@param {OverlayLink} link Selected navigation link.
*/
  onOverlaySelected(link: OverlayLink): void {
    this.closeBurger();
    if (link.target === 'home' || link.target === 'portfolio') {
      this.serviceNavigation.closeGallery();
      void this.router.navigateByUrl('/');
      return;
    }
    clearTimeout(this.navigationTimer);
    this.navigationTimer = setTimeout(() => {
      if (link.target === 'booking') this.chat.open();
      else if (link.target === 'gallery') this.serviceNavigation.openGallery();
      else this.scrollToSection(link.target);
    }, 350);
  }

/**
*Closes the burger using the existing header animation.
*/
  private closeBurger(): void {
    if (this.header?.burger.isOpen()) this.header.burger.toggle();
  }

/**
*Scrolls smoothly to the requested section.
*@param {string} target Target element ID.
*/
  private scrollToSection(target: string): void {
    this.document.getElementById(target)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }
}