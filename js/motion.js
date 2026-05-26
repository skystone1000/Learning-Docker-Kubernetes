export const Motion = {
  enter(root) {
    if (!root) return;
    root.classList.remove("motion-enter");
    void root.offsetWidth;
    root.classList.add("motion-enter");
  },

  pulse(element) {
    if (!element || !element.animate) return;
    element.animate(
      [
        { transform: "scale(1)", opacity: 1 },
        { transform: "scale(1.04)", opacity: 0.88 },
        { transform: "scale(1)", opacity: 1 }
      ],
      { duration: 520, easing: "cubic-bezier(.2,.7,.2,1)" }
    );
  },

  celebrate() {
    const layer = document.createElement("div");
    layer.className = "celebration";
    const colors = ["#0f8a7a", "#f59e3d", "#4568f0", "#e05260", "#66c2b4"];
    for (let index = 0; index < 28; index += 1) {
      const particle = document.createElement("span");
      particle.className = "particle";
      particle.style.left = `${8 + Math.random() * 84}%`;
      particle.style.top = "-24px";
      particle.style.background = colors[index % colors.length];
      particle.style.transform = `rotate(${Math.random() * 160}deg)`;
      layer.append(particle);
      particle.animate(
        [
          { transform: particle.style.transform, opacity: 1, top: "-24px" },
          {
            transform: `rotate(${180 + Math.random() * 260}deg)`,
            opacity: 0,
            top: `${62 + Math.random() * 30}%`
          }
        ],
        { duration: 980 + Math.random() * 520, easing: "cubic-bezier(.2,.7,.2,1)" }
      );
    }
    document.body.append(layer);
    window.setTimeout(() => layer.remove(), 1700);
  }
};
