import { createIcon } from './icons.js';
import {
  computeAnchoredScrollPosition,
  computeFitScale,
  computeImageFocalRatio,
  computeSmartReadScale,
  isLongVerticalImage,
  shouldAutoOpenReadMode,
} from './long_image.js';
import { getAvailableLayouts } from './stitcher.js';
import { formatFilename } from './url.js';

const IS_ZH = typeof navigator !== 'undefined' && /^zh/i.test(navigator.language || '');

const TEXT = {
  stitch: IS_ZH ? '拼图' : 'Stitch',
  suggested: IS_ZH ? '检测到拼图' : 'Split Detected',
  partialSuggested: IS_ZH ? '局部拼图' : 'Partial Split',
  multiGroupSuffix: IS_ZH ? '组拼图' : 'Split Groups',
  singleSlide: IS_ZH ? '单图' : 'Single',
  original: IS_ZH ? '原图' : 'Orig',
  auto: IS_ZH ? '自动' : 'Auto',
  unshuffledBadge: IS_ZH ? '已自动复原顺序' : 'Auto Unshuffled',
  orderBtnTitle: IS_ZH ? '调整切片顺序' : 'Adjust tile order',
  orderHint: IS_ZH ? '点击两块交换:' : 'Swap two:',
  autoOrder: IS_ZH ? '自动排序' : 'Auto',
  resetOrder: IS_ZH ? '默认' : 'Reset',
  zoomTitle: IS_ZH ? '全屏放大预览' : 'Fullscreen preview',
  downloadTitle: IS_ZH ? '下载当前原图' : 'Download current image',
  copyTitle: IS_ZH ? '复制当前图片到剪贴板' : 'Copy current image to clipboard',
  settingsTitle: IS_ZH ? '设置' : 'Settings',
  prevItemTitle: IS_ZH ? '上一项' : 'Previous item',
  nextItemTitle: IS_ZH ? '下一项' : 'Next item',
  loading: IS_ZH ? '拼合中...' : 'Stitching...',
  lbRead: IS_ZH ? '阅读' : 'Read',
  lbReadTitle: IS_ZH ? '长图阅读模式（智能适宽 + 滚轮上下滚动）[R]' : 'Reading mode (smart width + wheel scroll) [R]',
  lbFit: IS_ZH ? '全览' : 'Fit',
  lbFitTitle: IS_ZH ? '适应窗口全览 [0]' : 'Fit whole image to screen [0]',
  lbActual: '1:1',
  lbActualTitle: IS_ZH ? '原始像素 1:1 [1]' : 'Actual pixels 1:1 [1]',
  lbZoomInTitle: IS_ZH ? '放大 [+]' : 'Zoom in [+]',
  lbZoomOutTitle: IS_ZH ? '缩小 [-]' : 'Zoom out [-]',
  lbBackToTop: IS_ZH ? '回顶部' : 'Top',
  lbLoadingImage: IS_ZH ? '加载原图中...' : 'Loading original...',
  lbDownload: IS_ZH ? '下载原图' : 'Download',
  lbCopy: IS_ZH ? '复制图片' : 'Copy',
  lbClose: IS_ZH ? '关闭' : 'Close',
  lbFooter: IS_ZH
    ? '滚轮缩放 · 拖拽平移 · 单击适应/原尺寸 · R 长图阅读 / 0 全览 / 1 1:1 / D 下载 / C 复制 / ESC 关闭'
    : 'Wheel zoom · Drag pan · Click Fit/1:1 · R read / 0 fit / 1 1:1 / D download / C copy / ESC close',
  lbFooterMulti: IS_ZH
    ? '滚轮缩放 · 拖拽平移 · ←/→ 切换 · R 长图阅读 / 0 全览 / 1 1:1 / D 下载 / C 复制 / ESC 关闭'
    : 'Wheel zoom · Drag pan · ←/→ switch · R read / 0 fit / 1 1:1 / D download / C copy / ESC close',
  lbFooterRead: IS_ZH
    ? '滚轮上下阅读 · Ctrl+滚轮缩放 · 拖拽平移 · ↑/↓/Space 翻页 · 单击切全览 · 0 全览 / 1 1:1 / D 下载 / ESC 关闭'
    : 'Wheel scroll · Ctrl+Wheel zoom · Drag pan · ↑/↓/Space scroll · Click overview · 0 fit / 1 1:1 / D download / ESC close',
  lbFooterReadMulti: IS_ZH
    ? '滚轮上下阅读 · Ctrl+滚轮缩放 · ←/→ 切换 · ↑/↓/Space 翻页 · 0 全览 / 1 1:1 / D 下载 / ESC 关闭'
    : 'Wheel scroll · Ctrl+Wheel zoom · ←/→ switch · ↑/↓/Space scroll · 0 fit / 1 1:1 / D download / ESC close',
  longPillLabel: IS_ZH ? '长图阅读' : 'Long Read',
  longPillTitle: IS_ZH
    ? '以长图阅读模式放大查看（支持适宽与滚轮上下滚动）'
    : 'Open in Long-Image Reader (smart width & smooth scroll)',
  longStageCta: IS_ZH ? '长图 · 点击阅读' : 'Long Image · Click to Read',
  settingsHeading: IS_ZH ? 'X Art Stitcher 设置' : 'X Art Stitcher Settings',
  settingsSubtitle: IS_ZH
    ? '拼图检测、长图阅读、GIF 转存与导出偏好设置'
    : 'Stitching, long-image reader, GIF conversion & export preferences',
  sectionStitching: IS_ZH ? '画作拼图' : 'Artwork Stitching',
  sectionLongImage: IS_ZH ? '长图阅读' : 'Long-Image Reader',
  sectionGifVideo: IS_ZH ? 'GIF 与视频导出' : 'GIF & Video Export',
  sectionOutput: IS_ZH ? '输出与高级设置' : 'Output & Advanced',
  optEnableLongImageReader: IS_ZH ? '启用长图阅读模式' : 'Enable Long-Image Reader',
  optEnableLongImageReaderDesc: IS_ZH
    ? '自动识别长截图与竖向拼图，打开时智能适宽并支持滚轮平滑阅读，信息流顶部裁切预览'
    : 'Detect tall screenshots & vertical stitches for smart-width scroll reading and top-aligned feed previews',
  optInterceptLongImageClick: IS_ZH ? '点击长图直接用阅读器打开' : 'Open native long images on click',
  optInterceptLongImageClickDesc: IS_ZH
    ? '点击 X 原生长图直接进入长图阅读器；关闭后保留 X 原生看图，仅通过右上角「长图阅读」按钮触发'
    : 'Intercept left-clicks on native tall photos; disable to keep X native viewer and use only the floating pill',
  optAutoDetect: IS_ZH ? '自动识别多图拼图' : 'Auto-detect split artworks',
  optAutoDetectDesc: IS_ZH
    ? '进入视野时分析边缘像素连续性，判断是否为拆分画作'
    : 'Analyze edge continuity when multi-image tweets enter viewport',
  optAutoStitch: IS_ZH ? '识别命中后自动拼合显示' : 'Auto-stitch detected artworks',
  optAutoStitchDesc: IS_ZH
    ? '关闭后仅高亮提示按钮，由你手动点击拼合'
    : 'When disabled, only highlights the stitch button without replacing',
  optAutoUnshuffle: IS_ZH ? '自动复原乱序/防 AI 切片' : 'Auto-unshuffle scrambled slices',
  optAutoUnshuffleDesc: IS_ZH
    ? '根据相邻边相似度尝试还原被打乱顺序的切片'
    : 'Search tile permutations to restore scrambled multi-image slices',
  optSensitivity: IS_ZH ? '自动识别灵敏度' : 'Detection sensitivity',
  optSensitivityDesc: IS_ZH
    ? '控制边缘拼接判定阈值与抗压缩容差'
    : 'Controls seam-matching strictness and compression tolerance',
  sensStrict: IS_ZH ? '严格' : 'Strict',
  sensNormal: IS_ZH ? '标准' : 'Normal',
  sensLoose: IS_ZH ? '宽松' : 'Loose',
  optEnableGifTools: IS_ZH ? '启用 GIF / 视频导出工具' : 'Enable GIF & video export tools',
  optEnableGifToolsDesc: IS_ZH
    ? '在 X 的 GIF 与视频播放器右上角显示转存 GIF / 下载 MP4 悬浮控制条'
    : 'Show floating GIF conversion and MP4 download controls on X videos',
  optAutoDetectGifVideos: IS_ZH ? '自动识别类 GIF 无声短视频' : 'Auto-detect GIF-like silent videos',
  optAutoDetectGifVideosDesc: IS_ZH
    ? '自动探测短时无音轨视频的 MP4 头信息并高亮提示转存为 GIF'
    : 'Probe short silent MP4 headers and highlight them for instant GIF export',
  optShowOnRegularVideos: IS_ZH ? '在普通视频上显示折叠按钮' : 'Show compact button on regular videos',
  optShowOnRegularVideosDesc: IS_ZH
    ? '为包含音轨或较长的普通视频提供轻量化 GIF / MP4 导出入口'
    : 'Keep a subtle collapsed GIF / MP4 pill on regular videos',
  optGifFps: IS_ZH ? 'GIF 导出帧率' : 'GIF frame rate',
  optGifFpsDesc: IS_ZH
    ? '原生 GIF 会尽量保留原有帧节奏，高帧率视频将平滑降采样'
    : 'Native GIFs preserve cadence when possible; higher FPS clips resample smoothly',
  optGifMaxWidth: IS_ZH ? 'GIF 最大宽度' : 'GIF max width',
  optGifMaxWidthDesc: IS_ZH
    ? '超过该宽度的视频将按比例缩小，以平衡清晰度与文件体积'
    : 'Downscales wider videos proportionally to balance sharpness and file size',
  optWidthOrig: IS_ZH ? '原尺寸' : 'Orig',
  optGifQuality: IS_ZH ? 'GIF 编码质量' : 'GIF encoding quality',
  optGifQualityDesc: IS_ZH
    ? '“均衡”使用有序抖动与帧间差分裁剪；“高画质”每帧独立生成调色板'
    : 'Balanced uses ordered dithering & delta cropping; High builds per-frame palettes',
  qualFast: IS_ZH ? '极速' : 'Fast',
  qualBalanced: IS_ZH ? '均衡' : 'Balanced',
  qualHigh: IS_ZH ? '高画质' : 'High',
  optGifMaxDuration: IS_ZH ? 'GIF 最大截取时长' : 'Max GIF clip duration',
  optGifMaxDurationDesc: IS_ZH
    ? '超长视频将截取前若干秒进行转码，防止浏览器内存占用过高'
    : 'Clips longer than this limit export only the opening segment',
  optFormat: IS_ZH ? '图片下载格式' : 'Image download format',
  optFormatDesc: IS_ZH
    ? '适用于拼合画作及单图下载（GIF 导出固定为 .gif）'
    : 'Applies to stitched and standalone images (GIF export always outputs .gif)',
  optTemplate: IS_ZH ? '下载文件名模板' : 'Filename template',
  optTemplateDesc: IS_ZH
    ? '可用占位符: {handle}, {tweetId}, {layout}'
    : 'Placeholders: {handle}, {tweetId}, {layout}',
  previewPrefix: IS_ZH ? '预览: ' : 'Preview: ',
  optDebug: IS_ZH ? '控制台输出调试日志' : 'Console debug logging',
  optDebugDesc: IS_ZH
    ? '在浏览器开发者工具中记录检测分数与视频探测信息'
    : 'Print detection scores and MP4 probe metadata to console',
  save: IS_ZH ? '保存' : 'Save',
  cancel: IS_ZH ? '取消' : 'Cancel',
  gifLabel: 'GIF',
  mp4Label: 'MP4',
  exportGifLabel: IS_ZH ? '导出 GIF' : 'Export GIF',
  saveGifTitle: IS_ZH ? '转码并下载 .gif 动图' : 'Convert and download as .gif',
  saveGifLikeTitle: IS_ZH
    ? '检测到无声类 GIF 短视频 — 点击转码下载 .gif'
    : 'Silent GIF-like video detected — click to save .gif',
  expandVideoToolsTitle: IS_ZH ? '展开 GIF / MP4 导出选项' : 'Expand GIF / MP4 export controls',
  collapseVideoToolsTitle: IS_ZH ? '收起' : 'Collapse',
  downloadMp4Title: IS_ZH ? '下载原始 .mp4 视频' : 'Download raw .mp4 video',
  cancelGifTitle: IS_ZH ? '取消当前任务' : 'Cancel current task',
  stageFetch: IS_ZH ? '获取视频中...' : 'Fetching MP4...',
  stageExtract: IS_ZH ? '抽帧' : 'Extracting',
  stageEncode: IS_ZH ? '编码 GIF' : 'Encoding GIF',
  gifCancelled: IS_ZH ? '已取消 GIF 导出' : 'GIF export cancelled',
};

