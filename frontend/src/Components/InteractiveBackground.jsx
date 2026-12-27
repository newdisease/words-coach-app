import { useEffect, useRef } from "react";

const PARTICLES = Array.from({ length: 28 }, (_, index) => ({
  x: (index * 47) % 100,
  y: (index * 71) % 100,
  size: 1 + (index % 3),
  speed: 0.12 + (index % 5) * 0.025,
  phase: index * 1.7,
}));

const FRAME_INTERVAL_MS = 1000 / 24;

function InteractiveBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) return undefined;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const coarsePointerQuery = window.matchMedia("(pointer: coarse)");

    let animationFrame = 0;
    let idleTimer = 0;
    let width = 0;
    let height = 0;
    let baseGradient = null;
    let lastFrameTime = 0;
    let isRunning = false;
    let pointer = { x: 0.5, y: 0.5 };
    let easedPointer = { x: 0.5, y: 0.5 };

    const buildGradient = () => {
      const gradient = context.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, "#00123f");
      gradient.addColorStop(0.55, "#073b91");
      gradient.addColorStop(1, "#0d6efd");
      baseGradient = gradient;
    };

    const drawFrame = (timestamp) => {
      const time = reducedMotionQuery.matches ? 0 : timestamp * 0.000035;
      easedPointer.x += (pointer.x - easedPointer.x) * 0.05;
      easedPointer.y += (pointer.y - easedPointer.y) * 0.05;

      const driftX = (easedPointer.x - 0.5) * 34;
      const driftY = (easedPointer.y - 0.5) * 20;

      context.fillStyle = baseGradient;
      context.fillRect(0, 0, width, height);

      const drawGlow = (x, y, radius, color) => {
        const radial = context.createRadialGradient(x, y, 0, x, y, radius);
        radial.addColorStop(0, color);
        radial.addColorStop(1, "rgba(0, 18, 63, 0)");
        context.fillStyle = radial;
        context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      };

      drawGlow(
        width * 0.14 + driftX,
        height * 0.18 + driftY,
        width * 0.42,
        "rgba(69, 144, 255, 0.28)"
      );
      drawGlow(
        width * 0.86 - driftX,
        height * 0.76 - driftY,
        width * 0.52,
        "rgba(0, 199, 255, 0.2)"
      );

      for (let layer = 0; layer < 4; layer += 1) {
        const baseline =
          height * (0.27 + layer * 0.19) + driftY * (layer + 1) * 0.2;
        const amplitude = height * (0.035 + layer * 0.012);
        const offset = time * (0.8 + layer * 0.16) + layer * 1.8;
        context.beginPath();
        context.moveTo(-80, height);
        for (let x = -80; x <= width + 80; x += 56) {
          const wave = Math.sin(x * 0.0022 + offset) * amplitude;
          const secondary =
            Math.sin(x * 0.0048 - offset * 0.7) * amplitude * 0.35;
          context.lineTo(x, baseline + wave + secondary);
        }
        context.lineTo(width + 80, height);
        context.closePath();
        context.fillStyle = `rgba(69, 144, 255, ${0.045 + layer * 0.012})`;
        context.fill();
      }

      context.fillStyle = "rgba(255, 255, 255, 0.16)";
      for (let i = 0; i < PARTICLES.length; i += 1) {
        const particle = PARTICLES[i];
        const x = (particle.x / 100) * width + driftX * particle.speed;
        const rawY =
          ((particle.y / 100) * height +
            Math.sin(time * particle.speed * 20 + particle.phase) * 18 +
            driftY * particle.speed) %
          height;
        const y = rawY < 0 ? rawY + height : rawY;
        context.beginPath();
        context.arc(x, y, particle.size, 0, Math.PI * 2);
        context.fill();
      }
    };

    const tick = (timestamp) => {
      if (!isRunning) return;
      if (timestamp - lastFrameTime >= FRAME_INTERVAL_MS) {
        lastFrameTime = timestamp;
        drawFrame(timestamp);
      }
      animationFrame = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      isRunning = false;
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    };

    const startLoop = () => {
      if (isRunning || reducedMotionQuery.matches || document.hidden) return;
      isRunning = true;
      lastFrameTime = 0;
      animationFrame = window.requestAnimationFrame(tick);
    };

    const resize = () => {
      const maxDpr = coarsePointerQuery.matches ? 1 : 1.5;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, maxDpr);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      buildGradient();
      drawFrame(performance.now());
    };

    const updatePointer = (event) => {
      pointer = {
        x: event.clientX / Math.max(window.innerWidth, 1),
        y: event.clientY / Math.max(window.innerHeight, 1),
      };
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleReducedMotionChange = () => {
      if (reducedMotionQuery.matches) {
        stopLoop();
        drawFrame(0);
      } else {
        startLoop();
      }
    };

    const initFrame = window.requestAnimationFrame(() => {
      resize();
      if (!reducedMotionQuery.matches) {
        idleTimer = window.setTimeout(startLoop, 1500);
      }
    });

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", updatePointer, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    reducedMotionQuery.addEventListener("change", handleReducedMotionChange);

    return () => {
      window.cancelAnimationFrame(initFrame);
      window.clearTimeout(idleTimer);
      stopLoop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", updatePointer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reducedMotionQuery.removeEventListener(
        "change",
        handleReducedMotionChange
      );
    };
  }, []);

  return (
    <canvas
      className="interactive-background"
      ref={canvasRef}
      aria-hidden="true"
    />
  );
}

export default InteractiveBackground;
