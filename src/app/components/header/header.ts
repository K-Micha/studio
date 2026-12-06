import { Component, inject, signal, HostListener, effect } from '@angular/core';
import { WebsiteModeService } from '../../core/website-mode.service';
import { WebsiteContentService } from '../../core/website-content.service';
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

  private readonly burgerState = inject(BurgerStateService);

  readonly language = signal('DE');
  readonly languages = signal(['DE', 'EN']);
  readonly isLanguageOpen = signal(false);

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