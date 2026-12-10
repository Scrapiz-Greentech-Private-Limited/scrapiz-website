const FALLBACK_COLORS = ["#0d7147", "#2a9a62", "#b7d99e", "#f3b741", "#f8f5e9"];

/** A short, decorative canvas burst. Reduced-motion settings disable the effect. */
export function confetti({ origin, colors = FALLBACK_COLORS, count = 100, power = 7 } = {}) {
  if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return Promise.resolve();
  }

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "9999",
  });
  document.body.appendChild(canvas);

  const context = canvas.getContext("2d");
  if (!context) {
    canvas.remove();
    return Promise.resolve();
  }

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const resize = () => {
    canvas.width = Math.round(window.innerWidth * pixelRatio);
    canvas.height = Math.round(window.innerHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  };
  resize();

  const bounds = typeof origin === "number"
    ? { x: window.innerWidth / 2, y: window.innerHeight * 0.42 }
    : origin?.getBoundingClientRect?.();
  const sourceX = bounds ? (bounds.left + bounds.width / 2) : window.innerWidth / 2;
  const sourceY = bounds ? (bounds.top + bounds.height / 2) : window.innerHeight * 0.42;
  const pieces = Array.from({ length: Math.max(1, Math.min(count, 180)) }, () => {
    const angle = (Math.random() * Math.PI) - Math.PI / 2;
    const speed = (Math.random() * 0.65 + 0.35) * power;
    return {
      x: sourceX,
      y: sourceY,
      vx: Math.cos(angle) * speed * (Math.random() < 0.5 ? -1 : 1),
      vy: Math.sin(angle) * speed - power * 0.35,
      width: Math.random() * 6 + 4,
      height: Math.random() * 4 + 3,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1,
      sway: Math.random() * 0.08,
    };
  });

  return new Promise((resolve) => {
    let frame = 0;
    const startedAt = performance.now();
    const animate = (now) => {
      const elapsed = now - startedAt;
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pieces.forEach((piece) => {
        piece.x += piece.vx;
        piece.y += piece.vy;
        piece.vy += 0.12;
        piece.vx += Math.sin(elapsed * 0.004 + piece.rotation) * piece.sway;
        piece.rotation += piece.spin;
        piece.life = Math.max(0, 1 - elapsed / 1900);
        context.save();
        context.globalAlpha = piece.life;
        context.translate(piece.x, piece.y);
        context.rotate(piece.rotation);
        context.fillStyle = piece.color;
        context.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
        context.restore();
      });

      if (elapsed < 1900 && frame++ < 150) {
        window.requestAnimationFrame(animate);
      } else {
        window.removeEventListener("resize", resize);
        canvas.remove();
        resolve();
      }
    };
    window.addEventListener("resize", resize);
    window.requestAnimationFrame(animate);
  });
}
