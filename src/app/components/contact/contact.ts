
import { Component, inject } from '@angular/core';
import { WebsiteContentService } from '../../core/website-content.service';

/**
*Displays the configured contact information.
*/
@Component({
  selector: 'app-contact',
  imports: [],
  templateUrl: './contact.html',
  styleUrl: './contact.scss'
})
export class Contact {
  private readonly content = inject(WebsiteContentService);

  readonly contact = this.content.contact;
}
