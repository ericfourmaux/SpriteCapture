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
    this.animations[this.current].frames.forEach((s,i) => {
      ctx.strokeStyle = `hsl(${i*40},100%,50%)`;
      ctx.strokeRect(s.x, s.y, s.w, s.h);
      ctx.fillText(i+1, s.x+2, s.y+10);
    });
  }
}
