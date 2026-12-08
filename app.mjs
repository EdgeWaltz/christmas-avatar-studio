import { createStickers, stickerSpecs } from './stickers.mjs?v=3';

const byId = id => document.getElementById(id);
const portrait = byId('portrait');
const demoSrc = portrait.src;
const drop = byId('drop');
const frame = byId('frame');
const photo = byId('photo');
const layers = byId('layers');
const file = byId('file');
const size = byId('size');
const angle = byId('angle');
const status = byId('status');
const shelf = byId('stickers');
const adjust = document.querySelector('.adjust');
const mobile = matchMedia('(max-width: 770px)');
const picker = byId('layer-picker');
const art = await createStickers().catch(error => {
  status.textContent = '饰品加载失败，请刷新页面重试。';
  throw error;
});
const hint = '拖动照片上的装饰可调整位置。';
const items = [];
let selected = null;
let source = portrait;
let revision = 0;
let detector;
let comparing = false;
let dragging = null;
let finding = false;
let saving = false;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const tell = message => { status.textContent = message; };

function defaultPlacement(kind) {
  const [, scale, x, y, rotation] = stickerSpecs[kind];
  return { x, y, scale, rotation };
}

export function hatPlacement(box, width, height, eyes = []) {
  const smallSide = Math.min(width, height);
  const scale = clamp(box.width * 1.54 / smallSide, .06, 2.5);
  const left = eyes[0];
  const right = eyes[1];
  const tilt = left && right
    ? Math.atan2((right.y - left.y) * height, (right.x - left.x) * width) * 180 / Math.PI : 0;
  const yaw = tilt > 90 ? tilt - 180 : tilt < -90 ? tilt + 180 : tilt;
  return {
    x: clamp((box.originX + box.width * .59) / width, 0, 1),
    y: clamp((box.originY - box.height * .1 - scale * smallSide * .29) / height, 0, 1),
    scale,
    rotation: Math.round(clamp(yaw - 10, -55, 55)),
  };
}

function resizePhoto() {
  const ratio = (source.naturalWidth || 1) / (source.naturalHeight || 1);
  photo.style.aspectRatio = ratio;
  frame.style.setProperty('--photo-ratio', ratio);
  frame.style.setProperty('--frame-width', (Math.min(460, ratio * 336) + 16) + 'px');
  for (const item of items) position(item);
}

function placeAdjustment() {
  (mobile.matches ? drop : shelf).after(adjust);
}

function showMobileAdjustment() {
  if (!mobile.matches) return;
  if (photo.getBoundingClientRect().top < 8 || adjust.getBoundingClientRect().bottom > window.innerHeight) {
    drop.scrollIntoView({ block: 'start' });
  }
}

function position(item) {
  const ratio = (source.naturalWidth || 1) / (source.naturalHeight || 1);
  item.el.style.left = item.x * 100 + '%';
  item.el.style.top = item.y * 100 + '%';
  item.el.style.width = item.scale * Math.min(1, 1 / ratio) * 100 + '%';
  item.el.style.setProperty('--angle', item.rotation + 'deg');
}

function updatePicker() {
  const placeholder = new Option('没有饰品');
  placeholder.disabled = true;
  picker.replaceChildren(placeholder, ...items.map((item, index) => (
    new Option((index + 1) + '. ' + stickerSpecs[item.kind][0])
  )));
}

function refresh() {
  picker.disabled = !items.length;
  picker.selectedIndex = items.indexOf(selected) + 1;
  byId('compare').setAttribute('aria-pressed', comparing);
  byId('compare').lastChild.textContent = comparing ? ' 查看装饰' : ' 查看原图';
  layers.hidden = comparing;
  for (const item of items) item.el.setAttribute('aria-pressed', item === selected);
  for (const button of shelf.children) button.setAttribute('aria-pressed', button.dataset.kind === selected?.kind);
  byId('clear').disabled = !items.length;
  byId('compare').disabled = !items.length;
  byId('remove').disabled = !selected;
  size.disabled = angle.disabled = !selected || comparing;
  byId('auto').disabled = finding;
  byId('save').disabled = saving;
  if (selected) {
    size.value = Math.round(selected.scale * 100);
    angle.value = selected.rotation;
  }
  byId('size-value').value = selected ? size.value + '%' : '—';
  byId('angle-value').value = selected ? angle.value + '°' : '—';
}

function removeSelected() {
  if (!selected) return;
  const index = items.indexOf(selected);
  selected.el.remove();
  items.splice(index, 1);
  selected = items[Math.min(index, items.length - 1)] ?? null;
  comparing = false;
  updatePicker();
  refresh();
  tell('已删除选中的饰品。');
}

