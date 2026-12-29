import { PX_PER_MM } from "./parts.js";

/**
 * Vernier measurement & tolerance validation system.
 * Checks exact-width matching against each component's tolerance.
 */
export class MeasurementSystem {
  constructor() {
    this.measuredCount = 0;
    this.exactCount = 0;
    this.missCount = 0;
    this.lastResult = null;
    this.feedbackTimer = 0;
    this.activeTarget = null;
    this._wasClamping = false;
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
    const jawCenterY = caliper.y + 32;
    const clampJustPressed = caliper.isClamping && !this._wasClamping;
    this._wasClamping = caliper.isClamping;

    this.activeTarget = null;

    for (const part of partManager.parts) {
      if (part.measured) continue;

      const dx = Math.abs(caliper.x - part.x);
      const dy = Math.abs(jawCenterY - part.y);
      const isAligned = dx <= 18 && dy <= part.height / 2 + 14;

      if (!isAligned) continue;

      const signedDiff = measuredMm - part.widthMm;
      const absDiff = Math.abs(signedDiff);
      const withinTolerance = absDiff <= part.toleranceMm;
      const isExact = absDiff <= 0.1;

      this.activeTarget = {
        name: part.name,
        targetMm: part.widthMm,
        toleranceMm: part.toleranceMm,
        measuredMm,
        signedDiff,
        withinTolerance,
        isExact,
      };

      if (clampJustPressed) {
        if (withinTolerance) {
          part.measured = true;
          part.exactMatch = isExact;
          this.measuredCount += 1;
          if (isExact) this.exactCount += 1;
          this.lastResult = {
            status: isExact ? "EXACT" : "PASS",
            name: part.name,
            measuredMm: measuredMm.toFixed(1),
            errorMm: absDiff.toFixed(2),
            toleranceMm: part.toleranceMm.toFixed(1),
          };
        } else {
          this.missCount += 1;
          this.lastResult = {
            status: "FAIL",
            name: part.name,
            measuredMm: measuredMm.toFixed(1),
            errorMm: absDiff.toFixed(2),
            toleranceMm: part.toleranceMm.toFixed(1),
          };
        }
        this.feedbackTimer = 2.2;
      }
      break;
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
    ctx.fillText(
      `Measured: ${this.measuredCount} (Exact: ${this.exactCount}) | Miss: ${this.missCount}`,
      width - 14,
      14
    );

    if (this.activeTarget) {
      const t = this.activeTarget;
      let statusText = "IN TOLERANCE";
      let color = "#34d399";
      if (t.isExact) {
        statusText = "EXACT MATCH";
        color = "#ffd166";
      } else if (!t.withinTolerance) {
        statusText = t.signedDiff > 0 ? "TOO WIDE" : "TOO NARROW";
        color = "#f87171";
      }

      ctx.fillStyle = color;
      ctx.fillText(
        `${t.name} | Tol: ±${t.toleranceMm.toFixed(1)} mm | ${statusText}`,
        width - 14,
        34
      );
    }

    if (this.lastResult && this.feedbackTimer > 0) {
      const r = this.lastResult;
      ctx.fillStyle = r.status === "FAIL" ? "#f87171" : "#34d399";
      ctx.fillText(
        `${r.status}: ${r.name} (${r.measuredMm} mm, Δ${r.errorMm} / ±${r.toleranceMm} mm)`,
        width - 14,
        54
      );
    }

    ctx.restore();
  }
}
