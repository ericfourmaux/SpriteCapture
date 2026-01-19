import { CanvasView } from "../canvas/CanvasView.js";
import { UIController } from "../ui/UIController.js";
import { SpriteManager } from "../sprite/SpriteManager.js";
import { UndoRedo } from "./UndoRedo.js";
import { State } from "./State.js";

// export class App {
//   constructor() {
//     this.state = new State();
    // this.undoRedo = new UndoRedo(this.state);

    // this.spriteManager = new SpriteManager(this.state);
    // this.canvas = new CanvasView(this.state, this.spriteManager);
    // this.canvasView = new CanvasView(
    //   document.getElementById("sheetCanvas"),
    //   this.state
    // );
    // this.ui = new UIController(this);

    // this.loop();
  //   this.render();
  // }

  // loop() {
  //   requestAnimationFrame(() => this.loop());
  //   this.canvas.render();
  // }

//   capture() {
//     this.state.addCapture();
//     this.canvasView.draw();
//   }
// }

export class App {

  constructor() {
    this.state = new State();
    this.undoRedo = new UndoRedo(this.state);
    this.spriteManager = new SpriteManager(this.state);
    this.canvasView = new CanvasView(this.state, this.spriteManager);
    this.ui = new UIController(this, this.canvasView);
  }

  render() {
    this.canvasView.draw();
  }

  capture() {
    this.state.addCapture();
    this.render();
  }
}
