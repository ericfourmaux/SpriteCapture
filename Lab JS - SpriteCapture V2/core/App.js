import { CanvasView } from "../canvas/CanvasView.js";
import { UIController } from "../ui/UIController.js";
import { SpriteManager } from "../sprite/SpriteManager.js";
import { UndoRedo } from "./UndoRedo.js";
import { State } from "./State.js";

export class App {

  constructor() {
    this.state = new State();
    this.undoRedo = new UndoRedo(this.state);
    this.spriteManager = new SpriteManager(this.state);
    this.canvasView = new CanvasView(this.state, this.spriteManager);
    this.ui = new UIController(this, this.canvasView);
    this.ui.refreshAnimSelect();
  }

  render() {
    this.canvasView.draw();
  }

  capture() {
    const sel = this.state.selection;
    this.spriteManager.addSprite({
        x: sel.x,
        y: sel.y,
        w: sel.w,
        h: sel.h
    });
    this.ui.refreshAnimSelect();
    
    // Mettre à jour le timeline max
    const anim = this.spriteManager.animations[this.spriteManager.current];
    const timeline = document.getElementById('timeline');
    if (timeline && anim) {
        timeline.max = Math.max(0, anim.frames.length - 1);
    }
    
    this.render();
  }
}
