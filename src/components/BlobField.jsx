import { forwardRef, useImperativeHandle, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { BLOBS } from '../data/blobs';

gsap.registerPlugin(useGSAP);

/**
 * Renders both decorative blob layers (faded background band + solid foreground)
 * and manages all GSAP idle floats, opacity breathing, reduced-motion, and click bursts.
 */
const BlobField = forwardRef(function BlobField(_props, ref) {
  const containerRef = useRef(null);
  const burstTlRef = useRef(null);
  const canAnimateRef = useRef(true);
  const isMobileRef = useRef(false);

  const fadedBlobs = BLOBS.filter((blob) => blob.layer === 'faded');
  const solidBlobs = BLOBS.filter((blob) => blob.layer === 'solid');

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          reduceMotion: '(prefers-reduced-motion: reduce)',
          isMobile: '(max-width: 639px)',
          isDesktop: '(min-width: 640px)',
        },
        (context) => {
          const { reduceMotion, isMobile } = context.conditions;
          canAnimateRef.current = !reduceMotion;
          isMobileRef.current = isMobile;

          const solidFloatEls = gsap.utils.toArray('.blob-solid-float', containerRef.current);
          const fadedFloatEls = gsap.utils.toArray('.blob-faded-float', containerRef.current);
          const fadedImgEls = gsap.utils.toArray('.blob-faded-img', containerRef.current);

          if (reduceMotion) {
            burstTlRef.current?.kill();
            burstTlRef.current = null;

            gsap.set('.blob-solid-burst', { clearProps: 'transform' });

            fadedBlobs.forEach((blob, index) => {
              const floatEl = fadedFloatEls[index];
              const imgEl = fadedImgEls[index];
              if (floatEl) {
                gsap.set(floatEl, { rotation: blob.baseRotation });
              }
              if (imgEl) {
                const midpoint = (blob.opacityMin + blob.opacityMax) / 2;
                gsap.set(imgEl, { opacity: midpoint });
              }
            });

            solidBlobs.forEach((blob, index) => {
              const floatEl = solidFloatEls[index];
              if (floatEl) {
                gsap.set(floatEl, { rotation: blob.baseRotation });
              }
            });
            return;
          }

          const motionScale = isMobile ? 0.65 : 1;

          // Solid blobs: gentle asynchronous float + ±10deg sway
          solidBlobs.forEach((blob, index) => {
            const floatEl = solidFloatEls[index];
            if (!floatEl) return;

            gsap.fromTo(
              floatEl,
              {
                x: -blob.floatX * motionScale,
                y: -blob.floatY * motionScale,
                rotation: blob.baseRotation - blob.floatRotate,
              },
              {
                x: blob.floatX * motionScale,
                y: blob.floatY * motionScale,
                rotation: blob.baseRotation + blob.floatRotate,
                duration: blob.duration,
                delay: blob.delay,
                ease: 'sine.inOut',
                yoyo: true,
                repeat: -1,
              }
            );
          });

          // Faded blobs: ~1/3 speed float + minimal rotation + independent opacity breathing
          fadedBlobs.forEach((blob, index) => {
            const floatEl = fadedFloatEls[index];
            const imgEl = fadedImgEls[index];

            if (floatEl) {
              gsap.fromTo(
                floatEl,
                {
                  x: -blob.floatX * motionScale,
                  y: -blob.floatY * motionScale,
                  rotation: blob.baseRotation - blob.floatRotate,
                },
                {
                  x: blob.floatX * motionScale,
                  y: blob.floatY * motionScale,
                  rotation: blob.baseRotation + blob.floatRotate,
                  duration: blob.duration,
                  delay: blob.delay,
                  ease: 'sine.inOut',
                  yoyo: true,
                  repeat: -1,
                }
              );
            }

            if (imgEl) {
              gsap.fromTo(
                imgEl,
                { opacity: blob.opacityMin },
                {
                  opacity: blob.opacityMax,
                  duration: blob.breathDuration,
                  delay: blob.breathDelay,
                  ease: 'sine.inOut',
                  yoyo: true,
                  repeat: -1,
                }
              );
            }
          });
        }
      );
    },
    { scope: containerRef }
  );

  const triggerBurst = contextSafe(() => {
    if (!canAnimateRef.current) return;

    // Kill any in-flight burst so rapid clicks never stack or drift
    burstTlRef.current?.kill();

    const burstEls = gsap.utils.toArray('.blob-solid-burst', containerRef.current);
    const scale = isMobileRef.current ? 0.55 : 1;

    const tl = gsap.timeline({
      onComplete: () => {
        if (burstTlRef.current === tl) {
          burstTlRef.current = null;
        }
      },
    });

    // Shoot upward and outward with spin (~0.35s), then ease smoothly back to rest (~0.85s)
    solidBlobs.forEach((blob, index) => {
      const el = burstEls[index];
      if (!el) return;

      tl.to(
        el,
        {
          x: blob.burstX * scale,
          y: blob.burstY * scale,
          rotation: blob.burstRotate,
          scale: 1.06,
          duration: 0.35,
          ease: 'power3.out',
          overwrite: 'auto',
        },
        0
      ).to(
        el,
        {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          duration: 0.85,
          ease: 'power2.inOut',
        },
        0.35
      );
    });

    burstTlRef.current = tl;
  });

  useImperativeHandle(
    ref,
    () => ({
      triggerBurst,
    }),
    [triggerBurst]
  );

  const getSlotClassName = (blob) => {
    const classes = ['blob-slot'];
    if (blob.centered === true) classes.push('blob-slot--centered');
    if (blob.centered === 'x-only') classes.push('blob-slot--centered-x');
    if (!blob.showOnMobile) classes.push('blob-slot--desktop-only');
    return classes.join(' ');
  };

  return (
    <div ref={containerRef} className="blob-field" aria-hidden="true">
      {/* Layer 2: Faded blobs behind and just above the button */}
      <div className="blob-layer blob-layer--faded">
        {fadedBlobs.map((blob) => (
          <div
            key={blob.id}
            className={getSlotClassName(blob)}
            style={{
              ...blob.position,
              '--w': blob.width,
            }}
          >
            <div className="blob-faded-float">
              <img
                src={blob.src}
                alt=""
                className="blob-img blob-faded-img"
                draggable={false}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Layer 3: Solid blobs across the bottom area */}
      <div className="blob-layer blob-layer--solid">
        {solidBlobs.map((blob) => (
          <div
            key={blob.id}
            className={getSlotClassName(blob)}
            style={{
              ...blob.position,
              '--w': blob.width,
            }}
          >
            <div className="blob-solid-burst">
              <div className="blob-solid-float">
                <img
                  src={blob.src}
                  alt=""
                  className="blob-img blob-solid-img"
                  draggable={false}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

export default BlobField;
