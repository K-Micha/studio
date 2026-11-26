import { afterNextRender, afterRenderEffect, Component, computed, DestroyRef, ElementRef, HostListener, inject, signal, viewChild } from '@angular/core';
import { WebsiteContentService } from '../../core/website-content.service';
import { WebsiteModeService } from '../../core/website-mode.service';
import { PointerGesture } from '../../shared/pointer/pointer';
import { CircleLoader } from '../../animations/circle-loader/circle-loader';
import { ServicesNavigation } from './services-navigation';

const PREVIEW_SELECTOR = '.carousel__wrapper.is-active .carousel__preview';
const INDICATOR_SELECTOR = '.carousel-indicator__track';
const CAROUSEL_WRAPPER = '.carousel__wrapper';
const CAROUSEL_LIST = '.carousel__list';
const EDITABLE_SELECTOR = 'input, textarea, select, [contenteditable], [role="textbox"]';
const HOVER_THRESHOLD = 100;
const SWIPE_THRESHOLD = 35;
const INDICATOR_STEP = 30;
const INDICATOR_DURATION = 340;
const OBSERVER_MARGIN = '-55% 0px -35% 0px';
const CAROUSEL_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const COMPACT_BREAKPOINT = '(max-width: 999px)';

/**
*Displays the configured services for the current website.
*/
@Component({
  selector: 'app-services',
  imports: [CircleLoader],
  providers: [ServicesNavigation],
  templateUrl: './services.html',
  styleUrl: './services.scss',
})
export class Services {
  private readonly websiteContent = inject(WebsiteContentService);
  private readonly mode = inject(WebsiteModeService);
  private readonly navigation = inject(ServicesNavigation);
  private readonly destroyRef = inject(DestroyRef);
  private readonly section = viewChild<ElementRef<HTMLElement>>('servicesSection');
  private readonly pointer = new PointerGesture();
  private readonly pointerInside = signal(false);

  private observer: IntersectionObserver | null = null;
  private observedPreview: Element | null = null;
  private mediaQuery: MediaQueryList | null = null;
  private suppressTouchClick = false;

  readonly content = this.websiteContent.services;
  readonly activeIndex = signal(1);
  readonly scrollHighlight = signal(false);
  readonly indicatorHover = signal(0);
  readonly compactCarousel = signal(false);
  readonly loadingServiceId = this.navigation.loadingServiceId;

  readonly visibleItems = computed(() =>
    this.content().items.slice(0, this.mode.serviceCount())
  );

  readonly itemCount = computed(() => this.visibleItems().length);