export function t(key) {
  return TEXT[key] || key;
}

export function getLayoutLabel(layout) {
  switch (layout) {
    case 'grid-2x2':
      return '2×2';
    case 'horizontal':
      return IS_ZH ? '横拼' : 'Horiz';
    case 'vertical':
      return IS_ZH ? '竖拼' : 'Vert';
    case '3-left-tall':
      return IS_ZH ? '左1右2' : '1L+2R';
    case '3-right-tall':
      return IS_ZH ? '左2右1' : '2L+1R';
    case '3-top-wide':
      return IS_ZH ? '上1下2' : '1T+2B';
    case '3-bottom-wide':
      return IS_ZH ? '上2下1' : '2T+1B';
    default:
      return layout.replace(/^grid-/, '');
  }
}

export function formatIndexRange(indices) {
  if (!indices || indices.length === 0) return '';
  const sorted = indices.slice().sort((a, b) => a - b);
  let contiguous = true;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] !== sorted[i - 1] + 1) {
      contiguous = false;
      break;
    }
  }
  if (contiguous && sorted.length > 1) {
    return `${sorted[0] + 1}–${sorted[sorted.length - 1] + 1}`;
  }
  return sorted.map((i) => i + 1).join(',');
}

let toastTimer = null;
let toastEl = null;

export function showToast(message, isError = false) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'xas-toast';
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = message;
  toastEl.classList.toggle('xas-toast-error', Boolean(isError));
  toastEl.classList.add('xas-toast-visible');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl?.classList.remove('xas-toast-visible');
  }, 2400);
}

function stopBubble(event) {
  event.preventDefault();
  event.stopPropagation();
}

function appendIconLabel(el, iconName, label, iconSize = 15) {
  if (iconName) el.appendChild(createIcon(iconName, iconSize));
  if (label) {
    const text = document.createElement('span');
    text.textContent = label;
    el.appendChild(text);
  }
}

function makeIconButton({ icon, title, size = 16, active = false, onClick }) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = active ? 'xas-btn xas-btn-icon xas-btn-active' : 'xas-btn xas-btn-icon';
  btn.title = title;
  btn.setAttribute('aria-label', title);
  btn.appendChild(createIcon(icon, size));
  btn.addEventListener('click', (e) => {
    stopBubble(e);
    onClick();
  });
  return btn;
}

let activeLightboxCleanup = null;

function isPointOnScrollbar(el, clientX, clientY) {
  const rect = el.getBoundingClientRect();
  return clientX >= rect.left + el.clientWidth || clientY >= rect.top + el.clientHeight;
}

