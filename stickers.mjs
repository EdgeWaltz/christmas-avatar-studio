export const stickerSpecs = {
  hat: ['经典圣诞帽', .50, .53, .22, -12],
  antlers: ['驯鹿角', .54, .5, .24, 0],
  scarf: ['针织围巾', .53, .5, .78, 0],
  holly: ['冬青果', .24, .73, .29, 10],
  snow: ['雪花', .23, .79, .68, 0],
  bow: ['红丝带', .32, .44, .76, -8],
};

// Each rectangle isolates one illustration on the transparent sticker sheet.
const crops = {
  hat: [25, 69, 477, 406],
  antlers: [531, 51, 474, 423],
  scarf: [1036, 85, 481, 395],
  holly: [19, 581, 473, 406],
  snow: [556, 542, 423, 450],
  bow: [1019, 563, 500, 417],
};

export async function createStickers() {
  const sheet = new Image();
  sheet.src = new URL('./assets/christmas-stickers.png?v=4', import.meta.url).href;
  await sheet.decode();
  return Object.fromEntries(Object.entries(crops).map(([name, [x, y, width, height]]) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').drawImage(sheet, x, y, width, height, 0, 0, width, height);
    return [name, { canvas, url: canvas.toDataURL() }];
  }));
}