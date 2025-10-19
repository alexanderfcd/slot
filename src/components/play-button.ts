import { Sprite } from "pixi.js";

import { Base } from "../lib/base";
import { GameAssets } from "../assets";

export class PlayButton extends Base {
  button!: InstanceType<typeof Sprite>;
  assets!: InstanceType<typeof GameAssets>;

  constructor() {
    super();
  }

  private enabled: boolean = false;

  enable() {
    this.enabled = true;
    this.button.texture = this.assets.assets["play"];
    this.button.cursor = "pointer";
  }

  disable() {
    this.enabled = false;
    this.button.texture = this.assets.assets["playDisabled"];
    this.button.cursor = "not-allowed";
  }

  async init() {
    this.assets = new GameAssets();
    await this.assets.promise();
    this.button = new Sprite(this.assets.assets["play"]);
    this.disable();

    this.button.cursor = "pointer";
    this.button.width = 80;
    this.button.height = 80;

    this.button.interactive = true;

    this.button.on("pointertap", () => {
      if (this.enabled) {
        this.dispatch("click");
      }
    });
  }
}
