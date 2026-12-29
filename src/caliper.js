/**
 * Player-controlled Filament Caliper with adjustable jaws.
 */
export class Caliper {
  /**
   * @param {number} x Initial X position
   * @param {number} y Initial Y position
   * @param {number} boundsWidth Logical canvas width
   * @param {number} boundsHeight Logical canvas height
   */
  constructor(x, y, boundsWidth, boundsHeight) {
    this.x = x;
    this.y = y;
    this.boundsWidth = boundsWidth;
    this.boundsHeight = boundsHeight;

    this.moveSpeed = 320;
    this.jawSpeed = 140;

    this.minAperture = 14;
    this.maxAperture = 160;
    this.aperture = 64;
    this.isClamping = false;
  }

  /**
   * @param {number} dt Delta time in seconds
   * @param {import('./input.js').InputManager} input
   */
  update(dt, input) {
    // Keyboard movement (WASD / Arrow keys)
    let dx = 0;
    let dy = 0;
    if (input.isKeyDown("KeyA") || input.isKeyDown("ArrowLeft")) dx -= 1;
    if (input.isKeyDown("KeyD") || input.isKeyDown("ArrowRight")) dx += 1;
    if (input.isKeyDown("KeyW") || input.isKeyDown("ArrowUp")) dy -= 1;
    if (input.isKeyDown("KeyS") || input.isKeyDown("ArrowDown")) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      this.x += (dx / len) * this.moveSpeed * dt;
      this.y += (dy / len) * this.moveSpeed * dt;
    } else if (input.mouse.isDown) {
      // Smoothly follow mouse when dragging
      const lerp = Math.min(1, dt * 16);
      this.x += (input.mouse.x - this.x) * lerp;
      this.y += (input.mouse.y - this.y) * lerp;
    }

    // Clamp position inside laboratory bounds
    this.x = Math.max(40, Math.min(this.boundsWidth - 40, this.x));
    this.y = Math.max(60, Math.min(this.boundsHeight - 70, this.y));

    // Jaw aperture control: Q/E, [ / ], or mouse wheel
    let jawDelta = 0;
    if (input.isKeyDown("KeyQ") || input.isKeyDown("BracketLeft")) jawDelta -= 1;
    if (input.isKeyDown("KeyE") || input.isKeyDown("BracketRight")) jawDelta += 1;

    const wheel = input.consumeWheelDelta();
    if (wheel !== 0) {
      this.aperture -= wheel * 8;
    }
    this.aperture += jawDelta * this.jawSpeed * dt;
    this.aperture = Math.max(this.minAperture, Math.min(this.maxAperture, this.aperture));

    // Spacebar or left-click engages clamp highlight
    this.isClamping = input.isKeyDown("Space") || input.mouse.isDown;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const halfGap = this.aperture / 2;
    const beamY = this.y - 36;
    const jawTop = beamY + 12;
    const jawBottom = this.y + 28;

    ctx.save();

    // Main horizontal vernier beam
    ctx.fillStyle = "#252b36";
    ctx.fillRect(this.x - 105, beamY, 210, 12);
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(this.x - 105, beamY, 210, 12);

    // Scale ticks on beam
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let tx = this.x - 95; tx <= this.x + 95; tx += 10) {
      ctx.moveTo(tx, beamY);
      ctx.lineTo(tx, beamY + (tx % 20 === 0 ? 6 : 3));
    }
    ctx.stroke();

    // Left (fixed) jaw
    this._renderJaw(ctx, this.x - halfGap, jawTop, jawBottom, -1);

    // Right (sliding) jaw
    this._renderJaw(ctx, this.x + halfGap, jawTop, jawBottom, 1);

    // Tungsten measurement readout
    const mm = (this.aperture * 0.25).toFixed(1);
    ctx.fillStyle = this.isClamping ? "#ffd166" : "#ff9e2c";
    ctx.font = "12px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(`${mm} mm`, this.x, beamY - 5);

    ctx.restore();
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x
   * @param {number} top
   * @param {number} bottom
   * @param {number} dir -1 for left jaw, 1 for right jaw
   */
  _renderJaw(ctx, x, top, bottom, dir) {
    const width = 12;
    const drawX = dir < 0 ? x - width : x;

    // Metallic jaw body
    ctx.fillStyle = "#333c4a";
    ctx.fillRect(drawX, top, width, bottom - top);
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(drawX, top, width, bottom - top);

    // Glowing tungsten contact tip
    ctx.save();
    ctx.shadowColor = "#ff7b00";
    ctx.shadowBlur = this.isClamping ? 14 : 8;
    ctx.fillStyle = this.isClamping ? "#ffd166" : "#ff8c1a";
    ctx.fillRect(dir < 0 ? x - 3 : x, bottom - 14, 3, 14);
    ctx.restore();
  }
}
