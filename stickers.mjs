export const stickerSpecs = {
  hat: ['经典圣诞帽', .52, .53, .21, -12],
  antlers: ['驯鹿角', .54, .5, .24, 0],
  scarf: ['针织围巾', .53, .5, .78, 0],
  holly: ['冬青果', .24, .73, .29, 10],
  snow: ['雪花', .23, .79, .68, 0],
  bow: ['红丝带', .32, .44, .76, -8],
};

// Each rectangle isolates one illustration on the transparent sticker sheet.
const crops = {
  hat: [8, 74, 508, 397],
  antlers: [516, 19, 505, 470],
  scarf: [1028, 60, 504, 451],
  holly: [20, 585, 474, 352],
  snow: [548, 516, 439, 483],
  bow: [1018, 569, 513, 416],
};

export async function createStickers() {
  const sheet = new Image();
  sheet.src = new URL('./assets/christmas-stickers.png', import.meta.url).href;
  await sheet.decode();
  return Object.fromEntries(Object.entries(crops).map(([name, [x, y, width, height]]) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').drawImage(sheet, x, y, width, height, 0, 0, width, height);
    return [name, { canvas, url: canvas.toDataURL() }];
  }));
}