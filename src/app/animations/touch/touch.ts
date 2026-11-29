import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, inject, Input, OnChanges, OnDestroy, PLATFORM_ID, ViewChild } from '@angular/core';
import { CONFIG, DURATION, LABELS, PATH_KEYS, TIMING } from './touch.constants';
import type { PathKey } from './touch.constants';

type Curve = (time: number) => number;
type Frame = { time: number; value: number };
type MotionKey = 'head' | 'tail' | 'dy' | 'shaft' | 'front' | 'erase';

/**Creates monotone interpolation tangents.*/
function tangents(slopes: number[]): number[] {
  const values = [slopes[0], ...slopes.slice(1).map((value, i) =>
    slopes[i] * value <= 0 ? 0 : (slopes[i] + value) / 2
  ), slopes[slopes.length - 1]];
  for (let i = 0; i < slopes.length; i++) {
    if (!slopes[i]) { values[i] = 0; values[i + 1] = 0; continue; }
    const a = values[i] / slopes[i], b = values[i + 1] / slopes[i];
    const sum = a * a + b * b;
    if (sum <= 9) continue;
    const factor = 3 / Math.sqrt(sum);
    values[i] = factor * a * slopes[i];
    values[i + 1] = factor * b * slopes[i];
  }
  return values;
}

/**Evaluates a cubic interpolation segment.*/
function interpolate(t: number, x: number[], y: number[], m: number[]): number {
  if (t <= x[0]) return y[0];
  if (t >= x[x.length - 1]) return y[y.length - 1];
  let i = 0;
  while (t > x[i + 1]) i++;
  const h = x[i + 1] - x[i], s = (t - x[i]) / h;
  const s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * y[i]
    + (s3 - 2 * s2 + s) * h * m[i]
    + (-2 * s3 + 3 * s2) * y[i + 1]
    + (s3 - s2) * h * m[i + 1];
}

/**Creates a smooth curve from JSON keyframes.*/
function curve(frames: readonly Frame[]): Curve {
  const x = frames.map(frame => frame.time);
  const y = frames.map(frame => frame.value);
  const slopes = x.slice(0, -1).map((value, i) =>
    (y[i + 1] - y[i]) / (x[i + 1] - value)
  );
  const values = tangents(slopes);
  return time => interpolate(time, x, y, values);
}

/**Calculates a smooth animation phase.*/
function phase(time: number, start: number, end: number): number {
  const value = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return value * value * (3 - 2 * value);
}

/**Animated multilingual scroll indicator.*/
@Component({
  selector: 'app-touch',
  standalone: true,
  templateUrl: './touch.html',
  styleUrl: './touch.scss'
})
export class Touch implements AfterViewInit, OnChanges, OnDestroy {
  @Input() locale = 'en';
  @Input() label = '';

  @ViewChild('animationSvg')
  private svgRef!: ElementRef<SVGSVGElement>;

  @ViewChild('writing')
  private writingRef!: ElementRef<HTMLElement>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private paths!: Record<PathKey, SVGPathElement>;
  private lengths!: Record<PathKey, number>;
  private movement!: Record<MotionKey, Curve>;
  private arrow!: SVGGElement;
  private frameId = 0;
  private time = 0;
  private lastFrame = 0;
  private running = false;
  private reducedMotion = false;

  get accessibleLabel(): string {
    return this.label.trim() || LABELS[this.locale] || LABELS['en'];
  }

  get isRtl(): boolean {
    return this.locale.startsWith('ar')
      || /[\u0600-\u06FF]/.test(this.accessibleLabel);
  }

/**Initializes the SVG animation after rendering.*/
  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.initSvg();
    this.initMovement();
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.restart();
    window.addEventListener('scroll', this.syncPlayback, { passive: true });
    window.addEventListener('resize', this.syncPlayback);
    this.syncPlayback();
  }

/**Restarts the animation when the language changes.*/
  ngOnChanges(): void {
    if (this.paths) this.restart();
  }

/**Releases browser listeners and stops playback.*/
  ngOnDestroy(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    window.removeEventListener('scroll', this.syncPlayback);
    window.removeEventListener('resize', this.syncPlayback);
    this.stop();
  }

/**Checks whether the first half of the Hero is active.*/
  private readonly syncPlayback = (): void => {
    const active = window.scrollY < window.innerHeight * 0.5;
    this.host.nativeElement.style.visibility = active ? 'visible' : 'hidden';

    if (!active) {
      this.stop();
      return;
    }

    if (!this.reducedMotion) this.start();
  };

/**Starts the repeating animation in the Hero.*/
  private start(): void {
    if (this.running) return;
    this.running = true;
    this.restart();
    this.frameId = requestAnimationFrame(this.tick);
  }

/**Stops all scheduled animation frames.*/
  private stop(): void {
    this.running = false;
    if (this.frameId) cancelAnimationFrame(this.frameId);
    this.frameId = 0;
    this.lastFrame = 0;
  }

/**Caches the original SVG paths and their lengths.*/
  private initSvg(): void {
    const svg = this.svgRef.nativeElement;
    const find = <T extends SVGElement>(name: string): T =>
      svg.querySelector<T>(`[data-part="${name}"]`)!;
    this.paths = {} as Record<PathKey, SVGPathElement>;
    this.lengths = {} as Record<PathKey, number>;
    PATH_KEYS.forEach(key => {
      this.paths[key] = find<SVGPathElement>(key);
      this.lengths[key] = this.paths[key].getTotalLength();
    });
    this.arrow = find<SVGGElement>('arrow');
  }

/**Measures a vertical position on the original S-curve.*/
  private lengthAtY(svgY: number): number {
    let start = 0, end = this.lengths.snakeS;
    for (let i = 0; i < 40; i++) {
      const middle = (start + end) / 2;
      if (this.paths.snakeS.getPointAtLength(middle).y < svgY) start = middle;
      else end = middle;
    }
    return start;
  }

