import { DOCUMENT } from '@angular/common';
import { Component, computed, DestroyRef, effect, inject, input, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { BurgerStateService } from '../../core/burger-state';
import { WebsiteModeService } from '../../core/website-mode.service';
import { ServiceNavigationService } from '../../core/service-navigation.service';
import { FREELANCER_CONTENT } from '../../core/content/freelancer.content';
import { Icons, type IconLinks, type IconPlatform } from '../../shared/icons/icons';

export type OverlayLink = {
  label: string;
  target: string;
};

@Component({
  selector: 'app-burger-overlay',
  imports: [Icons],
  templateUrl: './burger-overlay.html',
  styleUrl: './scss/burger-overlay.scss'
})
export class BurgerOverlay {
  private readonly burgerState = inject(BurgerStateService);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private selectionTimer?: ReturnType<typeof setTimeout>;

  readonly mode = inject(WebsiteModeService);
  readonly serviceNavigation = inject(ServiceNavigationService);
  readonly isOpen = this.burgerState.isOpen;
  readonly studio = input(false);
  readonly selected = output<OverlayLink>();
  readonly loadingLink = signal<OverlayLink | null>(null);
  readonly navigationLocked = computed(() => this.loadingLink() !== null);

  readonly isSubPage = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects.split('?')[0] !== '/')
    ),
    { initialValue: (this.document.location?.pathname ?? '/') !== '/' }
  );

  readonly socialLinks = input<IconLinks>(FREELANCER_CONTENT.socials);

  private readonly availablePlatforms: IconPlatform[] = [
    'instagram',
    'tiktok',
    'pinterest',
    'linkedin',
    'youtube',
    'behance',
    'facebook',
    'threads'
  ];

  readonly platforms = computed(() =>
    this.availablePlatforms.filter(platform =>
      Boolean(this.socialLinks()[platform]?.trim())
    )
  );

  readonly freelancerLinks: OverlayLink[] = [
    { label: 'ABOUT ME', target: 'about' },
    { label: 'SERVICES', target: 'services' },
    { label: 'BOOK NOW', target: 'booking' }
  ];

  readonly studioLinks: OverlayLink[] = [
    { label: 'ABOUT US', target: 'about' },
    { label: 'SERVICES', target: 'services' },
    { label: 'TEAM', target: 'team' },
    { label: 'BOOK NOW', target: 'booking' }
  ];

  readonly links = computed(() =>
    this.mode.freelancer() ? this.freelancerLinks : this.studioLinks
  );

/**
*Resets pending navigation when the overlay closes.
*/
  constructor() {
    effect(() => {
      if (this.isOpen()) return;
      clearTimeout(this.selectionTimer);
      this.loadingLink.set(null);
    });

    this.destroyRef.onDestroy(() => clearTimeout(this.selectionTimer));
  }

/**
*Selects a link and waits for its loading animation.
*@param {OverlayLink} link Selected navigation link.
*/
  selectLink(link: OverlayLink): void {
    if (this.navigationLocked()) return;
    if (link.target === 'home' || link.target === 'portfolio') {
      this.selected.emit(link);
      return;
    }
    this.loadingLink.set(link);
    this.selectionTimer = setTimeout(() => {
      if (this.isOpen()) this.selected.emit(link);
    }, 600);
  }

/**
*Closes the navigation overlay.
*/
  close(): void {
    this.burgerState.close();
  }
}