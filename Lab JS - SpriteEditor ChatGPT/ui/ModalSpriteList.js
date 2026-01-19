export class ModalSpriteList {
  static show(animations) {
    const modal = document.getElementById("spriteModal");
    modal.innerHTML = `
      <div class="modal-content">
        <h2>Sprites</h2>
        ${animations.map(a=>`
          <h3>${a.name}</h3>
          <ul>${a.frames.map(f=>
            `<li>x:${f.x} y:${f.y} w:${f.w} h:${f.h}</li>`
          ).join("")}</ul>
        `).join("")}
        <button onclick="this.parentElement.parentElement.classList.add('hidden')">Fermer</button>
      </div>
    `;
    modal.classList.remove("hidden");
  }
}
