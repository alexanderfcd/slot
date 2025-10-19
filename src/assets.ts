import { Assets } from "pixi.js";
import { Base } from "./lib/base";

import { sound, SoundMap } from "@pixi/sound";

const assetsDir = `../assets`;
const assetsImgDir = `${assetsDir}/img`;
const assetsAudioDir = `${assetsDir}/sounds`;

let singleton: InstanceType<typeof GameAssets>;

export class GameAssets extends Base {
  assets: any;
  symbols: any;
  sounds!: SoundMap;
  loading: boolean = true;

  constructor() {
    super();
    if (singleton) {
      return singleton;
    } else {
      singleton = this;
    }
    this.load();
  }

  promise(): Promise<InstanceType<typeof GameAssets>> {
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

  async loadSoundFX() {
    this.sounds = await sound.add({
      win1: `${assetsAudioDir}/win1.mp3`,
      win2: `${assetsAudioDir}/win2.mp3`,
      spin: `${assetsAudioDir}/rotate2.mp3`,
    });

    console.log(this.sounds);
  }

  private async loadSymbols() {
    this.symbols = await Assets.load([
      {
        alias: "SYM1",
        src: `${assetsImgDir}/SYM01.png`,
      },
      {
        alias: "SYM2",
        src: `${assetsImgDir}/SYM02.png`,
      },
      {
        alias: "SYM3",
        src: `${assetsImgDir}/SYM03.png`,
      },
      {
        alias: "SYM4",
        src: `${assetsImgDir}/SYM04.png`,
      },
      {
        alias: "SYM5",
        src: `${assetsImgDir}/SYM05.png`,
      },
      {
        alias: "SYM6",
        src: `${assetsImgDir}/SYM06.png`,
      },
    ]);
  }
  private async loadImages() {
    this.assets = await Assets.load([
      {
        alias: "playDisabled",
        src: `${assetsImgDir}/PLAY_DISABLED.png`,
      },
      {
        alias: "play",
        src: `${assetsImgDir}/PLAY.png`,
      },
      {
        alias: "reel",
        src: `${assetsImgDir}/REEL.png`,
      },
      {
        alias: "winbg",
        src: `${assetsImgDir}/WIN_BG.png`,
      },
      {
        alias: "bg",
        src: `${assetsImgDir}/bg.webp`,
      },
    ]);
  }

  async load() {
    await this.loadImages();
    this.dispatch("progress", 30);
    await this.loadSymbols();
    this.dispatch("progress", 60);
    await this.loadSoundFX();
    this.dispatch("progress", 100);

    this.loading = false;
    this.dispatch("ready");
  }
}