export function openLightbox({
  items,
  activeIndex = 0,
  autoReadLongImages = true,
  onSelectIndex,
  onDownload,
  onCopy,
}) {
  if (!Array.isArray(items) || items.length === 0) return;
  if (activeLightboxCleanup) {
    activeLightboxCleanup();
  } else {
    const existing = document.querySelector('.xas-lightbox');
    if (existing) existing.remove();
  }

  const slideList = items.map((item) => ({ ...item, width: item.width || 0, height: item.height || 0 }));
  let currentIdx = Math.max(0, Math.min(slideList.length - 1, activeIndex));
  const isMulti = slideList.length > 1;

  const overlay = document.createElement('div');
  overlay.className = 'xas-lightbox';

  const header = document.createElement('div');
  header.className = 'xas-lb-header';

  const titleEl = document.createElement('div');
  titleEl.className = 'xas-lb-title';

  const actions = document.createElement('div');
  actions.className = 'xas-lb-actions';

  const makeBtn = (label, primary, handler, iconName = null, titleText = '') => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = primary ? 'xas-lb-btn xas-lb-primary' : 'xas-lb-btn';
    if (titleText) {
      btn.title = titleText;
      btn.setAttribute('aria-label', titleText);
    }
    appendIconLabel(btn, iconName, label, 16);
    btn.addEventListener('click', (e) => {
      stopBubble(e);
      handler();
    });
    return btn;
  };

  const body = document.createElement('div');
  body.className = 'xas-lb-body';

  const viewport = document.createElement('div');
  viewport.className = 'xas-lb-viewport';
  viewport.tabIndex = -1;

  const canvas = document.createElement('div');
  canvas.className = 'xas-lb-canvas';

  const img = document.createElement('img');
  img.className = 'xas-lb-img';
  canvas.appendChild(img);
  viewport.appendChild(canvas);
  body.appendChild(viewport);

  const loadingBox = document.createElement('div');
  loadingBox.className = 'xas-lb-loading';
  const loadingSpinner = document.createElement('span');
  loadingSpinner.className = 'xas-spinner';
  const loadingText = document.createElement('span');
  loadingText.textContent = t('lbLoadingImage');
  loadingBox.appendChild(loadingSpinner);
  loadingBox.appendChild(loadingText);
  body.appendChild(loadingBox);

  let prevBtn = null;
  let nextBtn = null;
  if (isMulti) {
    prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'xas-lb-nav xas-lb-prev';
    prevBtn.title = t('prevItemTitle');
    prevBtn.setAttribute('aria-label', t('prevItemTitle'));
    prevBtn.appendChild(createIcon('chevron_left', 24));
    prevBtn.addEventListener('click', (e) => {
      stopBubble(e);
      stepSlide(-1);
    });

    nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'xas-lb-nav xas-lb-next';
    nextBtn.title = t('nextItemTitle');
    nextBtn.setAttribute('aria-label', t('nextItemTitle'));
    nextBtn.appendChild(createIcon('chevron_right', 24));
    nextBtn.addEventListener('click', (e) => {
      stopBubble(e);
      stepSlide(1);
    });

    body.appendChild(prevBtn);
    body.appendChild(nextBtn);
  }

  const readHud = document.createElement('div');
  readHud.className = 'xas-lb-read-hud';
  readHud.style.display = 'none';

  const readPctEl = document.createElement('span');
  readPctEl.className = 'xas-lb-read-pct';
  readPctEl.textContent = '0%';

  const backToTopBtn = document.createElement('button');
  backToTopBtn.type = 'button';
  backToTopBtn.className = 'xas-lb-hud-btn';
  backToTopBtn.title = t('lbBackToTop');
  backToTopBtn.setAttribute('aria-label', t('lbBackToTop'));
  appendIconLabel(backToTopBtn, 'vertical_align_top', t('lbBackToTop'), 15);
  backToTopBtn.style.display = 'none';
  backToTopBtn.addEventListener('click', (e) => {
    stopBubble(e);
    viewport.scrollTo({ top: 0, behavior: 'smooth' });
  });

  readHud.appendChild(readPctEl);
  readHud.appendChild(backToTopBtn);
  body.appendChild(readHud);

  const footer = document.createElement('div');
  footer.className = 'xas-lb-footer';

  const zoomGroup = document.createElement('div');
  zoomGroup.className = 'xas-lb-zoom-group';

  const zoomOutBtn = document.createElement('button');
  zoomOutBtn.type = 'button';
  zoomOutBtn.className = 'xas-lb-zoom-step';
  zoomOutBtn.title = t('lbZoomOutTitle');
  zoomOutBtn.setAttribute('aria-label', t('lbZoomOutTitle'));
  zoomOutBtn.appendChild(createIcon('remove', 15));
  zoomOutBtn.addEventListener('click', (e) => {
    stopBubble(e);
    stepZoom(1 / 1.25);
  });

  const zoomPctEl = document.createElement('span');
  zoomPctEl.className = 'xas-lb-zoom-pct';
  zoomPctEl.textContent = '100%';

  const zoomInBtn = document.createElement('button');
  zoomInBtn.type = 'button';
  zoomInBtn.className = 'xas-lb-zoom-step';
  zoomInBtn.title = t('lbZoomInTitle');
  zoomInBtn.setAttribute('aria-label', t('lbZoomInTitle'));
  zoomInBtn.appendChild(createIcon('add', 15));
  zoomInBtn.addEventListener('click', (e) => {
    stopBubble(e);
    stepZoom(1.25);
  });

  zoomGroup.appendChild(zoomOutBtn);
  zoomGroup.appendChild(zoomPctEl);
  zoomGroup.appendChild(zoomInBtn);

  let curW = 0;
  let curH = 0;
  let scale = 1;
  let fitScale = 1;
  let readScale = 1;
  let viewMode = 'fit'; // 'read' | 'fit' | 'actual' | 'custom'
  let isReadInteraction = false;
  let slideLoadSeq = 0;
  let settledSeq = 0;
  let urlCandidates = [];
  let urlAttemptIdx = 0;

  let isDragging = false;
  let dragMoved = false;
  let startX = 0;
  let startY = 0;
  let origScrollLeft = 0;
  let origScrollTop = 0;

  const getViewportMetrics = () => {
    const rect = viewport.getBoundingClientRect();
    return {
      width: Math.max(200, rect.width || window.innerWidth || 1200),
      height: Math.max(160, rect.height || window.innerHeight - 100 || 700),
      rect,
    };
  };

  const refreshScaleBounds = () => {
    const { width: viewW, height: viewH } = getViewportMetrics();
    const w = Math.max(1, curW || img.naturalWidth || 1);
    const h = Math.max(1, curH || img.naturalHeight || 1);
    fitScale = computeFitScale(w, h, viewW, viewH);
    readScale = computeSmartReadScale(w, h, viewW, viewH);
    return { viewW, viewH };
  };

  const updateReadHud = () => {
    const maxScrollY = viewport.scrollHeight - viewport.clientHeight;
    if (maxScrollY > 40) {
      readHud.style.display = 'inline-flex';
      const pct = Math.max(0, Math.min(100, Math.round((viewport.scrollTop / maxScrollY) * 100)));
      readPctEl.textContent = `${pct}%`;
      backToTopBtn.style.display = viewport.scrollTop > 120 ? 'inline-flex' : 'none';
    } else {
      readHud.style.display = 'none';
    }
  };

  const syncViewerControls = () => {
    zoomPctEl.textContent = `${Math.max(1, Math.round(scale * 100))}%`;
    readBtn.classList.toggle('xas-lb-btn-active', viewMode === 'read');
    fitBtn.classList.toggle('xas-lb-btn-active', viewMode === 'fit');
    actualBtn.classList.toggle('xas-lb-btn-active', viewMode === 'actual');

    if (isReadInteraction) {
      footer.textContent = isMulti ? t('lbFooterReadMulti') : t('lbFooterRead');
    } else {
      footer.textContent = isMulti ? t('lbFooterMulti') : t('lbFooter');
    }

    const canScroll =
      viewport.scrollWidth > viewport.clientWidth + 2 ||
      viewport.scrollHeight > viewport.clientHeight + 2;
    viewport.classList.toggle('xas-lb-scrollable', canScroll);
    img.classList.toggle('xas-lb-img-zoomable', viewMode === 'fit' && (fitScale < 0.99 || readScale > fitScale * 1.02));
    updateReadHud();
  };

  const zoomToScale = (
    nextScale,
    { mode = 'custom', anchorX = null, anchorY = null, alignTop = false } = {},
  ) => {
    if (!curW || !curH) return;
    refreshScaleBounds();
    const minScale = Math.min(0.1, fitScale * 0.75);
    const maxScale = Math.max(5, readScale * 4);
    const clamped = Math.max(minScale, Math.min(maxScale, nextScale));

    const { rect: vpRect } = getViewportMetrics();
    const ax = anchorX !== null ? anchorX : vpRect.width / 2;
    const ay = anchorY !== null ? anchorY : vpRect.height / 2;

    let focal = null;
    if (mode !== 'fit' && !alignTop) {
      const imgRect = img.getBoundingClientRect();
      if (imgRect.width > 0 && imgRect.height > 0) {
        focal = computeImageFocalRatio({
          imgLeftInContent: imgRect.left - vpRect.left + viewport.scrollLeft,
          imgTopInContent: imgRect.top - vpRect.top + viewport.scrollTop,
          imgWidth: imgRect.width,
          imgHeight: imgRect.height,
          scrollLeft: viewport.scrollLeft,
          scrollTop: viewport.scrollTop,
          anchorX: ax,
          anchorY: ay,
        });
      }
    }

    scale = clamped;
    viewMode = mode;
    img.style.width = `${Math.max(1, Math.round(curW * scale))}px`;
    img.style.height = `${Math.max(1, Math.round(curH * scale))}px`;

    if (mode === 'fit') {
      viewport.scrollLeft = 0;
      viewport.scrollTop = 0;
    } else if (alignTop || !focal) {
      viewport.scrollLeft = Math.max(0, Math.round((viewport.scrollWidth - viewport.clientWidth) / 2));
      viewport.scrollTop = 0;
    } else {
      const newImgRect = img.getBoundingClientRect();
      const target = computeAnchoredScrollPosition({
        imgLeftInContent: newImgRect.left - vpRect.left + viewport.scrollLeft,
        imgTopInContent: newImgRect.top - vpRect.top + viewport.scrollTop,
        imgWidth: newImgRect.width,
        imgHeight: newImgRect.height,
        relX: focal.relX,
        relY: focal.relY,
        anchorX: ax,
        anchorY: ay,
      });
      viewport.scrollLeft = Math.max(0, target.scrollLeft);
      viewport.scrollTop = Math.max(0, target.scrollTop);
    }

    syncViewerControls();
  };

  const setFit = () => {
    refreshScaleBounds();
    isReadInteraction = false;
    zoomToScale(fitScale, { mode: 'fit' });
  };

  const setReadMode = ({ anchorX = null, anchorY = null, alignTop = false } = {}) => {
    refreshScaleBounds();
    const shouldAlignTop = alignTop || (anchorX === null && anchorY === null && !isReadInteraction);
    isReadInteraction = true;
    zoomToScale(readScale, { mode: 'read', anchorX, anchorY, alignTop: shouldAlignTop });
  };

  const setActual = ({ anchorX = null, anchorY = null } = {}) => {
    refreshScaleBounds();
    const isLong = isLongVerticalImage(curW, curH);
    const shouldAlignTop = isLong && anchorX === null && anchorY === null && !isReadInteraction;
    if (isLong) isReadInteraction = true;
    zoomToScale(1, { mode: 'actual', anchorX, anchorY, alignTop: shouldAlignTop });
  };

  const stepZoom = (factor, anchorX = null, anchorY = null) => {
    zoomToScale(scale * factor, { mode: 'custom', anchorX, anchorY });
  };

  const applyInitialViewForSlide = () => {
    if (!curW || !curH) return;
    const { viewW, viewH } = refreshScaleBounds();
    if (autoReadLongImages && shouldAutoOpenReadMode(curW, curH, viewW, viewH)) {
      isReadInteraction = true;
      zoomToScale(readScale, { mode: 'read', alignTop: true });
    } else {
      isReadInteraction = false;
      zoomToScale(fitScale, { mode: 'fit' });
    }
  };

  const updateTitle = () => {
    const item = slideList[currentIdx];
    const parts = [item.title];
    if (curW > 0 && curH > 0) parts.push(`${curW}×${curH}`);
    if (isMulti) parts.push(`${currentIdx + 1} / ${slideList.length}`);
    titleEl.textContent = parts.join(' · ');
  };

  const settleLoadedImage = (seq) => {
    if (seq !== slideLoadSeq || settledSeq === seq) return;
    if (!img.naturalWidth || !img.naturalHeight) return;
    settledSeq = seq;
    curW = img.naturalWidth;
    curH = img.naturalHeight;
    slideList[currentIdx].width = curW;
    slideList[currentIdx].height = curH;
    updateTitle();
    loadingBox.style.display = 'none';
    img.style.visibility = 'visible';
    applyInitialViewForSlide();
  };

  const loadSlide = (idx) => {
    const seq = ++slideLoadSeq;
    currentIdx = idx;
    const item = slideList[currentIdx];
    curW = item.width || 0;
    curH = item.height || 0;
    urlCandidates =
      Array.isArray(item.fallbackUrls) && item.fallbackUrls.length > 0
        ? item.fallbackUrls
        : [item.url];
    urlAttemptIdx = 0;

    img.style.visibility = 'hidden';
    img.style.width = '';
    img.style.height = '';
    loadingBox.style.display = 'inline-flex';
    readHud.style.display = 'none';
    viewport.scrollLeft = 0;
    viewport.scrollTop = 0;

    img.alt = item.title;
    img.src = urlCandidates[0];
    updateTitle();
    if (prevBtn) prevBtn.style.display = currentIdx > 0 ? 'inline-flex' : 'none';
    if (nextBtn) nextBtn.style.display = currentIdx + 1 < slideList.length ? 'inline-flex' : 'none';

    requestAnimationFrame(() => {
      if (seq === slideLoadSeq && img.complete && img.naturalWidth > 0) {
        settleLoadedImage(seq);
      }
    });
  };

  img.addEventListener('load', () => {
    settleLoadedImage(slideLoadSeq);
  });

  img.addEventListener('error', () => {
    if (urlAttemptIdx + 1 < urlCandidates.length) {
      urlAttemptIdx++;
      img.src = urlCandidates[urlAttemptIdx];
    } else {
      loadingBox.style.display = 'none';
    }
  });

  const stepSlide = (delta) => {
    const nextIdx = currentIdx + delta;
    if (nextIdx < 0 || nextIdx >= slideList.length) return;
    loadSlide(nextIdx);
    onSelectIndex?.(nextIdx);
  };

  const prevHtmlOverflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';

  const close = () => {
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('resize', onResize);
    document.documentElement.style.overflow = prevHtmlOverflow;
    overlay.remove();
    if (activeLightboxCleanup === close) activeLightboxCleanup = null;
  };
  activeLightboxCleanup = close;

  const onResize = () => {
    if (!curW || !curH) return;
    const maxScrollBefore = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
    const scrollFrac = maxScrollBefore > 0 ? viewport.scrollTop / maxScrollBefore : 0;
    refreshScaleBounds();
    if (viewMode === 'fit') {
      zoomToScale(fitScale, { mode: 'fit' });
    } else if (viewMode === 'read') {
      zoomToScale(readScale, { mode: 'read', alignTop: true });
      const maxScrollAfter = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
      if (maxScrollAfter > 0) {
        viewport.scrollTop = Math.round(scrollFrac * maxScrollAfter);
      }
      updateReadHud();
    } else {
      syncViewerControls();
    }
  };

  const scrollByDelta = (dy, dx = 0) => {
    viewport.scrollBy({ top: dy, left: dx, behavior: 'smooth' });
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      stopBubble(e);
      close();
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const lower = e.key.toLowerCase();
    if (isMulti && e.key === 'ArrowLeft') {
      stopBubble(e);
      stepSlide(-1);
    } else if (isMulti && e.key === 'ArrowRight') {
      stopBubble(e);
      stepSlide(1);
    } else if (!isMulti && e.key === 'ArrowLeft') {
      stopBubble(e);
      scrollByDelta(0, -140);
    } else if (!isMulti && e.key === 'ArrowRight') {
      stopBubble(e);
      scrollByDelta(0, 140);
    } else if (e.key === 'ArrowDown' || lower === 'j') {
      stopBubble(e);
      scrollByDelta(160);
    } else if (e.key === 'ArrowUp' || lower === 'k') {
      stopBubble(e);
      scrollByDelta(-160);
    } else if (e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
      stopBubble(e);
      scrollByDelta(Math.round(viewport.clientHeight * 0.82));
    } else if (e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
      stopBubble(e);
      scrollByDelta(-Math.round(viewport.clientHeight * 0.82));
    } else if (e.key === 'Home') {
      stopBubble(e);
      viewport.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (e.key === 'End') {
      stopBubble(e);
      viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
    } else if (lower === 'r' || lower === 'w') {
      stopBubble(e);
      setReadMode();
    } else if (e.key === '0') {
      stopBubble(e);
      setFit();
    } else if (e.key === '1') {
      stopBubble(e);
      setActual();
    } else if (e.key === '+' || e.key === '=') {
      stopBubble(e);
      stepZoom(1.25);
    } else if (e.key === '-') {
      stopBubble(e);
      stepZoom(1 / 1.25);
    } else if (lower === 'd') {
      stopBubble(e);
      onDownload(currentIdx);
    } else if (lower === 'c') {
      stopBubble(e);
      onCopy(currentIdx);
    }
  };

  overlay.addEventListener(
    'wheel',
    (e) => {
      if (!viewport.contains(e.target)) {
        e.preventDefault();
        return;
      }

      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const vpRect = viewport.getBoundingClientRect();
        const anchorX = e.clientX - vpRect.left;
        const anchorY = e.clientY - vpRect.top;
        const factor =
          Math.abs(e.deltaY) < 40
            ? Math.exp(-e.deltaY * 0.012)
            : e.deltaY < 0
              ? 1.16
              : 1 / 1.16;
        stepZoom(factor, anchorX, anchorY);
        return;
      }

      if (isReadInteraction) {
        if (viewport.scrollHeight <= viewport.clientHeight + 1) {
          e.preventDefault();
        }
        return;
      }

      e.preventDefault();
      const vpRect = viewport.getBoundingClientRect();
      const anchorX = e.clientX - vpRect.left;
      const anchorY = e.clientY - vpRect.top;
      const factor = e.deltaY < 0 ? 1.16 : 1 / 1.16;
      stepZoom(factor, anchorX, anchorY);
    },
    { passive: false },
  );

  viewport.addEventListener('scroll', updateReadHud, { passive: true });

  viewport.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || isPointOnScrollbar(viewport, e.clientX, e.clientY)) return;
    isDragging = true;
    dragMoved = false;
    startX = e.clientX;
    startY = e.clientY;
    origScrollLeft = viewport.scrollLeft;
    origScrollTop = viewport.scrollTop;
    viewport.classList.add('xas-dragging');
    viewport.setPointerCapture?.(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragMoved = true;
    viewport.scrollLeft = origScrollLeft - dx;
    viewport.scrollTop = origScrollTop - dy;
  });

  const endDrag = () => {
    isDragging = false;
    viewport.classList.remove('xas-dragging');
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  viewport.addEventListener('click', (e) => {
    if (dragMoved || isPointOnScrollbar(viewport, e.clientX, e.clientY)) return;
    if (e.target === viewport || e.target === canvas) {
      close();
      return;
    }
    if (e.target === img) {
      const vpRect = viewport.getBoundingClientRect();
      const anchorX = e.clientX - vpRect.left;
      const anchorY = e.clientY - vpRect.top;
      if (viewMode === 'fit') {
        if (isLongVerticalImage(curW, curH)) {
          setReadMode({ anchorX, anchorY });
        } else if (fitScale < 0.99) {
          setActual({ anchorX, anchorY });
        }
      } else if (Math.abs(scale - fitScale) > 0.02) {
        setFit();
      }
    }
  });

  const readBtn = makeBtn(t('lbRead'), false, () => setReadMode(), 'fit_width', t('lbReadTitle'));
  const fitBtn = makeBtn(t('lbFit'), false, setFit, 'fit_screen', t('lbFitTitle'));
  const actualBtn = makeBtn(t('lbActual'), false, () => setActual(), null, t('lbActualTitle'));

  actions.appendChild(zoomGroup);
  actions.appendChild(readBtn);
  actions.appendChild(fitBtn);
  actions.appendChild(actualBtn);
  actions.appendChild(makeBtn(t('lbCopy'), false, () => onCopy(currentIdx), 'content_copy'));
  actions.appendChild(makeBtn(t('lbDownload'), true, () => onDownload(currentIdx), 'download'));
  actions.appendChild(makeBtn(t('lbClose'), false, close, 'close'));

  header.appendChild(titleEl);
  header.appendChild(actions);
  overlay.appendChild(header);
  overlay.appendChild(body);
  overlay.appendChild(footer);

  document.body.appendChild(overlay);
  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('resize', onResize);

  loadSlide(currentIdx);
}