/**Converts SVG Y-coordinates into path lengths.*/
  private onSCurve(frames: readonly { time: number; svgY: number }[]): Frame[] {
    const cap = this.lengths.snakeCap;
    return frames.map(frame => ({
      time: frame.time,
      value: cap + this.lengthAtY(frame.svgY)
    }));
  }

/**Builds the original head movement from JSON.*/
  private createHead(): Curve {
    const end = this.lengths.snakeCap + this.lengths.snakeS;
    return curve([
      ...CONFIG.head,
      ...this.onSCurve(CONFIG.headOnS),
      { time: TIMING.arrowStart, value: end }
    ]);
  }

/**Builds the original trailing line from JSON.*/
  private createTail(head: Curve): Curve {
    const initial = curve(CONFIG.tailLength);
    const later = curve(this.lateTailFrames(head));
    return time => time <= TIMING.tailTransition
      ? Math.max(0, head(time) - initial(time))
      : later(time);
  }

/**Builds the trailing line's later SVG positions.*/
  private lateTailFrames(head: Curve): Frame[] {
    const end = this.lengths.snakeCap + this.lengths.snakeS;
    return [
      { time: TIMING.tailTransition, value: head(TIMING.tailTransition) - 1050 },
      ...CONFIG.tailAfter,
      ...this.onSCurve(CONFIG.tailOnS),
      { time: TIMING.curveEnd, value: end }
    ];
  }

/**Initializes all movement curves from the JSON data.*/
  private initMovement(): void {
    const head = this.createHead();
    this.movement = {
      head,
      tail: this.createTail(head),
      dy: curve(CONFIG.arrowOffsetY),
      shaft: curve(CONFIG.arrowShaft),
      front: this.createEraseFront(),
      erase: curve(CONFIG.eraseLength)
    };
  }

/**Completes the erasing curve using the SVG path length.*/
  private createEraseFront(): Curve {
    return curve([
      ...CONFIG.eraseFront,
      { time: TIMING.eraseEnd, value: this.lengths.trailOut }
    ]);
  }

/**Draws the specified part of an SVG path.*/
  private segment(key: PathKey, start: number, end: number): void {
    const path = this.paths[key], width = end - start;
    if (width <= .01 || end <= 0) { path.style.display = 'none'; return; }
    path.style.display = '';
    path.setAttribute('stroke-dasharray', `${width} ${this.lengths[key] * 3}`);
    path.setAttribute('stroke-dashoffset', String(-start));
  }

/**Draws the mouse and its original flowing line.*/
  private drawMouse(time: number): void {
    const head = this.movement.head(time), tail = this.movement.tail(time);
    const cap = this.lengths.snakeCap;
    this.segment('trailIn', 0,
      time < TIMING.eraseStart ? Math.min(head, this.lengths.trailIn + 1) : 0);
    this.segment('snakeCap', tail,
      time < TIMING.curveEnd ? Math.min(head, cap) : 0);
    this.segment('snakeS', Math.max(0, tail - cap),
      time < TIMING.curveEnd ? Math.min(head - cap, this.lengths.snakeS) : 0);
  }

/**Animates the original arrow and its breakthrough.*/
  private drawArrow(time: number): void {
    const visible = time >= TIMING.arrowStart && time < TIMING.arrowEnd;
    this.arrow.style.display = visible ? '' : 'none';
    if (!visible) return;
    if (time >= TIMING.arrowBreakout) this.arrow.removeAttribute('clip-path');
    else this.arrow.setAttribute('clip-path', 'url(#touch-inner)');
    this.arrow.setAttribute('transform', `translate(0 ${this.movement.dy(time).toFixed(2)})`);
    this.arrow.style.opacity = String(1 - phase(time, TIMING.arrowFadeStart, TIMING.arrowFadeEnd));
    this.segment('shaft', 0, this.movement.shaft(time));
    this.segment('head', 0, phase(time, TIMING.arrowHeadStart, TIMING.arrowHeadEnd) * this.lengths.head);
  }

/**Erases the capsule after the text animation.*/
  private drawErase(time: number): void {
    const active = time >= TIMING.eraseStart && time < TIMING.eraseEnd;
    const front = active ? this.movement.front(time) : 0;
    this.segment('trailOut', front,
      active ? this.lengths.trailOut + 1 : 0);
    this.segment('snakeOut',
      Math.max(0, front - this.movement.erase(time)), active ? front : 0);
  }

/**Writes and fades out the translated label.*/
  private drawText(time: number): void {
    const element = this.writingRef.nativeElement;
    const progress = phase(time, TIMING.textStart, TIMING.textEnd);
    element.style.setProperty('--touch-reveal', `${progress * 100}%`);
    element.style.opacity = String(1 - phase(time, TIMING.textFadeStart, TIMING.textFadeEnd));
  }

/**Renders the synchronized mouse and text animation.*/
  private render(time: number): void {
    this.drawMouse(time);
    this.drawArrow(time);
    this.drawErase(time);
    this.drawText(time);
  }

/**Advances playback using the browser frame clock.*/
  private readonly tick = (timestamp: number): void => {
    if (!this.running) return;
    if (this.lastFrame) this.time += (timestamp - this.lastFrame) / 1000;
    this.lastFrame = timestamp;
    if (this.time >= DURATION) this.time %= DURATION;
    this.render(this.time);
    this.frameId = requestAnimationFrame(this.tick);
  };

/**Restarts the sequence without rebuilding the SVG.*/
  private restart(): void {
    this.time = this.reducedMotion ? 8.5 : 0;
    this.lastFrame = 0;
    this.render(this.time);
  }
}