function clear() {
  items.length = 0;
  layers.replaceChildren();
  selected = null;
  comparing = false;
  updatePicker();
  refresh();
}

function add(kind, placement = defaultPlacement(kind)) {
  if (items.length >= 32) {
    tell('最多可添加 32 个装饰，请先移除一个。');
    return null;
  }
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'layer';
  el.setAttribute('aria-label', stickerSpecs[kind][0] + '，可用方向键移动');
  const img = new Image();
  img.alt = '';
  img.draggable = false;
  img.src = art[kind].url;
  el.append(img);
  layers.append(el);
  const item = { kind, ...placement, el };
  items.push(item);
  updatePicker();
  el.addEventListener('click', () => {
    selected = item;
    refresh();
  });
  el.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    selected = item;
    dragging = { id: event.pointerId, item, x: item.x, y: item.y, px: event.clientX, py: event.clientY };
    el.setPointerCapture(event.pointerId);
    refresh();
  });
  el.addEventListener('pointermove', event => {
    if (dragging?.id !== event.pointerId || dragging.item !== item) return;
    const bounds = photo.getBoundingClientRect();
    item.x = clamp(dragging.x + (event.clientX - dragging.px) / bounds.width, 0, 1);
    item.y = clamp(dragging.y + (event.clientY - dragging.py) / bounds.height, 0, 1);
    position(item);
  });
  el.addEventListener('lostpointercapture', () => { dragging = null; });
  el.addEventListener('keydown', event => {
    const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!delta && !['Delete', 'Backspace'].includes(event.key)) return;
    event.preventDefault();
    selected = item;
    if (!delta) {
      removeSelected();
      (selected?.el ?? shelf.firstElementChild).focus();
      return;
    }
    const step = event.shiftKey ? .03 : .008;
    item.x = clamp(item.x + delta[0] * step, 0, 1);
    item.y = clamp(item.y + delta[1] * step, 0, 1);
    position(item);
    refresh();
  });
  position(item);
  selected = item;
  comparing = false;
  refresh();
  return item;
}

for (const [kind, [label]] of Object.entries(stickerSpecs)) {
  const button = document.createElement('button');
  button.className = 'sticker';
  button.dataset.kind = kind;
  const img = new Image();
  img.src = art[kind].url;
  img.alt = '';
  button.append(img, document.createTextNode(label));
  button.addEventListener('click', () => {
    if (add(kind)) {
      tell(hint);
      showMobileAdjustment();
    }
  });
  shelf.append(button);
}

async function setPhoto(upload) {
  const request = ++revision;
  if (upload?.type && !upload.type.startsWith('image/')) {
    tell('请选择图片文件，例如 JPG、PNG 或 WebP。');
    return;
  }
  const url = upload ? URL.createObjectURL(upload) : demoSrc;
  const next = new Image();
  try {
    next.src = url;
    await next.decode();
    if (request !== revision) return;
    const previousUrl = source.src;
    source = next;
    portrait.src = url;
    if (previousUrl.startsWith('blob:')) URL.revokeObjectURL(previousUrl);
    resizePhoto();
    clear();
    byId('demo').hidden = !upload;
    byId('image-info').textContent = upload
      ? next.naturalWidth + ' × ' + next.naturalHeight + ' 像素'
      : '示例照片';
    if (!upload) add('hat');
    tell(upload ? '照片已就绪。可以自动戴帽，也可以挑选装饰。' : hint);
  } catch {
    if (request === revision) tell('浏览器无法读取这张照片，请试试 JPG、PNG 或 WebP。');
  } finally {
    if (upload && source !== next) URL.revokeObjectURL(url);
  }
}

async function loadDetector() {
  const base = new URL('./assets/vision/', import.meta.url);
  const { FaceDetector, FilesetResolver } = await import(new URL('vision_bundle.mjs', base));
  const wasm = await FilesetResolver.forVisionTasks(new URL('wasm', base).href);
  return FaceDetector.createFromOptions(wasm, {
    baseOptions: { modelAssetPath: new URL('face.tflite', base).href },
    runningMode: 'IMAGE',
    minDetectionConfidence: .5,
  });
}