function isPageLightTheme() {
  try {
    for (const el of [document.body, document.documentElement]) {
      if (!el) continue;
      const bg = window.getComputedStyle(el).backgroundColor;
      const match = bg && bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
      if (!match) continue;
      const alpha = match[4] !== undefined ? Number(match[4]) : 1;
      if (alpha === 0) continue;
      const lum = (0.299 * Number(match[1]) + 0.587 * Number(match[2]) + 0.114 * Number(match[3])) / 255;
      return lum > 0.5;
    }
  } catch (_) {
    // Default to dark tonal theme if computed style is unavailable.
  }
  return false;
}

let activeModalCleanup = null;

export function openSettingsModal(currentConfig, onSave) {
  if (activeModalCleanup) {
    activeModalCleanup();
  } else {
    const existing = document.querySelector('.xas-modal-backdrop');
    if (existing) existing.remove();
  }

  const backdrop = document.createElement('div');
  backdrop.className = isPageLightTheme()
    ? 'xas-modal-backdrop xas-theme-light'
    : 'xas-modal-backdrop';

  const modal = document.createElement('div');
  modal.className = 'xas-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'xas-settings-title');

  const closeModal = () => {
    window.removeEventListener('keydown', onKeyDown, true);
    backdrop.remove();
    if (activeModalCleanup === closeModal) activeModalCleanup = null;
  };
  activeModalCleanup = closeModal;

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      stopBubble(e);
      closeModal();
    }
  };

  const head = document.createElement('div');
  head.className = 'xas-modal-head';

  const headIcon = document.createElement('div');
  headIcon.className = 'xas-m3-head-icon';
  headIcon.appendChild(createIcon('tune', 20));

  const headText = document.createElement('div');
  headText.className = 'xas-m3-head-text';
  const heading = document.createElement('h3');
  heading.id = 'xas-settings-title';
  heading.textContent = t('settingsHeading');
  const subtitle = document.createElement('div');
  subtitle.className = 'xas-m3-head-subtitle';
  subtitle.textContent = t('settingsSubtitle');
  headText.appendChild(heading);
  headText.appendChild(subtitle);

  const closeX = document.createElement('button');
  closeX.type = 'button';
  closeX.className = 'xas-m3-icon-btn';
  closeX.title = t('lbClose');
  closeX.setAttribute('aria-label', t('lbClose'));
  closeX.appendChild(createIcon('close', 20));
  closeX.addEventListener('click', closeModal);

  head.appendChild(headIcon);
  head.appendChild(headText);
  head.appendChild(closeX);

  const body = document.createElement('div');
  body.className = 'xas-modal-body';

  const draft = { ...currentConfig };
  const previewListeners = [];

  const createSection = (titleText) => {
    const section = document.createElement('div');
    section.className = 'xas-m3-section';
    const titleEl = document.createElement('div');
    titleEl.className = 'xas-m3-section-title';
    titleEl.textContent = titleText;
    const card = document.createElement('div');
    card.className = 'xas-m3-card';
    section.appendChild(titleEl);
    section.appendChild(card);
    body.appendChild(section);
    return card;
  };

  const addSwitchRow = (card, label, desc, key) => {
    const row = document.createElement('label');
    row.className = 'xas-m3-row';

    const copy = document.createElement('div');
    copy.className = 'xas-m3-row-copy';
    const titleDiv = document.createElement('div');
    titleDiv.className = 'xas-m3-row-title';
    titleDiv.textContent = label;
    copy.appendChild(titleDiv);
    if (desc) {
      const descDiv = document.createElement('div');
      descDiv.className = 'xas-m3-row-desc';
      descDiv.textContent = desc;
      copy.appendChild(descDiv);
    }

    const switchWrap = document.createElement('span');
    switchWrap.className = 'xas-m3-switch';

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.className = 'xas-m3-switch-input';
    input.checked = Boolean(draft[key]);
    input.setAttribute('role', 'switch');
    input.setAttribute('aria-checked', String(input.checked));

    const track = document.createElement('span');
    track.className = 'xas-m3-switch-track';
    const thumb = document.createElement('span');
    thumb.className = 'xas-m3-switch-thumb';
    thumb.appendChild(createIcon('check', 14));
    track.appendChild(thumb);

    input.addEventListener('change', () => {
      draft[key] = input.checked;
      input.setAttribute('aria-checked', String(input.checked));
    });

    switchWrap.appendChild(input);
    switchWrap.appendChild(track);
    row.appendChild(copy);
    row.appendChild(switchWrap);
    card.appendChild(row);
  };

  const addSegmentedRow = (card, label, desc, key, options) => {
    const row = document.createElement('div');
    row.className = 'xas-m3-row-stack';

    const copy = document.createElement('div');
    copy.className = 'xas-m3-row-copy';
    const titleDiv = document.createElement('div');
    titleDiv.className = 'xas-m3-row-title';
    titleDiv.textContent = label;
    copy.appendChild(titleDiv);
    if (desc) {
      const descDiv = document.createElement('div');
      descDiv.className = 'xas-m3-row-desc';
      descDiv.textContent = desc;
      copy.appendChild(descDiv);
    }

    const group = document.createElement('div');
    group.className = 'xas-m3-segmented';
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', label);

    const buttons = [];
    const syncActive = () => {
      for (const item of buttons) {
        const isSelected = draft[key] === item.value;
        item.btn.classList.toggle('xas-m3-seg-active', isSelected);
        item.btn.setAttribute('aria-checked', String(isSelected));
        item.checkEl.style.display = isSelected ? 'block' : 'none';
      }
    };

    for (const opt of options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'xas-m3-seg-btn';
      btn.setAttribute('role', 'radio');

      const checkEl = createIcon('check', 14);
      const textSpan = document.createElement('span');
      textSpan.textContent = opt.label;
      btn.appendChild(checkEl);
      btn.appendChild(textSpan);

      btn.addEventListener('click', () => {
        draft[key] = opt.value;
        syncActive();
        for (const listener of previewListeners) listener();
      });

      buttons.push({ btn, checkEl, value: opt.value });
      group.appendChild(btn);
    }

    syncActive();
    row.appendChild(copy);
    row.appendChild(group);
    card.appendChild(row);
  };

  const addTextFieldRow = (card, label, desc, key, previewFormatter) => {
    const row = document.createElement('label');
    row.className = 'xas-m3-row-stack';

    const copy = document.createElement('div');
    copy.className = 'xas-m3-row-copy';
    const titleDiv = document.createElement('div');
    titleDiv.className = 'xas-m3-row-title';
    titleDiv.textContent = label;
    copy.appendChild(titleDiv);
    if (desc) {
      const descDiv = document.createElement('div');
      descDiv.className = 'xas-m3-row-desc';
      descDiv.textContent = desc;
      copy.appendChild(descDiv);
    }

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'xas-m3-textfield';
    input.value = draft[key] || '';

    const previewEl = document.createElement('div');
    previewEl.className = 'xas-m3-preview-line';
    const updatePreview = () => {
      if (previewFormatter) {
        previewEl.textContent = previewFormatter(draft);
      }
    };
    updatePreview();
    previewListeners.push(updatePreview);

    input.addEventListener('input', () => {
      draft[key] = input.value;
      updatePreview();
    });

    row.appendChild(copy);
    row.appendChild(input);
    if (previewFormatter) row.appendChild(previewEl);
    card.appendChild(row);
  };

  const stitchingCard = createSection(t('sectionStitching'));
  addSwitchRow(stitchingCard, t('optAutoDetect'), t('optAutoDetectDesc'), 'autoDetect');
  addSwitchRow(stitchingCard, t('optAutoStitch'), t('optAutoStitchDesc'), 'autoStitch');
  addSwitchRow(stitchingCard, t('optAutoUnshuffle'), t('optAutoUnshuffleDesc'), 'autoUnshuffle');
  addSegmentedRow(stitchingCard, t('optSensitivity'), t('optSensitivityDesc'), 'sensitivity', [
    { value: 'strict', label: t('sensStrict') },
    { value: 'normal', label: t('sensNormal') },
    { value: 'loose', label: t('sensLoose') },
  ]);

  const longImageCard = createSection(t('sectionLongImage'));
  addSwitchRow(
    longImageCard,
    t('optEnableLongImageReader'),
    t('optEnableLongImageReaderDesc'),
    'enableLongImageReader',
  );
  addSwitchRow(
    longImageCard,
    t('optInterceptLongImageClick'),
    t('optInterceptLongImageClickDesc'),
    'interceptLongImageClick',
  );

  const gifCard = createSection(t('sectionGifVideo'));
  addSwitchRow(gifCard, t('optEnableGifTools'), t('optEnableGifToolsDesc'), 'enableGifTools');
  addSwitchRow(
    gifCard,
    t('optAutoDetectGifVideos'),
    t('optAutoDetectGifVideosDesc'),
    'autoDetectGifVideos',
  );
  addSwitchRow(
    gifCard,
    t('optShowOnRegularVideos'),
    t('optShowOnRegularVideosDesc'),
    'showOnRegularVideos',
  );
  addSegmentedRow(gifCard, t('optGifFps'), t('optGifFpsDesc'), 'gifFps', [
    { value: 10, label: '10 fps' },
    { value: 15, label: '15 fps' },
    { value: 20, label: '20 fps' },
    { value: 25, label: '25 fps' },
  ]);
  addSegmentedRow(gifCard, t('optGifMaxWidth'), t('optGifMaxWidthDesc'), 'gifMaxWidth', [
    { value: 480, label: '480px' },
    { value: 540, label: '540px' },
    { value: 720, label: '720px' },
    { value: 0, label: t('optWidthOrig') },
  ]);
  addSegmentedRow(gifCard, t('optGifQuality'), t('optGifQualityDesc'), 'gifQuality', [
    { value: 'fast', label: t('qualFast') },
    { value: 'balanced', label: t('qualBalanced') },
    { value: 'high', label: t('qualHigh') },
  ]);
  addSegmentedRow(gifCard, t('optGifMaxDuration'), t('optGifMaxDurationDesc'), 'gifMaxDuration', [
    { value: 8, label: '8s' },
    { value: 15, label: '15s' },
    { value: 25, label: '25s' },
  ]);

  const outputCard = createSection(t('sectionOutput'));
  addSegmentedRow(outputCard, t('optFormat'), t('optFormatDesc'), 'downloadFormat', [
    { value: 'png', label: 'PNG' },
    { value: 'jpeg', label: 'JPEG (95%)' },
    { value: 'webp', label: 'WebP (95%)' },
  ]);
  addTextFieldRow(
    outputCard,
    t('optTemplate'),
    t('optTemplateDesc'),
    'filenameTemplate',
    (d) =>
      `${t('previewPrefix')}${formatFilename(d.filenameTemplate, {
        handle: 'artist',
        tweetId: '189000123',
        layout: '2x2',
        ext: d.downloadFormat || 'png',
      })}`,
  );
  addSwitchRow(outputCard, t('optDebug'), t('optDebugDesc'), 'debug');

  const foot = document.createElement('div');
  foot.className = 'xas-modal-foot';

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'xas-m3-text-btn';
  cancelBtn.textContent = t('cancel');
  cancelBtn.addEventListener('click', closeModal);

  const saveBtn = document.createElement('button');
  saveBtn.type = 'button';
  saveBtn.className = 'xas-m3-filled-btn';
  saveBtn.appendChild(createIcon('check', 16));
  const saveLabel = document.createElement('span');
  saveLabel.textContent = t('save');
  saveBtn.appendChild(saveLabel);
  saveBtn.addEventListener('click', () => {
    onSave(draft);
    closeModal();
  });

  foot.appendChild(cancelBtn);
  foot.appendChild(saveBtn);

  modal.appendChild(head);
  modal.appendChild(body);
  modal.appendChild(foot);
  backdrop.appendChild(modal);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  window.addEventListener('keydown', onKeyDown, true);
  document.body.appendChild(backdrop);
}

