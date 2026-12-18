import { DOCUMENT } from '@angular/common';
import { computed, inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { FREELANCER_CONTENT } from './content/freelancer.content';

type SectionKey = 'details' | 'pricing' | 'preview' | 'faq';

export type ServiceNavLink = {
  key: SectionKey;
  label: string;
  target: string;
};

type ServiceConfig = {
  id: string;
  sections?: Partial<Record<SectionKey, boolean>>;
};

const SERVICE_LINKS: readonly ServiceNavLink[] = [
  { key: 'details', label: 'DETAILS', target: 'service-details' },
  { key: 'pricing', label: 'PAKETE', target: 'service-pricing' },
  { key: 'preview', label: 'GALERIE', target: 'gallery' },
  { key: 'faq', label: 'FAQ', target: 'service-faq' }
];

/**
*Provides navigation for enabled freelancer service sections.
*/
@Injectable({ providedIn: 'root' })
export class ServiceNavigationService {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly galleryServiceId = signal<string | null>(null);

  private readonly path = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects.split(/[?#]/)[0])
    ),
    { initialValue: this.document.location?.pathname ?? '/' }
  );

  readonly service = computed<ServiceConfig | undefined>(() => {
    const id = this.path().split('/')[1];
    return FREELANCER_CONTENT.services.items.find(item => item.id === id);
  });

  readonly links = computed(() => {
    const sections = this.service()?.sections;
    return SERVICE_LINKS.filter(link => sections?.[link.key] === true);
  });

  readonly galleryOpen = computed(() =>
    this.galleryServiceId() !== null &&
    this.galleryServiceId() === this.service()?.id
  );

/**
*Opens the gallery state for the current service.
*/
  openGallery(): void {
    this.galleryServiceId.set(this.service()?.id ?? null);
  }

/**
*Closes the gallery state.
*/
  closeGallery(): void {
    this.galleryServiceId.set(null);
  }
}