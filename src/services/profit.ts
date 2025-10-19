import { Sprite } from "pixi.js/lib";

export class ProfitService {
  private getProfitMap(result: Sprite[]): { [key: string]: number } {
    const map: { [key: string]: number } = {};
    result.forEach((item: InstanceType<typeof Sprite>) => {
      const key = item.texture!.label!;
      if (!map[key]) {
        map[key] = 1;
      } else {
        map[key]++;
      }
    });
    return map;
  }
  getProfit(result: Sprite[], pricePerSpin: number) {
    const map: { [key: string]: number } = this.getProfitMap(result);
    let max = 0;
    for (let i in map) {
      if (map[i] > max) {
        max = map[i];
      }
    }

    const winMap: { [key: number]: number } = {
      0: 0,
      1: 0,
      2: 2,
      3: 3,
    };
    const profit: number = winMap[max] * pricePerSpin;

    return {
      profit,
      type: max,
    };
  }
}