/**
 * Manage the injected UI controls and stitched / mixed-gallery preview stage
 * for a single tweet gallery.
 */
export function createGalleryUI(gallery, callbacks) {
  const { container, urls } = gallery;
  container.classList.add('xas-root');

  const toolbar = document.createElement('div');
  toolbar.className = 'xas-injected xas-toolbar';
  toolbar.addEventListener('click', stopBubble);

  const stage = document.createElement('div');
  stage.className = 'xas-injected xas-stage';
  stage.style.display = 'none';

  const stageMedia = document.createElement('div');
  stageMedia.className = 'xas-stage-media';

  const previewImg = document.createElement('img');
  previewImg.className = 'xas-preview';
  previewImg.addEventListener('click', (e) => {
    stopBubble(e);
    callbacks.onOpenLightbox();
  });

  const prevNavBtn = document.createElement('button');
  prevNavBtn.type = 'button';
  prevNavBtn.className = 'xas-nav-btn xas-nav-prev';
  prevNavBtn.title = t('prevItemTitle');
  prevNavBtn.setAttribute('aria-label', t('prevItemTitle'));
  prevNavBtn.style.display = 'none';
  prevNavBtn.appendChild(createIcon('chevron_left', 22));
  prevNavBtn.addEventListener('click', (e) => {
    stopBubble(e);
    if (state.activeIndex > 0) {
      callbacks.onSelectGalleryItem?.(state.activeIndex - 1);
    }
  });

  const nextNavBtn = document.createElement('button');
  nextNavBtn.type = 'button';
  nextNavBtn.className = 'xas-nav-btn xas-nav-next';
  nextNavBtn.title = t('nextItemTitle');
  nextNavBtn.setAttribute('aria-label', t('nextItemTitle'));
  nextNavBtn.style.display = 'none';
  nextNavBtn.appendChild(createIcon('chevron_right', 22));
  nextNavBtn.addEventListener('click', (e) => {
    stopBubble(e);
    if (state.activeIndex + 1 < state.items.length) {
      callbacks.onSelectGalleryItem?.(state.activeIndex + 1);
    }
  });

  const metaBadge = document.createElement('div');
  metaBadge.className = 'xas-meta-badge';

  const longFade = document.createElement('div');
  longFade.className = 'xas-long-fade';
  longFade.style.display = 'none';

  const longCtaBtn = document.createElement('button');
  longCtaBtn.type = 'button';
  longCtaBtn.className = 'xas-long-cta';
  longCtaBtn.addEventListener('click', (e) => {
    stopBubble(e);
    callbacks.onOpenLightbox();
  });
  longFade.appendChild(longCtaBtn);

  stageMedia.appendChild(previewImg);
  stageMedia.appendChild(prevNavBtn);
  stageMedia.appendChild(nextNavBtn);
  stageMedia.appendChild(metaBadge);
  stageMedia.appendChild(longFade);

  const filmstrip = document.createElement('div');
  filmstrip.className = 'xas-gallery-strip';
  filmstrip.style.display = 'none';
  filmstrip.addEventListener('click', stopBubble);
  filmstrip.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && filmstrip.scrollWidth > filmstrip.clientWidth) {
        e.preventDefault();
        filmstrip.scrollLeft += e.deltaY;
      }
    },
    { passive: false },
  );

  stage.appendChild(stageMedia);
  stage.appendChild(filmstrip);

  container.appendChild(stage);
  container.appendChild(toolbar);

  const state = {
    active: false,
    busy: false,
    expanded: false,
    showOrderEditor: false,
    selectedSlot: null,
    items: [], // [{ type: 'stitched', ... } | { type: 'single', ... }]
    activeIndex: 0,
    suggested: null, // full or partial suggestion
    longPreviewEnabled: gallery.longPreviewEnabled !== false,
  };

  const fullLayouts = getAvailableLayouts(urls.length);

  const getActiveItem = () => (state.active ? state.items[state.activeIndex] || null : null);

  const syncLongStageMode = () => {
    const item = getActiveItem();
    if (!item) {
      stageMedia.classList.remove('xas-stage-long');
      longFade.style.display = 'none';
      return;
    }

    const imgReady = previewImg.complete && previewImg.naturalWidth > 0 && previewImg.naturalHeight > 0;
    const itemW = item.width > 0 ? item.width : imgReady ? previewImg.naturalWidth : 0;
    const itemH = item.height > 0 ? item.height : imgReady ? previewImg.naturalHeight : 0;
    const isLong = state.longPreviewEnabled && isLongVerticalImage(itemW, itemH);

    stageMedia.classList.toggle('xas-stage-long', isLong);
    longFade.style.display = isLong ? 'flex' : 'none';
    if (isLong) {
      longCtaBtn.textContent = '';
      const dimsLabel = item.width > 0 && item.height > 0 ? ` · ${item.width}×${item.height}` : '';
      appendIconLabel(longCtaBtn, 'height', `${t('longStageCta')}${dimsLabel}`, 15);
    }
  };

  previewImg.addEventListener('load', () => {
    const item = getActiveItem();
    if (item && previewImg.naturalWidth > 0 && previewImg.naturalHeight > 0) {
      syncLongStageMode();
    }
  });

  const formatSuggestionLabel = (s) => {
    if (s.isPartial) {
      if (s.stitchedCount > 1) {
        return `${s.stitchedCount} ${t('multiGroupSuffix')}`;
      }
      const range = formatIndexRange(s.primaryGroup.indices);
      return `${t('partialSuggested')} #${range} (${getLayoutLabel(s.primaryGroup.layout)})`;
    }
    return `${t('suggested')} (${getLayoutLabel(s.layout)})`;
  };

  const updateStageView = () => {
    const item = getActiveItem();
    if (!item) return;

    const isMulti = state.items.length > 1;
    previewImg.src = item.type === 'stitched' ? item.objectUrl : item.url;
    syncLongStageMode();

    prevNavBtn.style.display = isMulti && state.activeIndex > 0 ? 'inline-flex' : 'none';
    nextNavBtn.style.display = isMulti && state.activeIndex + 1 < state.items.length ? 'inline-flex' : 'none';

    metaBadge.textContent = '';
    const parts = [];
    if (item.type === 'stitched') {
      if (item.wasUnshuffled) {
        metaBadge.appendChild(createIcon('auto_awesome', 14));
        parts.push(t('unshuffledBadge'));
      }
      if (isMulti) parts.push(`#${formatIndexRange(item.indices)}`);
      parts.push(getLayoutLabel(item.layout));
      if (item.width > 0 && item.height > 0) parts.push(`${item.width}×${item.height}`);
    } else {
      parts.push(`#${item.index + 1}`);
      parts.push(t('singleSlide'));
      if (item.width > 0 && item.height > 0) parts.push(`${item.width}×${item.height}`);
    }
    if (isMulti) {
      parts.push(`${state.activeIndex + 1} / ${state.items.length}`);
    }
    const metaText = document.createElement('span');
    metaText.textContent = parts.join(' · ');
    metaBadge.appendChild(metaText);

    if (!isMulti) {
      filmstrip.style.display = 'none';
      filmstrip.textContent = '';
      return;
    }

    filmstrip.style.display = 'flex';
    filmstrip.textContent = '';
    state.items.forEach((entry, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = idx === state.activeIndex;
      btn.className =
        'xas-thumb' +
        (entry.type === 'stitched' ? ' xas-thumb-stitched' : '') +
        (isSelected ? ' xas-thumb-active' : '');
      const label =
        entry.type === 'stitched'
          ? `${t('stitch')} #${formatIndexRange(entry.indices)} (${getLayoutLabel(entry.layout)})`
          : `#${entry.index + 1}`;
      btn.title = label;
      btn.setAttribute('aria-label', label);

      const thumbImg = document.createElement('img');
      thumbImg.className = 'xas-thumb-img';
      thumbImg.src = entry.type === 'stitched' ? entry.objectUrl : entry.thumbUrl;
      thumbImg.alt = label;
      btn.appendChild(thumbImg);

      const tag = document.createElement('span');
      tag.className = 'xas-thumb-tag';
      if (entry.type === 'stitched') {
        tag.appendChild(createIcon('grid_view', 11));
        const tagText = document.createElement('span');
        tagText.textContent = formatIndexRange(entry.indices);
        tag.appendChild(tagText);
      } else {
        tag.textContent = String(entry.index + 1);
      }
      btn.appendChild(tag);

      btn.addEventListener('click', (e) => {
        stopBubble(e);
        if (idx !== state.activeIndex) {
          callbacks.onSelectGalleryItem?.(idx);
        }
      });

      filmstrip.appendChild(btn);
      if (isSelected) {
        btn.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      }
    });
  };

  const renderToolbar = () => {
    toolbar.textContent = '';
    toolbar.classList.toggle('xas-expanded', state.expanded || state.active);

    const pill = document.createElement('div');
    pill.className = 'xas-pill';

    if (state.busy) {
      const spinner = document.createElement('span');
      spinner.className = 'xas-spinner';
      const label = document.createElement('span');
      label.style.padding = '4px 6px';
      label.textContent = t('loading');
      pill.appendChild(spinner);
      pill.appendChild(label);
      toolbar.appendChild(pill);
      return;
    }

    if (!state.active && !state.expanded) {
      pill.classList.add(state.suggested ? 'xas-suggested' : 'xas-collapsed');
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = state.suggested ? 'xas-btn xas-btn-accent' : 'xas-btn';
      if (state.suggested) {
        appendIconLabel(trigger, 'auto_awesome', formatSuggestionLabel(state.suggested), 15);
      } else {
        appendIconLabel(trigger, 'grid_view', t('stitch'), 15);
      }
      trigger.addEventListener('click', (e) => {
        stopBubble(e);
        if (state.suggested) {
          if (state.suggested.isPartial) {
            callbacks.onOpenMixedGallery?.(state.suggested.groups);
          } else {
            callbacks.onSelectLayout(
              state.suggested.layout,
              state.suggested.order,
              state.suggested.wasUnshuffled,
            );
          }
        } else {
          state.expanded = true;
          renderToolbar();
        }
      });
      pill.appendChild(trigger);
      toolbar.appendChild(pill);
      return;
    }

    const activeItem = getActiveItem();
    const isStitchedItem = Boolean(activeItem && activeItem.type === 'stitched');

    // Restore original view button (or collapse if not active)
    const origBtn = document.createElement('button');
    origBtn.type = 'button';
    origBtn.className = state.active ? 'xas-btn' : 'xas-btn xas-btn-active';
    origBtn.textContent = t('original');
    origBtn.addEventListener('click', (e) => {
      stopBubble(e);
      state.expanded = false;
      state.showOrderEditor = false;
      state.selectedSlot = null;
      if (state.active) {
        callbacks.onRestoreOriginal();
      } else {
        renderToolbar();
      }
    });
    pill.appendChild(origBtn);

    if (!state.active) {
      for (const layout of fullLayouts) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'xas-btn';
        btn.textContent = getLayoutLabel(layout);
        btn.addEventListener('click', (e) => {
          stopBubble(e);
          callbacks.onSelectLayout(layout, null, false);
        });
        pill.appendChild(btn);
      }

      const autoBtn = document.createElement('button');
      autoBtn.type = 'button';
      autoBtn.className = 'xas-btn xas-btn-accent';
      appendIconLabel(autoBtn, 'auto_awesome', t('auto'), 15);
      autoBtn.addEventListener('click', (e) => {
        stopBubble(e);
        callbacks.onAutoSolve();
      });
      pill.appendChild(autoBtn);
    } else {
      if (isStitchedItem) {
        const groupLayouts = getAvailableLayouts(activeItem.indices.length);
        for (const layout of groupLayouts) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = activeItem.layout === layout ? 'xas-btn xas-btn-active' : 'xas-btn';
          btn.textContent = getLayoutLabel(layout);
          btn.addEventListener('click', (e) => {
            stopBubble(e);
            callbacks.onSelectLayout(layout, null, false);
          });
          pill.appendChild(btn);
        }
      }

      const sep = document.createElement('span');
      sep.className = 'xas-sep';
      pill.appendChild(sep);

      if (isStitchedItem) {
        pill.appendChild(
          makeIconButton({
            icon: 'swap_horiz',
            title: t('orderBtnTitle'),
            active: state.showOrderEditor,
            onClick: () => {
              state.showOrderEditor = !state.showOrderEditor;
              state.selectedSlot = null;
              renderToolbar();
            },
          }),
        );
      }

      pill.appendChild(
        makeIconButton({
          icon: 'zoom_in',
          title: t('zoomTitle'),
          onClick: callbacks.onOpenLightbox,
        }),
      );
      pill.appendChild(
        makeIconButton({
          icon: 'content_copy',
          title: t('copyTitle'),
          onClick: callbacks.onCopy,
        }),
      );
      pill.appendChild(
        makeIconButton({
          icon: 'download',
          title: t('downloadTitle'),
          onClick: callbacks.onDownload,
        }),
      );
    }

    pill.appendChild(
      makeIconButton({
        icon: 'settings',
        title: t('settingsTitle'),
        onClick: callbacks.onOpenSettings,
      }),
    );

    toolbar.appendChild(pill);

    // Optional inline tile-order swapper bar for the active stitched item
    if (isStitchedItem && state.showOrderEditor) {
      const orderBar = document.createElement('div');
      orderBar.className = 'xas-order-bar';

      const hint = document.createElement('span');
      hint.className = 'xas-order-hint';
      hint.textContent = t('orderHint');
      orderBar.appendChild(hint);

      activeItem.order.forEach((localIdx, slotPos) => {
        const origTweetIdx = activeItem.indices[localIdx];
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className =
          state.selectedSlot === slotPos ? 'xas-slot-chip xas-slot-selected' : 'xas-slot-chip';
        chip.textContent = String(origTweetIdx + 1);
        chip.addEventListener('click', (e) => {
          stopBubble(e);
          if (state.selectedSlot === null) {
            state.selectedSlot = slotPos;
            renderToolbar();
            return;
          }
          if (state.selectedSlot === slotPos) {
            state.selectedSlot = null;
            renderToolbar();
            return;
          }
          const nextOrder = activeItem.order.slice();
          const a = state.selectedSlot;
          [nextOrder[a], nextOrder[slotPos]] = [nextOrder[slotPos], nextOrder[a]];
          state.selectedSlot = null;
          callbacks.onChangeOrder(nextOrder);
        });
        orderBar.appendChild(chip);
      });

      const autoOrderBtn = document.createElement('button');
      autoOrderBtn.type = 'button';
      autoOrderBtn.className = 'xas-btn xas-btn-accent';
      appendIconLabel(autoOrderBtn, 'auto_awesome', t('autoOrder'), 14);
      autoOrderBtn.addEventListener('click', (e) => {
        stopBubble(e);
        callbacks.onAutoSolve(activeItem.layout);
      });
      orderBar.appendChild(autoOrderBtn);

      const resetOrderBtn = document.createElement('button');
      resetOrderBtn.type = 'button';
      resetOrderBtn.className = 'xas-btn';
      appendIconLabel(resetOrderBtn, 'restart_alt', t('resetOrder'), 14);
      resetOrderBtn.addEventListener('click', (e) => {
        stopBubble(e);
        callbacks.onChangeOrder(Array.from({ length: activeItem.indices.length }, (_, i) => i));
      });
      orderBar.appendChild(resetOrderBtn);

      toolbar.appendChild(orderBar);
    }
  };

  renderToolbar();

  const showGallery = ({ items, activeIndex = 0 }) => {
    state.active = true;
    state.busy = false;
    state.items = items;
    state.activeIndex = Math.max(0, Math.min(items.length - 1, activeIndex));
    const current = getActiveItem();
    if (!current || current.type !== 'stitched') {
      state.showOrderEditor = false;
      state.selectedSlot = null;
    }

    updateStageView();
    stage.style.display = 'flex';
    container.classList.add('xas-active');
    renderToolbar();
  };

  return {
    setBusy(isBusy) {
      state.busy = isBusy;
      renderToolbar();
    },
    setSuggested(suggestion) {
      state.suggested = suggestion;
      renderToolbar();
    },
    setLongPreviewEnabled(enabled) {
      const next = Boolean(enabled);
      if (state.longPreviewEnabled === next) return;
      state.longPreviewEnabled = next;
      syncLongStageMode();
    },
    showGallery,
    showOriginal() {
      state.active = false;
      state.busy = false;
      state.showOrderEditor = false;
      state.selectedSlot = null;
      state.items = [];
      state.activeIndex = 0;
      stage.style.display = 'none';
      container.classList.remove('xas-active');
      renderToolbar();
    },
    destroy() {
      container.classList.remove('xas-active', 'xas-root');
      stage.remove();
      toolbar.remove();
    },
  };
}

