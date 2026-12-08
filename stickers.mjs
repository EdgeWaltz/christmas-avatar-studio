export const stickerSpecs = {
  hat: ['经典圣诞帽', .55, .5, .24, -12],
  antlers: ['驯鹿角', .6, .5, .23, 0],
  scarf: ['针织围巾', .62, .5, .77, 0],
  holly: ['冬青果', .27, .73, .29, 10],
  snow: ['雪花', .29, .79, .68, 0],
  bow: ['红丝带', .37, .44, .76, -8],
};

function shape(ctx, path, fill, stroke = null, width = 4) {
  const drawing = new Path2D(path);
  ctx.fillStyle = fill;
  ctx.fill(drawing);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.stroke(drawing);
  }
}

function oval(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
}

const art = {
  hat(ctx) {
    shape(ctx, 'M38 163 C55 126 68 72 104 51 C145 26 193 11 224 36 C242 52 251 79 259 112 L242 124 C229 105 213 87 189 91 L213 159 Z', '#d2443b', '#742b2e', 5);
    shape(ctx, 'M56 151 C89 87 122 65 167 53 C196 45 216 46 231 65 C213 47 183 70 178 94 C173 116 189 145 202 159 Z', '#b63332');
    shape(ctx, 'M65 118 C85 87 110 71 141 63 C121 77 103 91 85 117 Z', '#ef6451');
    shape(ctx, 'M34 147 C72 137 164 136 203 145 C221 149 231 158 227 180 C225 197 215 198 201 197 C150 190 90 189 35 200 C14 204 8 188 12 170 C14 156 20 151 34 147 Z', '#fffae9', '#806456', 4);
    shape(ctx, 'M17 176 C38 186 153 168 224 177 L221 187 C219 194 205 193 201 193 C140 187 89 187 35 197 C22 199 14 187 17 176 Z', '#e9d8c6');
    oval(ctx, 255, 122, 27, 27, '#806456');
    oval(ctx, 255, 121, 23, 23, '#fffae9');
    oval(ctx, 261, 130, 14, 10, '#efe3ce');
  },
  antlers(ctx) {
    for (const mirror of [false, true]) {
      ctx.save();
      if (mirror) { ctx.translate(300, 0); ctx.scale(-1, 1); }
      shape(ctx, 'M111 164 C95 141 79 124 62 120 C33 114 19 95 16 74 C14 61 28 58 33 70 C40 89 48 94 60 93 C51 78 49 50 56 33 C62 21 77 25 75 39 C72 55 75 66 83 76 C92 67 97 53 96 43 C96 30 111 29 115 41 C119 62 106 82 95 91 C99 110 112 126 127 147 L136 164 Z', '#bb7650', '#70442f');
      shape(ctx, 'M97 166 C78 147 50 141 35 150 C40 172 61 189 94 177 Z', '#ac6347', '#70442f');
      shape(ctx, 'M78 171 C64 157 53 156 45 156 C53 171 65 175 78 171 Z', '#eda994');
      ctx.restore();
    }
    shape(ctx, 'M92 172 C118 149 179 147 208 173 L203 185 C174 168 125 168 97 186 Z', '#ad3831', '#703a31');
    oval(ctx, 151, 169, 10, 10, '#edbb51');
  },
  scarf(ctx) {
    shape(ctx, 'M149 99 L193 93 L225 190 L211 199 L203 190 L194 203 L184 194 L172 201 Z', '#bb302d', '#742d31');
    shape(ctx, 'M164 122 L204 116 L210 137 L170 145 Z M176 164 L216 155 L222 176 L181 187 Z', '#f7d99a');
    shape(ctx, 'M47 46 C60 39 84 64 145 69 C205 72 232 45 250 51 C268 58 266 91 250 105 C200 139 96 133 49 100 C32 88 27 58 47 46 Z', '#d8443b', '#742d31');
    shape(ctx, 'M38 63 C73 96 194 117 260 64 L260 77 C200 128 85 114 38 77 Z', '#f3d194');
    shape(ctx, 'M146 87 C152 75 171 74 179 81 C188 90 190 112 181 123 C171 132 151 129 144 118 C140 112 141 93 146 87 Z', '#c63335', '#742d31');
  },
  holly(ctx) {
    shape(ctx, 'M147 161 C127 111 115 87 47 54 C48 73 30 85 14 88 C38 98 42 115 35 131 C56 131 72 145 69 164 C97 149 121 166 147 161 Z', '#3e8157', '#25503a');
    shape(ctx, 'M139 154 C147 116 164 74 222 38 C221 55 240 61 258 63 C242 78 247 89 267 100 C241 109 226 123 231 142 C203 136 176 162 139 154 Z', '#5b9865', '#25503a');
    shape(ctx, 'M137 151 L51 87 L138 145 L218 74 L145 153 Z', '#b0bc63');
    for (const [x,y] of [[145,131],[126,157],[163,159]]) {
      oval(ctx, x, y, 21, 21, '#823534');
      oval(ctx, x, y - 1, 18, 17, '#cf4842');
      oval(ctx, x - 5, y - 7, 5, 4, '#ff9b81');
    }
  },
  snow(ctx) {
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.translate(150, 105); ctx.rotate(i * Math.PI / 3);
      const branch = new Path2D('M0 2 L0 -84 M0 -60 L-18 -74 M0 -60 L18 -74 M0 -35 L-20 -52 M0 -35 L20 -52');
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = '#4f7881'; ctx.lineWidth = 10; ctx.stroke(branch);
      ctx.strokeStyle = '#f4fbf6'; ctx.lineWidth = 6; ctx.stroke(branch);
      ctx.restore();
    }
    oval(ctx, 150, 105, 10, 10, '#eef8f3');
    oval(ctx, 87, 48, 4, 4, '#eef8f3');
    oval(ctx, 227, 146, 5, 5, '#eef8f3');
  },
  bow(ctx) {
    shape(ctx, 'M133 98 C104 129 89 160 91 193 L112 178 L132 191 C126 160 138 133 157 113 Z M153 109 C174 128 196 156 200 185 L214 166 L238 170 C226 140 205 114 173 94 Z', '#ac3332', '#762c32');
    shape(ctx, 'M149 91 C118 62 67 34 46 51 C35 62 36 106 49 119 C67 136 113 126 149 107 C184 129 234 131 250 115 C261 102 266 64 249 51 C229 36 177 66 149 91 Z', '#cf4242', '#762c32', 5);
    shape(ctx, 'M61 104 C85 101 111 97 142 99 C107 107 84 119 61 104 Z M157 100 C192 92 215 96 239 105 C219 116 185 111 157 100 Z', '#9e2d37');
    shape(ctx, 'M53 70 C65 52 92 68 112 80 C81 75 66 69 53 70 Z M187 79 C211 62 234 55 246 68 C228 68 210 74 187 79 Z', '#f87964');
    shape(ctx, 'M140 81 C150 77 163 80 167 88 C171 99 169 114 162 120 C154 126 140 123 134 118 C127 111 127 88 140 81 Z', '#da5149', '#762c32');
  },
};

export function createStickers() {
  return Object.fromEntries(Object.entries(art).map(([name, draw]) => {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 420;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    draw(ctx);
    return [name, { canvas, url: canvas.toDataURL() }];
  }));
}