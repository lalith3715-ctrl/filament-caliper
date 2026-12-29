/**
 * Core Game class managing state, update loop, and rendering pipeline.
 */
export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width Logical width in pixels
   * @param {number} height Logical height in pixels
   */
  constructor(canvas, ctx, width, height) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.width = width;
    this.height = height;

    this.elapsedTime = 0;
    this.fps = 0;
    this._frameCount = 0;
    this._fpsTimer = 0;
  }

  /**
   * Update game state for the current frame.
   * @param {number} dt Delta time in seconds
   */
  update(dt) {
    this.elapsedTime += dt;

    this._frameCount += 1;
    this._fpsTimer += dt;
    if (this._fpsTimer >= 0.5) {
      this.fps = Math.round(this._frameCount / this._fpsTimer);
      this._frameCount = 0;
      this._fpsTimer = 0;
    }
  }

  /**
   * Render the current frame to the 2D canvas context.
   */
  render() {
    const { ctx, width, height } = this;

    // Clear frame
    ctx.fillStyle = "#161b22";
    ctx.fillRect(0, 0, width, height);

    // Subtle reference grid
    this._renderGrid(ctx, width, height, 40);

    // Center marker to verify coordinate space
    const cx = width / 2;
    const cy = height / 2;
    const pulse = 18 + Math.sin(this.elapsedTime * 3) * 4;

    ctx.strokeStyle = "#58a6ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
    ctx.stroke();

    // HUD / Foundation status
    ctx.fillStyle = "#8b949e";
    ctx.font = "13px monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(`Canvas: ${width}x${height} | FPS: ${this.fps}`, 14, 14);
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   * @param {number} step
   */
  _renderGrid(ctx, width, height, step) {
    ctx.strokeStyle = "#21262d";
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = step; x < width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = step; y < height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }

    ctx.stroke();
  }
}
