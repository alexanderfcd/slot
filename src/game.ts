import gsap from "gsap";
import { GameAssets } from "./assets";
import { Reel, ReelsSymbolsService } from "./const/reels";
import { CreateContext } from "./lib/context";
import { PlayButton } from "./components/play-button";
import { GameConfig, GameState, SlotGameInterface } from "./types";
import { Application, Container, Graphics, Sprite } from "pixi.js";
import { GlowFilter } from "pixi-filters";

import { GameInfoText } from "./components/game-info-text";
import { WinDisplay } from "./components/win";
import { ProfitService } from "./services/profit";

const DefaultGameConfig: GameConfig = {
  pricePerSpin: 1,
  spinningTime: 3,
};

const DefaulGameState: GameState = {
  ballance: 100,
  spinning: false,
  disabled: false,
};

const reelInnerHeight = 300;

export class SlotGame implements SlotGameInterface {
  reel!: InstanceType<typeof Container>;
  assets!: InstanceType<typeof GameAssets>;
  playButton!: InstanceType<typeof PlayButton>;
  context: InstanceType<typeof CreateContext>;
  reelsSymbolsService!: InstanceType<typeof ReelsSymbolsService>;
  profitService!: InstanceType<typeof ProfitService>;
  config: GameConfig;
  pictures: any;
  symbols: any;
  sounds: any;
  target!: HTMLElement;
  currentAnimation!: any;

  winDisplay!: InstanceType<typeof WinDisplay>;

  app!: InstanceType<typeof Application>;

  private reelSymbols: InstanceType<typeof Sprite>[] = [];
  private currentSpinningTarget: number = 0;

  constructor(
    config: GameConfig = DefaultGameConfig,
    gameState: GameState = DefaulGameState
  ) {
    this.config = config;
    this.context = new CreateContext(gameState);
    this.profitService = new ProfitService();
    this.init();
  }

  winSound(profit: number) {
    let winSound;

    if (profit === 2) {
      winSound = "win1";
    } else if (profit === 3) {
      winSound = "win2";
    }

    if (winSound) {
      this.sounds[winSound].play();
    }
  }

  afterSpin() {
    this.sounds["spin"].stop();
    this.currentAnimation = null;
    const result = this.getVisibleSymbols();

    const profit = this.getProfit(result);
    if (profit.profit > 1) {
      const winners: { [key: string]: Sprite[] } = {};
      result.forEach((itm) => {
        const label = itm.texture.label;
        if (!winners[label!]) {
          winners[label!] = [];
        }
        winners[label!].push(itm);
      });

      for (let label in winners) {
        if (winners[label].length > 1) {
          winners[label].forEach((node) => {
            const filter = new GlowFilter();

            filter.innerStrength = 2;
            filter.outerStrength = 2;
            filter.color = "#ffc403ff";

            node.filters = [filter];

            setTimeout(() => {
              node.filters = [];
            }, 2000);
          });
        }
      }
    }

    this.winSound(profit.type);

    this.context.add({
      disabled: false,
      ballance: profit.profit + this.context.getState().ballance,
    });
    this.winDisplay.setProfit(profit.profit);
    this.hoistBottomSymbols();
  }

  private hoistBottomSymbols(last?: Sprite) {
    last = last || (this.reel.children.at(-1) as Sprite);

    const symbol = this.reel.children[0] as Sprite;

    const calc = this.reel.y + symbol.y;

    const overflows = calc > reelInnerHeight;

    if (overflows) {
      const a = symbol.y;
      symbol.y = last!.y - 125;

      last = symbol;
      this.reel.setChildIndex(symbol, this.reelSymbols.length - 1);
      this.hoistBottomSymbols(last);
    }
  }

  fastForward() {
    if (this.currentAnimation) {
      this.sounds["spin"].stop();
      gsap.killTweensOf(this.reel);

      this.currentAnimation = gsap
        .to(this.reel, {
          duration: 0.1,
          y: this.currentSpinningTarget,
          ease: "power3.out",
        })
        .then(() => {
          this.afterSpin();
        });
    }
  }

  spin() {
    let state = this.context.getState();

    if (state.disabled) {
      return this;
    }
    this.sounds["spin"].play();

    this.context.add({
      ballance: state.ballance - this.config.pricePerSpin,
      disabled: true,
    });

    this.currentSpinningTarget =
      this.reel.y + Math.floor(Math.random() * (25 - 5) + 5) * 125;

    this.currentAnimation = gsap
      .to(this.reel, {
        duration: this.config.spinningTime,
        y: this.currentSpinningTarget,
        ease: "power4.out",
      })
      .then(() => {
        this.afterSpin();
      });

    return this;
  }

  getProfit(result: Sprite[]) {
    return this.profitService.getProfit(result, this.config.pricePerSpin);
  }

  getVisibleSymbols() {
    const visibleSymbols = [];

    for (let i = 0; i < this.reelSymbols.length; i++) {
      const symbol = this.reelSymbols[i];
      const calc = this.reel.y + symbol.y;

      if (calc >= 0 && calc < reelInnerHeight) {
        visibleSymbols.push(symbol);
      }
    }

    return visibleSymbols;
  }

