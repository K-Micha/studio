import { Component, inject } from '@angular/core';
import { WebsiteContentService } from '../../core/website-content.service';
import { MapPin } from '../../shared/icons/map-pin/map-pin';
import { Phone } from '../../shared/icons/phone/phone';
import { MessageCircle } from '../../shared/icons/message-circle/message-circle';
import { Info } from '../../shared/icons/info/info';
import { ChatService } from '../../shared/chat/chat';

/**
*Displays the configured contact information.
*/
@Component({
  selector: 'app-contact',
  imports: [MapPin, Phone, MessageCircle, Info],
  templateUrl: './contact.html',
  styleUrl: './contact.scss'
})
export class Contact {
  private readonly content = inject(WebsiteContentService);

  readonly contact = this.content.contact;
  readonly chat = inject(ChatService);
}