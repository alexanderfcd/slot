import { Application, Container } from "pixi.js/lib";
import { SlotGame } from "./game";
import { CreateContext } from "./lib/context";
import { ReelsSymbolsService } from "./const/reels";

export interface GameState {
  ballance: number;
  spinning: boolean;
  disabled: boolean;
}

export interface GameConfig {
  pricePerSpin: number;
  spinningTime: number;
}

export interface SlotGameInterface {
  reel: InstanceType<typeof Container>;
  context: InstanceType<typeof CreateContext>;
  app: InstanceType<typeof Application>;
  reelsSymbolsService: InstanceType<typeof ReelsSymbolsService>;
  config: GameConfig;
  assets: any;
  target: HTMLElement;

  spin: () => InstanceType<typeof SlotGame>;
  init: () => Promise<InstanceType<typeof SlotGame>>;
  mount: (target: HTMLElement) => Promise<InstanceType<typeof SlotGame>>;
}
