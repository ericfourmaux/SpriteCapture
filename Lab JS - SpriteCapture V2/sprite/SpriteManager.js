import { Sprite } from "./Sprite.js";
import { Animation } from "./Animation.js";

export class SpriteManager {
  constructor(state) {
    this.state = state;
    this.animations = [new Animation("default")];
    this.current = 0;
  }

  addSprite(rect) {
    const anim = this.animations[this.current];
    anim.frames.push(
      new Sprite(rect.x, rect.y, rect.w, rect.h, anim.frames.length)
    );
    this.state.save();
  }

  draw(ctx) {
    const anim = this.animations[this.current];
    if (!anim || !anim.frames) return;

    ctx.save();
    ctx.lineWidth = 2 / ctx.getTransform().a;
    ctx.font = `${12 / ctx.getTransform().a}px sans-serif`;

    anim.frames.forEach((s, i) => {
        ctx.strokeStyle = `hsl(${i * 40}, 100%, 50%)`;
        ctx.strokeRect(s.x, s.y, s.w, s.h);
        
        ctx.fillStyle = `hsl(${i * 40}, 100%, 50%)`;
        ctx.fillText(i + 1, s.x + 2, s.y + 12);
    });

    ctx.restore();
  }
}
