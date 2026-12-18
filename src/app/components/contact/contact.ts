import { Component, inject } from '@angular/core';
import { WebsiteContentService } from '../../core/website-content.service';
import { MapPin } from '../../shared/icons/map-pin/map-pin';
import { Phone } from '../../shared/icons/phone/phone';
import { MessageCircle } from '../../shared/icons/message-circle/message-circle';
import { ChatService } from '../../shared/chat/chat';

/**
*Displays the configured contact information.
*/
@Component({
  selector: 'app-contact',
  imports: [MapPin, Phone, MessageCircle],
  templateUrl: './contact.html',
  styleUrl: './contact.scss'
})
export class Contact {
  private readonly content = inject(WebsiteContentService);
  private readonly chat = inject(ChatService);

  readonly contact = this.content.contact;

/**
*Opens the main chat menu and scrolls to the top on widescreen displays.
*/
  openChat(): void {
    if (window.innerWidth < 2240 || window.scrollY === 0) {
      this.chat.open();
      return;
    }

    window.addEventListener('scrollend', () => this.chat.open(), { once: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}