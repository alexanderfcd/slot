import { Container, Sprite, Text, TextStyle, TextStyleOptions } from "pixi.js";
import { GameInfoText } from "./game-info-text";
import { GameAssets } from "../assets";
import { Base } from "../lib/base";

export class WinDisplay extends Base {
  private containerInstance!: InstanceType<typeof Container>;
  private text!: InstanceType<typeof GameInfoText>;
  loading: boolean = true;
  constructor() {
    super();
    this.build();
  }

  promise() {
    return new Promise((resolve) => {
      if (!this.loading) {
        resolve(this);
      } else {
        this.on("ready", () => {
          resolve(this);
        });
      }
    });
  }

  node() {
    return this.containerInstance;
  }

  setProfit(profit: number = 0) {
    this.text.setText(` ${profit}`);
    this.text.node().x =
      this.containerInstance.width / 2 -
      this.text.node().getBounds().width / 2 -
      4;
  }

  build() {
    this.containerInstance = new Container();

    const label = new GameInfoText("WIN", {
      fontSize: 30,
    });

    const fontSize = 50;

    this.text = new GameInfoText("", {
      fill: "#fa4d09ff",
      fontSize: fontSize,
    });

    label.node().y = 10;

    const assets = new GameAssets();
    assets.promise().then(() => {
      const bg = new Sprite(assets.assets.winbg);
      this.containerInstance.addChild(bg);
      this.containerInstance.addChild(label.node());
      this.containerInstance.addChild(this.text.node());
      this.containerInstance.width = 128;
      this.containerInstance.height = 128;
      label.node().x =
        this.containerInstance.width / 2 - label.node().getBounds().width / 2;
      this.text.node().y = this.containerInstance.height - fontSize - 15;

      this.setProfit();
      this.dispatch("ready");
    });
  }
}