async function autoHat() {
  const current = source;
  const request = revision;
  finding = true;
  refresh();
  tell('正在识别人脸…');
  try {
    await current.decode();
    detector ??= loadDetector().catch(error => { detector = null; throw error; });
    const model = await detector;
    if (current !== source || request !== revision) return;
    const width = current.naturalWidth;
    const height = current.naturalHeight;
    const input = document.createElement('canvas');
    const downscale = Math.min(1, 640 / Math.max(width, height));
    input.width = Math.max(1, Math.round(width * downscale));
    input.height = Math.max(1, Math.round(height * downscale));
    input.getContext('2d').drawImage(current, 0, 0, input.width, input.height);
    const faces = model.detect(input).detections;
    const face = faces.reduce((largest, face) => {
      const box = face.boundingBox;
      return !largest || box.width * box.height > largest.boundingBox.width * largest.boundingBox.height ? face : largest;
    }, null);
    if (!face) {
      tell('没找到清晰的人脸。点选圣诞帽，再拖到合适的位置。');
      return;
    }
    const placement = hatPlacement(face.boundingBox, input.width, input.height, face.keypoints);
    const hat = selected?.kind === 'hat' ? selected : items.findLast(item => item.kind === 'hat');
    if (hat) {
      Object.assign(hat, placement);
      position(hat);
      selected = hat;
      comparing = false;
    } else if (!add('hat', placement)) {
      return;
    }
    tell(faces.length > 1 ? '已给画面中最大的人脸戴帽，也可手动调整。' : '已自动戴帽，可以拖动或调整大小。');
    showMobileAdjustment();
  } catch {
    if (current === source && request === revision) tell('暂时无法识别人脸。你可以挑选装饰，手动调整。');
  } finally {
    finding = false;
    refresh();
  }
}

async function save() {
  saving = true;
  refresh();
  const image = source;
  const decorations = items.map(item => ({ ...item }));
  try {
    await image.decode();
    const output = document.createElement('canvas');
    const factor = Math.min(1, 4096 / Math.max(image.naturalWidth, image.naturalHeight));
    output.width = Math.max(1, Math.round(image.naturalWidth * factor));
    output.height = Math.max(1, Math.round(image.naturalHeight * factor));
    const ctx = output.getContext('2d');
    ctx.drawImage(image, 0, 0, output.width, output.height);
    for (const { kind, x, y, scale, rotation } of decorations) {
      const width = scale * Math.min(output.width, output.height);
      const sprite = art[kind].canvas;
      const height = width * sprite.height / sprite.width;
      ctx.save();
      ctx.translate(x * output.width, y * output.height);
      ctx.rotate(rotation * Math.PI / 180);
      ctx.drawImage(sprite, -width / 2, -height / 2, width, height);
      ctx.restore();
    }
    const blob = await new Promise(resolve => output.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('PNG encoding failed');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'christmas-avatar.png';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    tell('PNG 已生成，可以在浏览器下载列表查看。');
  } catch {
    tell('图片导出失败，请重试或换一张尺寸较小的照片。');
  } finally {
    saving = false;
    refresh();
  }
}

byId('upload').addEventListener('click', () => file.click());
byId('demo').addEventListener('click', () => setPhoto());
file.addEventListener('change', () => {
  if (file.files[0]) setPhoto(file.files[0]);
  file.value = '';
});
drop.addEventListener('dragover', event => {
  if (!event.dataTransfer.types.includes('Files')) return;
  event.preventDefault();
  drop.classList.add('drag-over');
});
drop.addEventListener('dragleave', event => {
  if (!drop.contains(event.relatedTarget)) drop.classList.remove('drag-over');
});
drop.addEventListener('drop', event => {
  event.preventDefault();
  drop.classList.remove('drag-over');
  if (event.dataTransfer.files[0]) setPhoto(event.dataTransfer.files[0]);
});
byId('compare').addEventListener('click', () => { comparing = !comparing; refresh(); });
byId('clear').addEventListener('click', () => { clear(); tell('已清空装饰。'); });
picker.addEventListener('change', () => {
  selected = items[picker.selectedIndex - 1] ?? null;
  comparing = false;
  refresh();
});
byId('remove').addEventListener('click', removeSelected);
byId('auto').addEventListener('click', autoHat);
byId('save').addEventListener('click', save);
size.addEventListener('input', () => {
  if (!selected) return;
  selected.scale = Number(size.value) / 100;
  position(selected);
  refresh();
});
angle.addEventListener('input', () => {
  if (!selected) return;
  selected.rotation = Number(angle.value);
  position(selected);
  refresh();
});
portrait.addEventListener('load', resizePhoto);
mobile.addEventListener('change', placeAdjustment);
placeAdjustment();
add('hat');
resizePhoto();