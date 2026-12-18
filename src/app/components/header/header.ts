import { DOCUMENT } from '@angular/common';
import { Component, inject, signal, HostListener, effect } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { WebsiteModeService } from '../../core/website-mode.service';
import { WebsiteContentService } from '../../core/website-content.service';
import { ServiceNavigationService } from '../../core/service-navigation.service';
import { BurgerStateService } from '../../core/burger-state';
import { LocationSwitcher } from '../../shared/location-switcher/location-switcher';
import { BurgerAnimation } from './ts/burger';
import { HoverAnimation } from './ts/hover-anim';

@Component({
  selector: 'app-header',
  imports: [LocationSwitcher],
  templateUrl: './header.html',
  styleUrl: './scss/header.scss',
})
export class Header {
  readonly mode = inject(WebsiteModeService);
  readonly burger = new BurgerAnimation();
  readonly hover = new HoverAnimation();
  readonly brand = inject(WebsiteContentService);
  readonly serviceNavigation = inject(ServiceNavigationService);

  private readonly burgerState = inject(BurgerStateService);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  readonly language = signal('DE');
  readonly languages = signal(['DE', 'EN']);
  readonly isLanguageOpen = signal(false);

  readonly isSubPage = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects.split('?')[0] !== '/')
    ),
    { initialValue: (this.document.location?.pathname ?? '/') !== '/' }
  );

/**
*Synchronizes the burger animation with the overlay state.
*/
  constructor() {
    effect(() => {
      if (this.burger.isOpen()) {
        this.burgerState.open();
      } else {
        this.burgerState.close();
      }
    });
  }

/**
*Navigates from a freelancer subpage to the portfolio.
*/
  navigatePortfolio(): void {
    this.serviceNavigation.closeGallery();
    void this.router.navigateByUrl('/');
  }

/**
*Processes navigation within an enabled service section.
*@param {string} target Section target.
*/
  navigateService(target: string): void {
    if (target === 'gallery') {
      this.serviceNavigation.openGallery();
      return;
    }
    this.scrollToSection(target);
  }

/**
*Scrolls smoothly to a section by its ID.
*@param {string} target Target section ID.
*/
  scrollToSection(target: string): void {
    this.document.getElementById(target)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }

/**
*Selects an available website language.
*@param {string} code Language code.
*/
  selectLanguage(code: string): void {
    if (!this.languages().includes(code)) return;
    this.language.set(code);
    this.isLanguageOpen.set(false);
  }

/**
*Closes the language switcher when clicking outside its area.
*/
  @HostListener('document:pointerdown', ['$event'])
  onOutsideClick(event: PointerEvent): void {
    const target = event.target;
    if (!(target instanceof Element)) return;

    if (!target.closest('.lang.switcher')) {
      this.isLanguageOpen.set(false);
    }
  }
}