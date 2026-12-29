import { LabEnvironment } from "./environment.js";
import { InputManager } from "./input.js";
import { Caliper } from "./caliper.js";
import { PartManager } from "./parts.js";
import { MeasurementSystem } from "./measurement.js";
import { SortingSystem } from "./sorting.js";
import { MoveBudgetSystem } from "./budget.js";
import { CollisionSystem } from "./collision.js";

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

    this.environment = new LabEnvironment(width, height);
    this.input = new InputManager(canvas, width, height);
    this.caliper = new Caliper(width / 2, height / 2, width, height);
    this.partManager = new PartManager(width, height);
    this.measurement = new MeasurementSystem();
    this.sorting = new SortingSystem(width, height);
    this.budget = new MoveBudgetSystem(40);
    this.collision = new CollisionSystem();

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
    this.environment.update(dt);
    this.partManager.update(dt);
    this.budget.update(this.input, dt);
    if (!this.budget.isExhausted) {
      this.caliper.update(dt, this.input);
    }
    this.measurement.update(dt, this.caliper, this.partManager);
    this.sorting.update(dt, this.caliper, this.partManager, this.budget);
    this.collision.update(
      this.caliper,
      this.partManager,
      this.sorting,
      this.environment
    );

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

    // Render 2D vacuum tube laboratory background
    this.environment.render(ctx);

    // Render sorting bins
    this.sorting.render(ctx);

    // Render incoming parts
    this.partManager.render(ctx);

    // Render collision contact highlights
    this.collision.render(ctx);

    // Render player-controlled caliper
    this.caliper.render(ctx);

    // Render measurement & move budget HUD
    this.measurement.render(ctx, width);
    this.budget.render(ctx, width);

    // HUD / Foundation status
    ctx.fillStyle = "#ffb347";
    ctx.font = "13px monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(
      `Canvas: ${width}x${height} | FPS: ${this.fps} | Move: WASD/Arrows/Drag | Jaws: Q/E or Wheel`,
      14,
      14
    );
  }
}
