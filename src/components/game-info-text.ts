import { Text, TextStyle, TextStyleOptions } from "pixi.js";

const defaultStyles: Partial<TextStyleOptions> = {
  fontFamily: "Segoe ui, sans-serif",
  fontSize: 36,
  fontStyle: "normal",
  fontWeight: "bold",
  fill: "#fad609ff",

  stroke: {
    color: "#4a1850",
    width: 1,
  },

  wordWrap: true,
  wordWrapWidth: 440,
};

export class GameInfoText {
  private textInstance!: InstanceType<typeof Text>;
  private styles: Partial<TextStyleOptions>;
  constructor(text: string = ``, styles: Partial<TextStyleOptions> = {}) {
    this.styles = Object.assign({}, defaultStyles, styles);
    this.build();
    styles;
    this.setText(text);
  }

  node() {
    return this.textInstance;
  }

  setText(text: string = ``) {
    this.textInstance.text = text;
  }

  build() {
    this.textInstance = new Text({
      style: new TextStyle(this.styles),
    });

    this.textInstance.x = 20;
    this.textInstance.y = 20;
  }
}