  readonly showCarousel = computed(() =>
    this.itemCount() >= 5 || (this.compactCarousel() && this.itemCount() >= 3)
  );

/**
*Receives changes to the responsive carousel breakpoint.
*@param event - Media query change event.
*/
  private readonly onBreakpointChange = (event: MediaQueryListEvent): void => {
    this.compactCarousel.set(event.matches);
  };

/**
*Initializes carousel observation and responsive breakpoint tracking.
*/
  constructor() {
    afterRenderEffect(() => {
      this.activeIndex();
      this.showCarousel();
      this.observePreview(
        this.section()?.nativeElement.querySelector(PREVIEW_SELECTOR) ?? null
      );
    });
    afterNextRender(() => this.listenBreakpoint());
    this.destroyRef.onDestroy(() => this.cleanup());
  }

/**
*Starts observing the compact carousel breakpoint.
*/
  private listenBreakpoint(): void {
    this.mediaQuery = window.matchMedia(COMPACT_BREAKPOINT);
    this.compactCarousel.set(this.mediaQuery.matches);
    this.mediaQuery.addEventListener('change', this.onBreakpointChange);
  }

/**
*Releases listeners and observers when the component is destroyed.
*/
  private cleanup(): void {
    this.observer?.disconnect();
    this.mediaQuery?.removeEventListener('change', this.onBreakpointChange);
  }

/**
*Observes the active preview within the viewport trigger zone.
*@param preview - Active preview element.
*/
  private observePreview(preview: Element | null): void {
    if (this.observedPreview === preview) return;
    this.observer?.disconnect();
    this.observedPreview = preview;
    this.scrollHighlight.set(false);
    if (!preview || typeof IntersectionObserver === 'undefined') return;
    this.observer ??= new IntersectionObserver(
      entries => this.scrollHighlight.set(entries[0]?.isIntersecting ?? false),
      { rootMargin: OBSERVER_MARGIN, threshold: 0 }
    );
    this.observer.observe(preview);
  }

/**
*Returns the relative position of a carousel item.
*@param index - Index of the service item.
*@returns Relative position or 3 for a hidden item.
*/
  carouselPosition(index: number): number {
    return this.normalizePosition(
      (index - this.activeIndex() + this.itemCount()) % this.itemCount()
    );
  }

/**
*Normalizes the circular carousel position.
*@param offset - Circular item offset.
*@returns Relative carousel position.
*/
  private normalizePosition(offset: number): number {
    if (this.compactCarousel()) {
      if (offset === 0) return 0;
      if (offset === 1) return 1;
      return offset === this.itemCount() - 1 ? -1 : 3;
    }
    if (offset <= 2) return offset;
    if (offset >= this.itemCount() - 2) return offset - this.itemCount();
    return 3;
  }

/**
*Activates the selected carousel item.
*@param index - Index of the selected item.
*/
  selectCarouselItem(index: number): void {
    if (this.loadingServiceId() !== null || index === this.activeIndex()) return;
    this.animateIndicator(this.carouselPosition(index) > 0 ? 1 : -1);
    this.activeIndex.set(index);
  }

/**
*Returns the indicator track element.
*/
  private get indicatorTrack(): HTMLElement | null {
    return this.section()?.nativeElement.querySelector<HTMLElement>(
      INDICATOR_SELECTOR
    ) ?? null;
  }

/**
*Animates the indicator circles in the navigation direction.
*@param direction - Direction of the carousel movement.
*/
  private animateIndicator(direction: number): void {
    this.indicatorTrack?.getAnimations().forEach(animation => animation.cancel());
    this.indicatorTrack?.animate(
      [{ transform: 'translateX(0)' },
        { transform: `translateX(${-direction * INDICATOR_STEP}px)` }],
      { duration: INDICATOR_DURATION, easing: CAROUSEL_EASING }
    );
  }

/**
*Updates the indicator according to the mouse position.
*@param event - Pointer event.
*/
  private updateIndicatorHover(event: PointerEvent): void {
    if (!(event.target instanceof Element)) return;
    if (!event.target.closest(CAROUSEL_WRAPPER)) {
      this.indicatorHover.set(0);
      return;
    }
    this.indicatorHover.set(
      this.hoverDirection(event.clientX, event.target.closest(CAROUSEL_LIST))
    );
  }

/**
*Calculates the hover direction relative to the carousel.
*@param clientX - Horizontal pointer position.
*@param element - Carousel list element.
*@returns Left, center or right position.
*/
  private hoverDirection(clientX: number, element: Element | null): number {
    if (!element) return 0;
    return this.resolveHoverOffset(
      clientX - (element.getBoundingClientRect().left +
        element.getBoundingClientRect().width / 2)
    );
  }

/**
*Converts the pointer offset into an indicator direction.
*@param offset - Horizontal offset from the carousel center.
*@returns Direction of the active indicator.
*/
  private resolveHoverOffset(offset: number): number {
    if (offset < -HOVER_THRESHOLD) return -1;
    if (offset > HOVER_THRESHOLD) return 1;
    return 0;
  }

/**
*Delegates service navigation while suppressing touch-generated clicks.
*@param event - Service link click event.
*@param id - Selected service identifier.
*/
  onServiceNavigate(event: MouseEvent, id: string): void {
    if (this.suppressTouchClick && event.detail !== 0) {
      event.preventDefault();
      event.stopPropagation();
      this.suppressTouchClick = false;
      return;
    }
    this.navigation.navigate(event, id);
  }

/**
*Handles carousel clicks while respecting navigation and touch gestures.
*@param event - Click event.
*@param index - Selected service index.
*/
  onCarouselClick(event: MouseEvent, index: number): void {
    if (this.loadingServiceId() !== null) {
      event.preventDefault();
      return;
    }
    if (this.suppressTouchClick && event.detail !== 0) {
      event.preventDefault();
      event.stopPropagation();
      this.suppressTouchClick = false;
      return;
    }
    this.selectCarouselItem(index);
  }

/**
*Starts tracking a touch gesture and resets stale click suppression.
*@param event - Pointer event.
*/
  onCarouselPointerDown(event: PointerEvent): void {
    if (this.loadingServiceId() !== null) return;
    this.suppressTouchClick = false;
    if (event.pointerType !== 'touch') return;
    this.pointer.press(event);
  }

/**
*Updates touch gestures or mouse hover indicators.
*@param event - Pointer event.
*/
  onCarouselPointerMove(event: PointerEvent): void {
    if (this.loadingServiceId() !== null) return;
    if (event.pointerType === 'mouse') {
      this.updateIndicatorHover(event);
      return;
    }
    if (event.pointerType === 'touch') this.pointer.move(event);
  }

/**
*Completes a touch gesture and navigates on horizontal swipes.
*@param event - Pointer event.
*/
  onCarouselPointerUp(event: PointerEvent): void {
    if (this.loadingServiceId() !== null || event.pointerType !== 'touch') return;
    this.finishSwipe(this.pointer.release(event));
  }

/**
*Processes the completed pointer gesture.
*@param result - Result returned by PointerGesture.
*/
  private finishSwipe(result: ReturnType<PointerGesture['release']>): void {
    if (!result) return;
    this.suppressTouchClick = result.action !== 'press';
    if (result.action !== 'drag') return;
    if (Math.abs(result.deltaX) < SWIPE_THRESHOLD) return;
    this.moveCarousel(result.deltaX < 0 ? 1 : -1);
  }

/**
*Cancels a touch gesture without changing the active card.
*/
  onCarouselPointerCancel(): void {
    this.pointer.cancel();
    this.suppressTouchClick = true;
  }

/**
*Tracks whether a non-touch pointer enters the services section.
*@param event - Pointer event.
*/
  onPointerEnter(event: PointerEvent): void {
    this.pointerInside.set(event.pointerType !== 'touch');
  }

/**
*Clears the pointer and indicator state when leaving the section.
*/
  onPointerLeave(): void {
    this.pointerInside.set(false);
    this.indicatorHover.set(0);
  }

/**
*Handles arrow keys while the services section is active.
*@param event - Keyboard event.
*/
  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (this.loadingServiceId() !== null) return;
    if (this.itemCount() < 3 || !this.showCarousel() || this.isTyping(event)) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!this.isKeyboardActive(event)) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    this.moveCarousel(event.key === 'ArrowRight' ? 1 : -1);
  }

/**
*Checks whether a text input is receiving keyboard events.
*@param event - Keyboard event.
*@returns Whether the target is editable.
*/
  private isTyping(event: KeyboardEvent): boolean {
    return event.target instanceof Element &&
      !!event.target.closest(EDITABLE_SELECTOR);
  }

/**
*Checks whether the services section is active for keyboard navigation.
*@param event - Keyboard event.
*@returns Whether keyboard navigation is allowed.
*/
  private isKeyboardActive(event: KeyboardEvent): boolean {
    return this.pointerInside() ||
      !!this.section()?.nativeElement.contains(event.target as Node);
  }

/**
*Moves the carousel and wraps around its items.
*@param direction - Navigation direction.
*/
  private moveCarousel(direction: number): void {
    if (this.loadingServiceId() !== null) return;
    this.selectCarouselItem(
      (this.activeIndex() + direction + this.itemCount()) % this.itemCount()
    );
  }
}