function formatVideoProgressText(info) {
  if (!info) return '';
  if (info.stage === 'fetch') return t('stageFetch');
  const pct =
    typeof info.progress === 'number' ? `${Math.round(info.progress * 100)}%` : '';
  if (info.stage === 'extract') {
    return `${t('stageExtract')} ${pct}`.trim();
  }
  if (info.stage === 'encode') {
    return `${t('stageEncode')} ${pct}`.trim();
  }
  return pct || t('stageFetch');
}

/**
 * Manage the floating GIF / MP4 export toolbar overlaid on an X GIF or video player.
 */
export function createVideoUI(videoTarget, callbacks) {
  const { container } = videoTarget;
  container.classList.add('xas-video-root');

  const toolbar = document.createElement('div');
  toolbar.className = 'xas-injected xas-video-toolbar';

  for (const evtName of ['click', 'pointerdown', 'mousedown', 'touchstart']) {
    toolbar.addEventListener(evtName, (e) => {
      if (evtName === 'click') {
        stopBubble(e);
      } else {
        e.stopPropagation();
      }
    });
  }

  container.appendChild(toolbar);

  const state = {
    classification: videoTarget.classification || 'video',
    expanded: false,
    visible: videoTarget.visible !== false,
    busy: null, // null | { stage, progress, frame, total }
  };

  let progressLabelEl = null;
  let progressBarEl = null;

  const updateProgressDom = () => {
    if (!state.busy || !progressLabelEl || !progressBarEl) return;
    progressLabelEl.textContent = formatVideoProgressText(state.busy);
    if (typeof state.busy.progress === 'number') {
      progressBarEl.classList.remove('xas-m3-progress-indeterminate');
      const pct = Math.max(0, Math.min(100, Math.round(state.busy.progress * 100)));
      progressBarEl.style.width = `${pct}%`;
    } else {
      progressBarEl.classList.add('xas-m3-progress-indeterminate');
      progressBarEl.style.width = '';
    }
  };

  const render = () => {
    toolbar.style.display = state.visible ? 'flex' : 'none';
    if (!state.visible) return;

    progressLabelEl = null;
    progressBarEl = null;
    toolbar.textContent = '';
    toolbar.classList.toggle(
      'xas-expanded',
      Boolean(state.busy) || state.expanded || state.classification !== 'video',
    );

    const pill = document.createElement('div');

    if (state.busy) {
      pill.className = 'xas-pill xas-progress-pill';

      const row = document.createElement('div');
      row.className = 'xas-progress-row';

      const spinner = document.createElement('span');
      spinner.className = 'xas-spinner';

      progressLabelEl = document.createElement('span');
      progressLabelEl.className = 'xas-progress-label';

      const cancelBtn = makeIconButton({
        icon: 'stop',
        title: t('cancelGifTitle'),
        size: 14,
        onClick: () => callbacks.onCancel?.(),
      });

      row.appendChild(spinner);
      row.appendChild(progressLabelEl);
      row.appendChild(cancelBtn);

      const track = document.createElement('div');
      track.className = 'xas-m3-progress-track';
      progressBarEl = document.createElement('div');
      progressBarEl.className = 'xas-m3-progress-bar';
      track.appendChild(progressBarEl);

      pill.appendChild(row);
      pill.appendChild(track);
      toolbar.appendChild(pill);
      updateProgressDom();
      return;
    }

    if (state.classification === 'native_gif' || state.classification === 'gif_like_video') {
      pill.className = 'xas-pill xas-suggested';

      const gifBtn = document.createElement('button');
      gifBtn.type = 'button';
      gifBtn.className = 'xas-btn xas-btn-accent';
      const isGifLike = state.classification === 'gif_like_video';
      gifBtn.title = isGifLike ? t('saveGifLikeTitle') : t('saveGifTitle');
      appendIconLabel(gifBtn, isGifLike ? 'auto_awesome' : 'gif_box', t('gifLabel'), 15);
      gifBtn.addEventListener('click', (e) => {
        stopBubble(e);
        callbacks.onExportGif?.();
      });

      const sep = document.createElement('span');
      sep.className = 'xas-sep';

      const mp4Btn = document.createElement('button');
      mp4Btn.type = 'button';
      mp4Btn.className = 'xas-btn';
      mp4Btn.title = t('downloadMp4Title');
      mp4Btn.textContent = t('mp4Label');
      mp4Btn.addEventListener('click', (e) => {
        stopBubble(e);
        callbacks.onDownloadMp4?.();
      });

      pill.appendChild(gifBtn);
      pill.appendChild(sep);
      pill.appendChild(mp4Btn);
      pill.appendChild(
        makeIconButton({
          icon: 'settings',
          title: t('settingsTitle'),
          size: 15,
          onClick: () => callbacks.onOpenSettings?.(),
        }),
      );
      toolbar.appendChild(pill);
      return;
    }

    if (!state.expanded) {
      pill.className = 'xas-pill xas-collapsed';
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'xas-btn';
      trigger.title = t('expandVideoToolsTitle');
      appendIconLabel(trigger, 'gif_box', t('gifLabel'), 15);
      trigger.addEventListener('click', (e) => {
        stopBubble(e);
        state.expanded = true;
        render();
      });
      pill.appendChild(trigger);
      toolbar.appendChild(pill);
      return;
    }

    pill.className = 'xas-pill';
    const exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.className = 'xas-btn xas-btn-accent';
    exportBtn.title = t('saveGifTitle');
    appendIconLabel(exportBtn, 'gif_box', t('exportGifLabel'), 15);
    exportBtn.addEventListener('click', (e) => {
      stopBubble(e);
      callbacks.onExportGif?.();
    });

    const mp4Btn = document.createElement('button');
    mp4Btn.type = 'button';
    mp4Btn.className = 'xas-btn';
    mp4Btn.title = t('downloadMp4Title');
    appendIconLabel(mp4Btn, 'movie', t('mp4Label'), 15);
    mp4Btn.addEventListener('click', (e) => {
      stopBubble(e);
      callbacks.onDownloadMp4?.();
    });

    pill.appendChild(exportBtn);
    pill.appendChild(mp4Btn);
    pill.appendChild(
      makeIconButton({
        icon: 'settings',
        title: t('settingsTitle'),
        size: 15,
        onClick: () => callbacks.onOpenSettings?.(),
      }),
    );
    pill.appendChild(
      makeIconButton({
        icon: 'close',
        title: t('collapseVideoToolsTitle'),
        size: 15,
        onClick: () => {
          state.expanded = false;
          render();
        },
      }),
    );
    toolbar.appendChild(pill);
  };

  render();

  return {
    setClassification(kind) {
      if (state.classification === kind) return;
      state.classification = kind;
      render();
    },
    setProgress(info) {
      if (info && state.busy && progressLabelEl && progressBarEl) {
        state.busy = info;
        updateProgressDom();
        return;
      }
      state.busy = info || null;
      render();
    },
    setVisible(visible) {
      const next = Boolean(visible);
      if (state.visible === next) return;
      state.visible = next;
      render();
    },
    destroy() {
      container.classList.remove('xas-video-root');
      toolbar.remove();
    },
  };
}

