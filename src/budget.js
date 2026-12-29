/**
 * Move Budget System: tracks a limited move counter that decreases
 * whenever the player adjusts the caliper position or jaw aperture.
 */
export class MoveBudgetSystem {
  /**
   * @param {number} initialMoves
   */
  constructor(initialMoves = 40) {
    this.maxMoves = initialMoves;
    this.movesRemaining = initialMoves;
    this._wasMoving = false;
    this._wasAdjustingJaws = false;
  }

  get isExhausted() {
    return this.movesRemaining <= 0;
  }

  /**
   * @param {import('./input.js').InputManager} input
   */
  update(input) {
    if (this.isExhausted) return;

    const isMovingKeys =
      input.isKeyDown("KeyA") ||
      input.isKeyDown("ArrowLeft") ||
      input.isKeyDown("KeyD") ||
      input.isKeyDown("ArrowRight") ||
      input.isKeyDown("KeyW") ||
      input.isKeyDown("ArrowUp") ||
      input.isKeyDown("KeyS") ||
      input.isKeyDown("ArrowDown");

    const isMoving = isMovingKeys || input.mouse.isDown;
    if (isMoving && !this._wasMoving) {
      this._consumeMove();
    }
    this._wasMoving = isMoving;

    const isAdjustingJaws =
      input.isKeyDown("KeyQ") ||
      input.isKeyDown("BracketLeft") ||
      input.isKeyDown("KeyE") ||
      input.isKeyDown("BracketRight") ||
      input.wheelDelta !== 0;

    if (isAdjustingJaws && !this._wasAdjustingJaws) {
      this._consumeMove();
    }
    this._wasAdjustingJaws = isAdjustingJaws;
  }

  _consumeMove() {
    if (this.movesRemaining > 0) {
      this.movesRemaining -= 1;
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   */
  render(ctx, width) {
    ctx.save();
    ctx.font = "bold 13px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    if (this.isExhausted) {
      ctx.fillStyle = "#f87171";
      ctx.fillText("MOVES: 0 / OUT OF MOVES", width / 2, 14);
    } else {
      ctx.fillStyle = this.movesRemaining <= 10 ? "#ff8c1a" : "#e2e8f0";
      ctx.fillText(`Moves: ${this.movesRemaining} / ${this.maxMoves}`, width / 2, 14);
    }
    ctx.restore();
  }
}
