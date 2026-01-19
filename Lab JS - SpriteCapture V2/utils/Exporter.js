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

  static xml(animations) {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<spritesheet>\n';
    
    animations.forEach(anim => {
      xml += `  <animation name="${anim.name}">\n`;
      anim.frames.forEach((frame, index) => {
        xml += `    <frame index="${index}" x="${frame.x}" y="${frame.y}" w="${frame.w}" h="${frame.h}" />\n`;
      });
      xml += '  </animation>\n';
    });
    
    xml += '</spritesheet>';
    return xml;
  }
}
