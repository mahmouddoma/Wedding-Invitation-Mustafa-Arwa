import {
  Component,
  output,
  signal,
  afterNextRender,
  inject,
  PLATFORM_ID,
  ElementRef,
  viewChild,
  OnDestroy,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { WEDDING_CONFIG } from '../../core/wedding.config';
import { AnimationService } from '../../core/services/animation.service';
import { gsap } from 'gsap';

@Component({
  selector: 'app-intro-door',
  standalone: true,
  templateUrl: './intro-door.html',
  styleUrl: './intro-door.css',
})
export class IntroDoorComponent implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly animationService = inject(AnimationService);

  readonly config = WEDDING_CONFIG;
  readonly doorOpened = output<void>();
  readonly isOpen = signal(false);
  readonly isOpening = signal(false);
  readonly musicPlaying = signal(false);

  readonly doorStageRef = viewChild<ElementRef<HTMLElement>>('doorStageEl');
  readonly courtyardBgRef = viewChild<ElementRef<HTMLElement>>('courtyardBgEl');
  readonly leftLeafRef = viewChild<ElementRef<HTMLElement>>('leftLeafEl');
  readonly rightLeafRef = viewChild<ElementRef<HTMLElement>>('rightLeafEl');
  readonly leftShadeRef = viewChild<ElementRef<HTMLElement>>('leftShadeEl');
  readonly rightShadeRef = viewChild<ElementRef<HTMLElement>>('rightShadeEl');
  readonly leftRimRef = viewChild<ElementRef<HTMLElement>>('leftRimEl');
  readonly rightRimRef = viewChild<ElementRef<HTMLElement>>('rightRimEl');
  readonly leftShadowRef = viewChild<ElementRef<HTMLElement>>('leftShadowEl');
  readonly rightShadowRef = viewChild<ElementRef<HTMLElement>>('rightShadowEl');
  readonly seamLightRef = viewChild<ElementRef<HTMLElement>>('seamLightEl');
  readonly lightMotesRef = viewChild<ElementRef<HTMLElement>>('lightMotesEl');
  readonly hallBackdropRef = viewChild<ElementRef<HTMLElement>>('hallBackdropEl');
  readonly hallGlowRef = viewChild<ElementRef<HTMLElement>>('hallGlowEl');
  readonly doorPreviewRef = viewChild<ElementRef<HTMLElement>>('doorPreviewEl');
  readonly openBtnRef = viewChild<ElementRef<HTMLElement>>('openBtnEl');
  readonly lockFloatRef = viewChild<ElementRef<HTMLElement>>('lockFloatEl');
  readonly shackleRef = viewChild<ElementRef<HTMLElement>>('shackleEl');
  readonly lockBodyRef = viewChild<ElementRef<HTMLElement>>('lockBodyEl');
  readonly lockSheenRef = viewChild<ElementRef<HTMLElement>>('lockSheenEl');

  private audioEl: HTMLAudioElement | null = null;
  private userInteractionHandler: ((e?: Event) => void) | null = null;
  private idleTween: gsap.core.Tween | null = null;
  private openTimeline: gsap.core.Timeline | null = null;

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;

      this.animationService.init();
      document.documentElement.style.overflowY = 'hidden';
      document.body.style.overflow = 'hidden';
      this.audioEl = document.getElementById('wedding-audio') as HTMLAudioElement;

      if (this.audioEl) {
        this.audioEl.muted = false;
        this.audioEl.volume = 1.0;
      }

      // Gentle floating cue on the inner visual wrapper so button hit-box stays static
      const lockFloat = this.lockFloatRef()?.nativeElement;
      if (lockFloat && !this.animationService.prefersReducedMotion) {
        this.idleTween = gsap.to(lockFloat, {
          y: -5,
          duration: 1.6,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        });
      }

      // Try autoplay on page load and setup gesture triggers
      this.setupAudioAutoplay();
    });
  }

  private setupAudioAutoplay(): void {
    if (!this.audioEl) return;

    this.playAudioDirectly();

    this.userInteractionHandler = () => {
      this.playAudioDirectly();
      this.removeInteractionListener();
    };

    const events = ['click', 'touchstart', 'touchend', 'pointerdown', 'mousedown', 'keydown'];
    events.forEach((evt) => {
      window.addEventListener(evt, this.userInteractionHandler!, { capture: true, once: true });
      document.addEventListener(evt, this.userInteractionHandler!, { capture: true, once: true });
    });
  }

  private playAudioDirectly(): void {
    if (!this.audioEl) return;

    this.audioEl.muted = false;
    this.audioEl.volume = 1.0;

    const playPromise = this.audioEl.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          this.musicPlaying.set(true);
        })
        .catch(() => {
          // Will be unlocked on first user tap/click
        });
    }
  }

  /** Called when the user clicks or touches the screen */
  onScreenClick(): void {
    if (!this.musicPlaying()) {
      this.playAudioDirectly();
    }
  }

  private removeInteractionListener(): void {
    if (this.userInteractionHandler) {
      const events = ['click', 'touchstart', 'touchend', 'pointerdown', 'mousedown', 'keydown'];
      events.forEach((evt) => {
        window.removeEventListener(evt, this.userInteractionHandler!, { capture: true } as any);
        document.removeEventListener(evt, this.userInteractionHandler!, { capture: true } as any);
      });
      this.userInteractionHandler = null;
    }
  }

  /** Choreographed 3D Unlock -> Crack of Light -> Inward Door Swing -> Camera Push-In */
  openDoor(): void {
    if (this.isOpen() || this.isOpening()) return;

    this.isOpening.set(true);
    this.playAudioDirectly();

    if (this.animationService.prefersReducedMotion) {
      document.documentElement.style.overflowY = '';
      document.body.style.overflow = '';
      this.isOpen.set(true);
      this.doorOpened.emit();
      return;
    }

    this.idleTween?.kill();
    this.idleTween = null;

    const stage = this.doorStageRef()?.nativeElement;
    const courtyardBg = this.courtyardBgRef()?.nativeElement;
    const leftLeaf = this.leftLeafRef()?.nativeElement;
    const rightLeaf = this.rightLeafRef()?.nativeElement;
    const leftShade = this.leftShadeRef()?.nativeElement;
    const rightShade = this.rightShadeRef()?.nativeElement;
    const leftRim = this.leftRimRef()?.nativeElement;
    const rightRim = this.rightRimRef()?.nativeElement;
    const leftShadow = this.leftShadowRef()?.nativeElement;
    const rightShadow = this.rightShadowRef()?.nativeElement;
    const seamLight = this.seamLightRef()?.nativeElement;
    const motes = this.lightMotesRef()?.nativeElement;
    const hallBackdrop = this.hallBackdropRef()?.nativeElement;
    const hallGlow = this.hallGlowRef()?.nativeElement;
    const doorPreview = this.doorPreviewRef()?.nativeElement;
    const openBtn = this.openBtnRef()?.nativeElement;
    const shackle = this.shackleRef()?.nativeElement;
    const lockBody = this.lockBodyRef()?.nativeElement;
    const lockSheen = this.lockSheenRef()?.nativeElement;

    if (!stage || !leftLeaf || !rightLeaf) {
      document.documentElement.style.overflowY = '';
      document.body.style.overflow = '';
      this.isOpen.set(true);
      this.doorOpened.emit();
      return;
    }

    const tl = gsap.timeline();
    this.openTimeline = tl;

    // Phase 1: Tactile lock press + gold sheen + shackle pop
    if (openBtn) {
      tl.to(openBtn, { scale: 0.94, duration: 0.1, ease: 'power2.out' }, 0);
      tl.to(openBtn, { scale: 1, duration: 0.14, ease: 'back.out(2)' }, 0.1);
    }
    if (lockSheen) {
      tl.to(lockSheen, { x: '260%', duration: 0.42, ease: 'power2.inOut' }, 0.04);
    }
    if (shackle) {
      tl.to(shackle, { y: -13, rotation: -28, duration: 0.3, ease: 'back.out(2)' }, 0.12);
    }
    if (lockBody) {
      tl.to(lockBody, { y: 4, duration: 0.14, ease: 'power1.out' }, 0.16);
    }
    if (openBtn) {
      tl.to(
        openBtn,
        { y: 34, opacity: 0, scale: 0.88, duration: 0.34, ease: 'power2.in' },
        0.34
      );
    }

    // Phase 2: Initial crack — doors part slightly + warm golden seam light spills out
    tl.to(leftLeaf, { rotationY: 7, duration: 0.38, ease: 'power2.out' }, 0.42);
    tl.to(rightLeaf, { rotationY: -7, duration: 0.38, ease: 'power2.out' }, 0.42);
    if (leftRim && rightRim) {
      tl.to([leftRim, rightRim], { opacity: 0.95, duration: 0.35, ease: 'power2.out' }, 0.44);
    }
    if (seamLight) {
      tl.to(
        seamLight,
        { opacity: 0.95, scaleX: 1, duration: 0.45, ease: 'power2.out' },
        0.44
      );
    }

    // Phase 3: Heavy 3D inward door swing + dynamic shading + sunlit hall + invitation reveal
    tl.to(leftLeaf, { rotationY: 84, duration: 1.35, ease: 'power3.inOut' }, 0.72);
    tl.to(rightLeaf, { rotationY: -84, duration: 1.35, ease: 'power3.inOut' }, 0.72);

    if (leftShade && rightShade) {
      tl.to([leftShade, rightShade], { opacity: 0.42, duration: 1.25, ease: 'power2.inOut' }, 0.78);
    }
    if (leftRim && rightRim) {
      tl.to([leftRim, rightRim], { opacity: 0.25, duration: 0.8, ease: 'power1.out' }, 1.25);
    }
    if (leftShadow && rightShadow) {
      tl.to(
        [leftShadow, rightShadow],
        { opacity: 0.8, scaleX: 0.65, duration: 1.2, ease: 'power2.inOut' },
        0.75
      );
    }
    if (seamLight) {
      tl.to(seamLight, { opacity: 0.2, scaleX: 2.1, duration: 0.9, ease: 'power2.out' }, 0.95);
    }
    if (hallBackdrop) {
      tl.to(hallBackdrop, { scale: 1, duration: 1.45, ease: 'power2.out' }, 0.72);
    }
    if (hallGlow) {
      tl.to(hallGlow, { opacity: 0.88, duration: 1.1, ease: 'power2.out' }, 0.75);
    }
    if (motes) {
      tl.to(motes, { opacity: 1, y: -18, duration: 1.4, ease: 'sine.out' }, 0.85);
    }
    if (doorPreview) {
      tl.to(
        doorPreview,
        { opacity: 1, scale: 1, duration: 0.85, ease: 'power2.out' },
        1.05
      );
    }

    // Phase 4: Smooth camera push-in through the open archway with subtle background parallax
    if (courtyardBg) {
      tl.to(
        courtyardBg,
        {
          scale: 1.09,
          duration: 0.95,
          ease: 'power2.in',
        },
        2.15
      );
    }
    tl.to(
      stage,
      {
        scale: 1.24,
        duration: 0.95,
        ease: 'power2.in',
      },
      2.15
    );
    tl.call(
      () => {
        document.documentElement.style.overflowY = '';
        document.body.style.overflow = '';
        this.isOpen.set(true);
        this.doorOpened.emit();
      },
      [],
      2.35
    );
  }

  /** Toggle background music */
  toggleMusic(): void {
    if (!this.audioEl) return;
    if (this.musicPlaying()) {
      this.audioEl.pause();
      this.musicPlaying.set(false);
    } else {
      this.playAudioDirectly();
    }
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.platformId)) {
      document.documentElement.style.overflowY = '';
      document.body.style.overflow = '';
    }
    this.removeInteractionListener();
    this.idleTween?.kill();
    this.openTimeline?.kill();
  }
}