  private reelSymbol(sym: Reel, x: number, y: number): Sprite {
    const sprite = new Sprite(this.symbols[sym]);
    sprite.x = x;
    sprite.y = y;
    sprite.width = 120;
    sprite.height = 120;
    this.reel.addChild(sprite);
    this.reelSymbols.push(sprite);
    return sprite;
  }
  private reelBuild() {
    const container = new Container({
      height: 500,
      y: 0,
    });
    this.reel = new Container();
    const bg = new Sprite(this.pictures.reel);
    bg.alpha = 0.7;
    bg.height = 400;
    container.addChild(bg);
    container.height = 400;
    let y = 136 * 2;
    const all = this.reelsSymbolsService.getSymbols();
    for (let sym of all) {
      this.reelSymbol(sym, 10, y);
      y -= 125;
    }
    container.addChild(this.reel);
    return container;
  }
  private reelInit() {
    const container = new Container({
      x: 0,
      y: this.target.offsetHeight / 5,
      width: this.app.canvas.width,
    });

    const reel = this.reelBuild();
    container.addChild(reel);

    reel.y = 0;

    reel.x = this.app.canvas.width / 2 - reel.width / 2;

    const mask = new Graphics();
    const maskPadding = 6;

    mask.rect(
      this.app.canvas.width / 2 - 100 / 2 - maskPadding - 50,
      container.y + maskPadding,
      190 - 2 * maskPadding,
      400 - 2 * maskPadding
    );
    mask.fill("blue");

    this.app.stage.addChild(container);

    this.app.stage.addChild(mask);

    this.reel.mask = mask;
  }

  private preload() {
    return new Promise((resolve) => {
      if (this.assets.loading) {
        const overlay = new Graphics();
        overlay.rect(0, 0, this.app.canvas.width, this.app.canvas.height);
        overlay.fill("#ffffff97");
        overlay.visible = true;
        overlay.alpha = 0.5;

        const progress = new Graphics();
        progress.rect(0, this.app.canvas.height / 2, 22, 12);
        progress.fill("#ff9100ff");
        progress.visible = true;

        const progressBar = new Graphics();
        progressBar.rect(
          0,
          this.app.canvas.height / 2,
          this.app.canvas.width,
          12
        );
        progressBar.fill("#0e000bff");
        progressBar.visible = true;

        this.assets.on("ready", (percent) => {
          setTimeout(() => {
            overlay.visible = false;
            progress.visible = false;
            resolve(this);
          }, 500);
        });
        this.assets.on("progress", (percent) => {
          //progress.width = (percent / 100) * this.app.canvas.width;

          gsap.to(progress, {
            duration: 0.2,
            width: (percent / 100) * this.app.canvas.width,
            ease: "power2.out",
          });
        });

        this.app.stage.addChild(overlay);
        progressBar.addChild(progress);
        this.app.stage.addChild(progressBar);
      } else {
        resolve(this);
      }
    });
  }

  async mount(target: Element) {
    this.target = target as HTMLElement;

    await this.app.init({
      resizeTo: this.target,
    });

    target.appendChild(this.app.canvas);

    const container = new Container({
      x: this.target.offsetWidth / 2,
      y: this.target.offsetHeight / 2,
    });
    this.app.stage.addChild(container);

    const ctx = this.context.getState();

    this.assets = new GameAssets();

    // skip the promise to preload function which tracks the loading of the assets
    this.assets.promise();
    await this.preload();

    this.pictures = this.assets.assets;
    this.symbols = this.assets.symbols;
    this.sounds = this.assets.sounds;
    const gameBackground = new Sprite(this.pictures.bg);

    this.app.stage.addChild(gameBackground);

    const ballanceNode = new GameInfoText(`Ballance: ${ctx.ballance}`);

    this.context.subscribe((data: GameState) => {
      ballanceNode.setText(`Ballance: ${data.ballance}`);
      if (data.ballance < this.config.pricePerSpin) {
        this.playButton.disable();
      } else {
        this.playButton.enable();
      }
    });

    this.app.stage.addChild(ballanceNode.node());

    await this.initPlayButton();

    this.winDisplay = new WinDisplay();
    await this.winDisplay.promise();

    this.winDisplay.node().x =
      this.target.offsetWidth - this.winDisplay.node().width - 20;

    this.app.stage.addChild(this.winDisplay.node());

    this.winDisplay.node().y = 20;

    this.reelInit();

    return this;
  }

  private async initPlayButton() {
    this.playButton = new PlayButton();
    await this.playButton.init();
    this.playButton.button.x =
      this.target.offsetWidth / 2 - this.playButton.button.width / 2;
    this.playButton.button.y =
      this.target.offsetHeight - this.playButton.button.height - 40;
    const ctx = this.context.getState();

    this.playButton.on("click", () => {
      if (this.currentAnimation) {
        this.fastForward();
      } else {
        this.spin();
      }
    });
    if (ctx.ballance > 0) {
      this.playButton.enable();
    }
    this.app.stage.addChild(this.playButton.button);
  }

  async init() {
    this.app = new Application({
      autoDensity: true,
      resolution: window.devicePixelRatio,
    });

    this.reelsSymbolsService = new ReelsSymbolsService();

    return this;
  }
}