/**
 * Manage the floating Long-Image Reader entry pill and optional click
 * interception on a native X tall photo ([data-testid="tweetPhoto"]).
 */
export function createLongImageUI(target, callbacks) {
  const { photoNode, isMultiPhoto, width, height } = target;
  let addedStaticFix = false;
  try {
    if (window.getComputedStyle(photoNode).position === 'static') {
      photoNode.classList.add('xas-long-static-fix');
      addedStaticFix = true;
    }
  } catch (_) {
    // Keep native positioning untouched if computed style is unavailable.
  }
  photoNode.classList.add('xas-long-root');

  const toolbar = document.createElement('div');
  toolbar.className = isMultiPhoto
    ? 'xas-injected xas-long-toolbar xas-long-toolbar-left'
    : 'xas-injected xas-long-toolbar';

  for (const evtName of ['click', 'pointerdown', 'mousedown', 'touchstart']) {
    toolbar.addEventListener(evtName, (e) => {
      if (evtName === 'click') {
        stopBubble(e);
      } else {
        e.stopPropagation();
      }
    });
  }

  const pill = document.createElement('div');
  pill.className = 'xas-pill xas-suggested';

  const triggerBtn = document.createElement('button');
  triggerBtn.type = 'button';
  triggerBtn.className = 'xas-btn xas-btn-accent';
  const dimSuffix = width > 0 && height > 0 ? ` (${width}×${height})` : '';
  const btnTitle = `${t('longPillTitle')}${dimSuffix}`;
  triggerBtn.title = btnTitle;
  triggerBtn.setAttribute('aria-label', btnTitle);
  appendIconLabel(triggerBtn, 'height', t('longPillLabel'), 15);
  triggerBtn.addEventListener('click', (e) => {
    stopBubble(e);
    callbacks.onOpenReader?.();
  });

  pill.appendChild(triggerBtn);
  toolbar.appendChild(pill);
  photoNode.appendChild(toolbar);

  const state = {
    visible: target.visible !== false,
    interceptClick: Boolean(target.interceptClick),
  };

  const syncState = () => {
    toolbar.style.display = state.visible ? 'flex' : 'none';
    photoNode.classList.toggle('xas-long-clickable', state.visible && state.interceptClick);
  };

  const onPhotoClickCapture = (e) => {
    if (!state.visible || !state.interceptClick) return;
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (e.target.closest('.xas-injected, button, [role="button"]')) return;
    if (photoNode.closest('.xas-root.xas-active')) return;
    stopBubble(e);
    callbacks.onOpenReader?.();
  };

  photoNode.addEventListener('click', onPhotoClickCapture, true);
  syncState();

  return {
    setConfig({ visible, interceptClick }) {
      state.visible = Boolean(visible);
      state.interceptClick = Boolean(interceptClick);
      syncState();
    },
    destroy() {
      photoNode.removeEventListener('click', onPhotoClickCapture, true);
      photoNode.classList.remove('xas-long-root', 'xas-long-clickable');
      if (addedStaticFix) {
        photoNode.classList.remove('xas-long-static-fix');
      }
      toolbar.remove();
    },
  };
}
