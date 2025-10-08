import WhackAMole from "./game/whackAMole";

document.addEventListener("DOMContentLoaded", () => {
  const game = new WhackAMole();
  game.createBoard();
  game.start();
});
