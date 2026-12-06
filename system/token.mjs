export class UndergroundToken extends foundry.canvas.placeables.Token {
  
  _drawBar(number, bar, data) {
    const val = Number(data.value);
    const pct = Math.clamp(val, 0, data.max) / data.max;

    // Determine sizing
    const { width, height } = this.document.getSize();
    const s = canvas.dimensions.uiScale;
    const bw = width;
    const bh = 8 * (this.document.height >= 2 ? 1.5 : 1) * s;

    // Determine the color to use
    let color = number === 0 ?
      Color.fromRGB([(0.5+(pct/2)), 1-pct, 0]) :
      Color.fromRGB([(0.5 * (1-pct)), (0.7 * (1-pct)), (1-(pct/2))]);
    const bgColor = foundry.utils.Color.fromString("#333333");

    // Draw the bar
    const widthUnit = bw * pct;
    bar.clear().lineStyle(s, 0x000000, 1.0);
    bar.beginFill(bgColor, 0.5).drawRect(0, 0, bw, bh, 2 * s);
    bar.beginFill(color, 1.0).drawRect(0, 0, widthUnit, bh, 2 * s);

    // Set position
    const posY = number === 0 ? height - bh : 0;
    bar.position.set(0, posY);
    return true;
  }
}