import { PX_PER_MM } from "./parts.js";

/**
 * Vernier measurement system: calculates exact part width,
 * alignment with caliper jaws, and measurement accuracy.
 */
export class MeasurementSystem {
  constructor() {
    this.toleranceMm = 0.6;
    this.measuredCount = 0;
    this.lastResult = null;
    this.feedbackTimer = 0;
  }

  /**
   * @param {number} dt
   * @param {import('./caliper.js').Caliper} caliper
   * @param {import('./parts.js').PartManager} partManager
   */
  update(dt, caliper, partManager) {
    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
    }

    const measuredMm = caliper.aperture / PX_PER_MM;
    const jawCenterY = caliper.y + 32; // Main jaw measurement zone

    for (const part of partManager.parts) {
      if (part.measured) continue;

      const dx = Math.abs(caliper.x - part.x);
      const dy = Math.abs(jawCenterY - part.y);

      const isAligned = dx <= 16 && dy <= part.height / 2 + 14;
      const diffMm = Math.abs(measuredMm - part.widthMm);
      const withinTolerance = diffMm <= this.toleranceMm;

      if (isAligned && caliper.isClamping && withinTolerance) {
        part.measured = true;
        this.measuredCount += 1;
        this.lastResult = {
          name: part.name,
          measuredMm: measuredMm.toFixed(1),
          actualMm: part.widthMm.toFixed(1),
          errorMm: diffMm.toFixed(2),
        };
        this.feedbackTimer = 2.0;
        break;
      }
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   */
  render(ctx, width) {
    ctx.save();
    ctx.font = "13px monospace";
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#ffd166";
    ctx.fillText(`Measured Parts: ${this.measuredCount}`, width - 14, 14);

    if (this.lastResult && this.feedbackTimer > 0) {
      ctx.fillStyle = "#34d399";
      ctx.fillText(
        `LOCKED: ${this.lastResult.name} (${this.lastResult.measuredMm} mm | Δ${this.lastResult.errorMm} mm)`,
        width - 14,
        34
      );
    }
    ctx.restore();
  }
}
