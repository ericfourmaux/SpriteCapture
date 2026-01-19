export class Exporter {

  static json(animations) {
    return JSON.stringify(animations, null, 2);
  }

  static csv(animations) {
    let rows = ["anim,frame,x,y,w,h"];
    animations.forEach(a=>{
      a.frames.forEach((f,i)=>{
        rows.push(`${a.name},${i},${f.x},${f.y},${f.w},${f.h}`);
      });
    });
    return rows.join("\n");
  }
}
