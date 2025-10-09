jest.mock("../../../img/goblin.png", () => "test-goblin.png");

import WhackAMole from "../whackAMole";

describe("WhackAMole", () => {
  let game;
  let container;

  beforeEach(() => {
    container = document.createElement("div");
    container.className = "board-game";
    document.body.appendChild(container);

    game = new WhackAMole();
    game.createBoard(); // Создаем поле один раз для всех тестов
  });

  afterEach(() => {
    document.body.removeChild(container);
    if (game.isRunning) {
      game.stop();
    }
  });

  describe("Constructor", () => {
    test("создает экземпляр с правильными значениями по умолчанию", () => {
      expect(game.iterations).toBe(20);
      expect(game.showDelay).toBe(1000);
      expect(game.hideDelay).toBe(500);
      expect(game.rows).toBe(4);
      expect(game.cols).toBe(4);
      expect(game.isRunning).toBe(false);
    });
  });

  describe("Board Creation", () => {
    test("создает правильное количество строк и колонок", () => {
      const rows = container.querySelectorAll(".board-row");
      const cells = container.querySelectorAll(".board-col");

      expect(rows.length).toBe(4);
      expect(cells.length).toBe(16);
    });
  });

  describe("Image Management", () => {
    test("добавляет изображение в ячейку", () => {
      const cell = game.addImageToCell();
      const image = cell.querySelector("img");

      expect(image).not.toBeNull();
      expect(image.src).toContain("http://localhost/test-goblin.png");
    });

    test("удаляет все изображения", () => {
      game.cells[0].innerHTML = '<img src="test1.jpg">';
      game.cells[1].innerHTML = '<img src="test2.jpg">';

      game.removeAllImagesFromCell();

      expect(container.querySelectorAll("img").length).toBe(0);
    });
  });

  describe("Game Control", () => {
    test("start устанавливает isRunning в true", () => {
      game.start();
      expect(game.isRunning).toBe(true);
      game.stop();
    });

    test("stop устанавливает isRunning в false", () => {
      game.isRunning = true;
      game.stop();
      expect(game.isRunning).toBe(false);
    });

    test("не запускается если уже работает", () => {
      game.isRunning = true;
      const addImageSpy = jest.spyOn(game, "addImageToCell");

      game.start();

      expect(addImageSpy).not.toHaveBeenCalled();
      addImageSpy.mockRestore();
    });
  });

  describe("delay", () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    test("возвращает промис", () => {
      const promise = game.delay(100);
      expect(promise).toBeInstanceOf(Promise);
    });

    test("промис разрешается после времени", async () => {
      const promise = game.delay(100);

      jest.advanceTimersByTime(100);
      const result = await promise;

      expect(result).toBeUndefined();
    });
  });

  describe("Game Loop", () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    test("выполняет одну итерацию", async () => {
      game.iterations = 1;
      const addImageSpy = jest.spyOn(game, "addImageToCell");

      // eslint-disable-next-line no-unused-vars
      const promise = game.start();

      jest.advanceTimersByTime(game.hideDelay);
      await Promise.resolve();

      expect(addImageSpy).toHaveBeenCalledTimes(1);
      addImageSpy.mockRestore();

      game.stop();
    });

    test("вызывает stop после завершения", async () => {
      game.iterations = 1;
      const stopSpy = jest.spyOn(game, "stop");

      const promise = game.start();

      jest.advanceTimersByTime(game.hideDelay);
      await promise;

      expect(stopSpy).toHaveBeenCalledTimes(1);
      stopSpy.mockRestore();
    });
  });
  describe("Game Loop ShowDelay Logic", () => {
    beforeEach(() => {
      jest.useFakeTimers();
      game.createBoard();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    test("НЕ вызывает showDelay на последней итерации", async () => {
      game.iterations = 2;
      const delaySpy = jest.spyOn(game, "delay");

      const startPromise = game.start();

      // Первая итерация: addImage -> hideDelay -> removeImages -> showDelay
      jest.advanceTimersByTime(game.hideDelay);
      await Promise.resolve();

      jest.advanceTimersByTime(game.showDelay); // showDelay должен быть здесь
      await Promise.resolve();

      // Вторая итерация: addImage -> hideDelay -> removeImages -> НЕТ showDelay
      jest.advanceTimersByTime(game.hideDelay);
      await Promise.resolve();

      await startPromise;

      expect(delaySpy).toHaveBeenCalledTimes(3);

      // Проверяем последовательность вызовов
      expect(delaySpy).toHaveBeenNthCalledWith(1, game.hideDelay);
      expect(delaySpy).toHaveBeenNthCalledWith(2, game.showDelay);
      expect(delaySpy).toHaveBeenNthCalledWith(3, game.hideDelay);

      delaySpy.mockRestore();
    });

    test("при одной итерации showDelay не вызывается вообще", async () => {
      game.iterations = 1;
      const delaySpy = jest.spyOn(game, "delay");

      const startPromise = game.start();

      jest.advanceTimersByTime(game.hideDelay);
      await Promise.resolve();

      await startPromise;

      expect(delaySpy).toHaveBeenCalledTimes(1);
      expect(delaySpy).toHaveBeenCalledWith(game.hideDelay);

      delaySpy.mockRestore();
    });

    test("при трех итерациях showDelay вызывается два раза", async () => {
      game.iterations = 3;
      const delaySpy = jest.spyOn(game, "delay");

      const startPromise = game.start();

      // Итерация 1: hideDelay -> showDelay
      jest.advanceTimersByTime(game.hideDelay);
      await Promise.resolve();
      jest.advanceTimersByTime(game.showDelay);
      await Promise.resolve();

      // Итерация 2: hideDelay -> showDelay
      jest.advanceTimersByTime(game.hideDelay);
      await Promise.resolve();
      jest.advanceTimersByTime(game.showDelay);
      await Promise.resolve();

      // Итерация 3: hideDelay -> НЕТ showDelay
      jest.advanceTimersByTime(game.hideDelay);
      await Promise.resolve();

      await startPromise;

      expect(delaySpy).toHaveBeenCalledTimes(5);

      delaySpy.mockRestore();
    });
  });

  describe("getRandomIndex", () => {
    test("цикл выполняется при совпадении индексов", () => {
      const obj = {
        cells: [1, 2],
        lastRandomIndex: 0,
        getRandomIndex: game.getRandomIndex,
      };

      const mathRandomSpy = jest
        .spyOn(Math, "random")
        .mockReturnValueOnce(0.1)
        .mockReturnValueOnce(0.6);
      const result = obj.getRandomIndex();

      expect(result).toBe(1);
      expect(mathRandomSpy).toHaveBeenCalledTimes(2);

      mathRandomSpy.mockRestore();
    });
  });
});
