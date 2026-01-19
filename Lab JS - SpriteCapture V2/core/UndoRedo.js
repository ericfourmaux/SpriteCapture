export class UndoRedo {
  constructor(state) {
    this.state = state;
    this.undoStack = [];
    this.redoStack = [];
  }

  snapshot() {
    this.undoStack.push(JSON.stringify(this.state));
    this.redoStack.length = 0;
  }

  undo() {
    if (!this.undoStack.length) return;

    this.redoStack.push(JSON.stringify(this.state));
    Object.assign(this.state, JSON.parse(this.undoStack.pop()));
  }

  redo() {
    if (!this.redoStack.length) return;

    this.undoStack.push(JSON.stringify(this.state));
    Object.assign(this.state, JSON.parse(this.redoStack.pop()));
  }
}
