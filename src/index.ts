import { SlotGame } from "./game";

(async function () {
  const game = new SlotGame();
  const container = document.querySelector("#game");
  if (container) {
    await game.init();
    await game.mount(container);
  }
})();
