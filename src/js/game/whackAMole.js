import goblinImage from "../../img/goblin.png";

export default class WhackAMole {
  constructor(
    container = ".board-game",
    iterations = 20,
    showDelay = 1000,
    hideDelay = 500,
    rows = 4,
    columns = 4,
  ) {
    this.container = document.querySelector(container);
    this.cells = null;
    this.iterations = iterations;
    this.showDelay = showDelay;
    this.hideDelay = hideDelay;
    this.rows = rows;
    this.cols = columns;
    this.isRunning = false;
  }

  addRow() {
    const row = document.createElement("div");
    row.classList.add("board-row");
    this.container.appendChild(row);
    return row;
  }

  addCol(element) {
    const cell = document.createElement("div");
    cell.classList.add("board-col");
    element.appendChild(cell);
  }

  createBoard() {
    Array.from({ length: this.cols }, () => {
      const row = this.addRow();
      Array.from({ length: this.rows }, () => this.addCol(row));
    });
    this.cells = document.querySelectorAll(".board-col");
  }

  // Функция задержки
  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  addImageToCell() {
    this.removeAllImagesFromCell();

    // Выбираем случайную ячейку
    const randomIndex = Math.floor(Math.random() * this.cells.length);
    const randomCell = this.cells[randomIndex];

    const image = document.createElement("img");
    image.src = goblinImage;
    image.alt = "";
    image.style.maxWidth = "100%";
    image.style.width = "auto";

    randomCell.appendChild(image);

    return randomCell;
  }

  // Скрыть все изображения
  removeAllImagesFromCell() {
    document.querySelectorAll(".board-col").forEach((cell) => {
      for (const child of cell.children) {
        child.remove();
      }
    });
  }

  // Основной цикл
  async start() {
    if (this.isRunning) return;

    this.isRunning = true;

    for (let i = 0; i < this.iterations; i++) {
      this.addImageToCell();

      await this.delay(this.hideDelay);

      this.removeAllImagesFromCell();

      if (i < this.iterations - 1) {
        await this.delay(this.showDelay);
      }
    }

    this.stop();
  }

  stop() {
    this.isRunning = false;
    this.removeAllImagesFromCell();
  }
}
