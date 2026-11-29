import { Component, computed, ElementRef, HostListener, inject, input, signal } from '@angular/core';
import { Icons, type IconLinks, type IconPlatform } from '../../shared/icons/icons';
import { MoreIcons } from '../../shared/icons/more-icons/more-icons';
import { FREELANCER_CONTENT } from '../../core/content/freelancer.content';
import { Contact } from '../contact/contact';

/**
*Displays the website footer with contact and social media information.
*/
@Component({
  selector: 'app-footer',
  imports: [Contact, Icons, MoreIcons],
  templateUrl: './footer.html',
  styleUrl: './footer.scss'
})
export class Footer {
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly name = input('LISA SCHÖNFELD');
  readonly subtitle = input('MAKE-UP ARTISTIN');
  readonly socialLinks = input<IconLinks>(FREELANCER_CONTENT.socials);

  private readonly availablePlatforms: readonly IconPlatform[] = [
    'instagram', 'tiktok', 'pinterest', 'linkedin',
    'youtube', 'behance', 'facebook', 'threads'
  ];

  readonly platforms = computed(() =>
    this.availablePlatforms.filter(platform =>
      Boolean(this.socialLinks()[platform]?.trim())
    )
  );

  readonly primaryPlatforms = computed(() => this.platforms().slice(0, 2));
  readonly extraPlatforms = computed(() => this.platforms().slice(2));
  readonly hiddenCount = computed(() => this.extraPlatforms().length);
  readonly expanded = signal(false);
  readonly year = new Date().getFullYear();

/**
*Toggles the additional social media channels.
*/
  toggleIcons(): void {
    this.expanded.update(value => !value);
  }

/**
*Closes the additional social media channels.
*/
  closeIcons(): void {
    this.expanded.set(false);
  }

/**
*Closes the social media drawer when clicking outside.
*/
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.expanded()) return;
    if (!(event.target instanceof Node)) return;
    const social = this.host.nativeElement.querySelector('.footer__social-area');
    if (!social?.contains(event.target)) this.closeIcons();
  }

/**
*Closes the social media drawer when pressing Escape.
*/
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeIcons();
  }
}