import { Game } from "./game.js";

const LOGICAL_WIDTH = 960;
const LOGICAL_HEIGHT = 540;
const MAX_DELTA_SECONDS = 0.1;

/**
 * Configure canvas dimensions with devicePixelRatio scaling for crisp rendering.
 * @param {HTMLCanvasElement} canvas
 * @param {number} width
 * @param {number} height
 * @returns {CanvasRenderingContext2D}
 */
function setupCanvas(canvas, width, height) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to acquire 2D rendering context.");
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function bootstrap() {
  const canvas = document.getElementById("gameCanvas");
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Canvas element #gameCanvas not found.");
  }

  const ctx = setupCanvas(canvas, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  const game = new Game(canvas, ctx, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  let lastTimestamp = performance.now();

  function loop(timestamp) {
    const rawDt = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;
    const dt = Math.min(rawDt, MAX_DELTA_SECONDS);

    game.update(dt);
    game.render();

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}

bootstrap();
