import { Component, ElementRef, HostListener, computed, inject, signal } from '@angular/core';
import { WebsiteModeService } from '../../core/website-mode.service';

@Component({
  selector: 'app-location-switcher',
  imports: [],
  templateUrl: './location-switcher.html',
  styleUrl: './location-switcher.scss'
})
export class LocationSwitcher {
  private readonly mode = inject(WebsiteModeService);
  private readonly element = inject(ElementRef<HTMLElement>);
  private static readonly selectedLocation = signal('Köstendorf');

  readonly location = LocationSwitcher.selectedLocation.asReadonly();
  readonly locations = computed(() => ['Köstendorf', 'Salzburg', 'Wien'].slice(0, this.mode.locationCount()));
  readonly isLocationOpen = signal(false);

/**
*Selects an available studio location.
*@param {string} name Location name.
*/
  selectLocation(name: string): void {
    if (!this.locations().includes(name)) return;
    LocationSwitcher.selectedLocation.set(name);
    this.isLocationOpen.set(false);
  }

/**
*Closes the location switcher when clicking outside its area.
*@param {PointerEvent} event Pointer event.
*/
  @HostListener('document:pointerdown', ['$event'])
  onOutsideClick(event: PointerEvent): void {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (this.element.nativeElement.contains(target)) return;
    this.isLocationOpen.set(false);
  }
}