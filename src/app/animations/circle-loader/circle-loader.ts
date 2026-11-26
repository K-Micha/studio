
import { Component, input } from '@angular/core';
import { CircleArrow } from '../../shared/icons/circle-arrow/circle-arrow';

/**
*Displays a metallic arrow or an animated gold loader.
*/
@Component({
  selector: 'app-circle-loader',
  imports: [CircleArrow],
  templateUrl: './circle-loader.html',
  styleUrl: './circle-loader.scss',
  host: {
    '[class.is-loading]': 'loading()'
  }
})
export class CircleLoader {
  readonly loading = input(false);
  readonly dots = Array.from({ length: 20 }, (_, index) => index);
}
