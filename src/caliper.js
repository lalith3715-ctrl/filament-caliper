/**
 * Tungsten-Glow Vernier Caliper with movable main (external)
 * and secondary (internal) jaws.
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
    this.targetX = x;
    this.targetY = y;
    this.boundsWidth = boundsWidth;
    this.boundsHeight = boundsHeight;

    this.moveSpeed = 340;
    this.jawSpeed = 150;
    this.precisionMultiplier = 0.25;
    this.smoothing = 18;

    this.minAperture = 14;
    this.maxAperture = 160;
    this.aperture = 64;
    this.targetAperture = 64;
    this.isClamping = false;
    this.isPrecisionMode = false;
  }

  /**
   * @param {number} dt Delta time in seconds
   * @param {import('./input.js').InputManager} input
   */
  update(dt, input) {
    this.isPrecisionMode =
      input.isKeyDown("ShiftLeft") || input.isKeyDown("ShiftRight");
    const speedScale = this.isPrecisionMode ? this.precisionMultiplier : 1;

    // Horizontal & vertical target positioning (WASD / Arrow keys or mouse drag)
    let dx = 0;
    let dy = 0;
    if (input.isKeyDown("KeyA") || input.isKeyDown("ArrowLeft")) dx -= 1;
    if (input.isKeyDown("KeyD") || input.isKeyDown("ArrowRight")) dx += 1;
    if (input.isKeyDown("KeyW") || input.isKeyDown("ArrowUp")) dy -= 1;
    if (input.isKeyDown("KeyS") || input.isKeyDown("ArrowDown")) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      this.targetX += (dx / len) * this.moveSpeed * speedScale * dt;
      this.targetY += (dy / len) * this.moveSpeed * speedScale * dt;
    } else if (input.mouse.isDown) {
      this.targetX = input.mouse.x;
      this.targetY = input.mouse.y;
    }

    this.targetX = Math.max(40, Math.min(this.boundsWidth - 40, this.targetX));
    this.targetY = Math.max(80, Math.min(this.boundsHeight - 80, this.targetY));

    // Smooth jaw aperture adjustment (Q/E, [/], or mouse wheel)
    let jawDelta = 0;
    if (input.isKeyDown("KeyQ") || input.isKeyDown("BracketLeft")) jawDelta -= 1;
    if (input.isKeyDown("KeyE") || input.isKeyDown("BracketRight")) jawDelta += 1;

    const wheel = input.consumeWheelDelta();
    if (wheel !== 0) {
      const wheelStep = this.isPrecisionMode ? 2 : 8;
      this.targetAperture -= wheel * wheelStep;
    }
    this.targetAperture += jawDelta * this.jawSpeed * speedScale * dt;
    this.targetAperture = Math.max(
      this.minAperture,
      Math.min(this.maxAperture, this.targetAperture)
    );

    // Frame-rate independent exponential smoothing
    const alpha = 1 - Math.exp(-this.smoothing * dt);
    this.x += (this.targetX - this.x) * alpha;
    this.y += (this.targetY - this.y) * alpha;
    this.aperture += (this.targetAperture - this.aperture) * alpha;

    this.isClamping = input.isKeyDown("Space") || input.mouse.isDown;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const halfGap = this.aperture / 2;
    const beamY = this.y - 12;
    const beamH = 18;
    const beamLeft = this.x - 125;
    const beamW = 250;

    const leftJawX = this.x - halfGap;
    const rightJawX = this.x + halfGap;

    ctx.save();

    // 1. Main horizontal vernier beam
    const beamGrad = ctx.createLinearGradient(0, beamY, 0, beamY + beamH);
    beamGrad.addColorStop(0, "#2c3340");
    beamGrad.addColorStop(0.5, "#1e242d");
    beamGrad.addColorStop(1, "#14181f");
    ctx.fillStyle = beamGrad;
    ctx.fillRect(beamLeft, beamY, beamW, beamH);

    ctx.strokeStyle = "#525e70";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(beamLeft, beamY, beamW, beamH);

    // Millimeter & sub-millimeter graduations
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let tx = beamLeft + 12; tx <= beamLeft + beamW - 12; tx += 6) {
      const idx = Math.round((tx - (beamLeft + 12)) / 6);
      const tickH = idx % 5 === 0 ? 8 : 4;
      ctx.moveTo(tx, beamY);
      ctx.lineTo(tx, beamY + tickH);
    }
    ctx.stroke();

    // 2. Fixed Left Assembly (Main + Secondary Jaws)
    this._renderMainJaw(ctx, leftJawX, beamY + beamH, -1);
    this._renderSecondaryJaw(ctx, leftJawX, beamY, -1);

    // 3. Movable Right Vernier Carriage (Main + Secondary Jaws + Thumbscrew)
    this._renderVernierCarriage(ctx, rightJawX, beamY, beamH);
    this._renderMainJaw(ctx, rightJawX, beamY + beamH, 1);
    this._renderSecondaryJaw(ctx, rightJawX, beamY, 1);

    // 4. Tungsten-glow measurement readout badge
    const mm = (this.aperture * 0.25).toFixed(1);
    const label = this.isPrecisionMode ? `${mm} mm [FINE]` : `${mm} mm`;
    ctx.save();
    ctx.shadowColor = "#ff7b00";
    ctx.shadowBlur = this.isClamping ? 12 : 6;
    ctx.fillStyle = this.isClamping ? "#ffd166" : "#ff9e2c";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(label, this.x, beamY - 34);
    ctx.restore();

    ctx.restore();
  }

  /**
   * Lower main jaw for external measurements.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Inner contact edge X
   * @param {number} topY Top Y (bottom of beam)
   * @param {number} dir -1 for left jaw, 1 for right jaw
   */
  _renderMainJaw(ctx, x, topY, dir) {
    const jawLen = 52;
    const baseW = 16;
    const tipW = 5;

    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x + dir * baseW, topY);
    ctx.lineTo(x + dir * tipW, topY + jawLen);
    ctx.lineTo(x, topY + jawLen);
    ctx.closePath();

    ctx.fillStyle = "#2b323d";
    ctx.fill();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Glowing tungsten contact edge
    ctx.save();
    ctx.shadowColor = "#ff7b00";
    ctx.shadowBlur = this.isClamping ? 16 : 9;
    ctx.strokeStyle = this.isClamping ? "#ffd166" : "#ff8c1a";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, topY + 6);
    ctx.lineTo(x, topY + jawLen);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Upper secondary jaw for internal measurements.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x Inner contact edge X
   * @param {number} bottomY Bottom Y (top of beam)
   * @param {number} dir -1 for left jaw, 1 for right jaw
   */
  _renderSecondaryJaw(ctx, x, bottomY, dir) {
    const jawH = 26;
    const baseW = 12;

    ctx.beginPath();
    ctx.moveTo(x, bottomY);
    ctx.lineTo(x + dir * baseW, bottomY);
    ctx.lineTo(x, bottomY - jawH);
    ctx.closePath();

    ctx.fillStyle = "#2b323d";
    ctx.fill();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Glowing tungsten tip on secondary jaw
    ctx.save();
    ctx.shadowColor = "#ff7b00";
    ctx.shadowBlur = this.isClamping ? 14 : 8;
    ctx.strokeStyle = this.isClamping ? "#ffd166" : "#ff8c1a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, bottomY - 4);
    ctx.lineTo(x, bottomY - jawH);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Sliding vernier carriage with index line and locking thumbscrew.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x
   * @param {number} beamY
   * @param {number} beamH
   */
  _renderVernierCarriage(ctx, x, beamY, beamH) {
    const carriageW = 34;
    const carriageH = beamH + 8;
    const cy = beamY - 4;

    ctx.fillStyle = "#353e4d";
    ctx.fillRect(x, cy, carriageW, carriageH);
    ctx.strokeStyle = "#7c8ba1";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x, cy, carriageW, carriageH);

    // Tungsten vernier index line
    ctx.strokeStyle = "#ff9e2c";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 3, cy + 2);
    ctx.lineTo(x + 3, cy + carriageH - 2);
    ctx.stroke();

    // Locking thumbscrew on top of carriage
    ctx.fillStyle = "#475569";
    ctx.fillRect(x + carriageW / 2 - 4, cy - 6, 8, 6);
    ctx.strokeStyle = "#94a3b8";
    ctx.strokeRect(x + carriageW / 2 - 4, cy - 6, 8, 6);
  }
}
