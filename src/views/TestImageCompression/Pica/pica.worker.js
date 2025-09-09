import pica from 'pica';

// 单例：避免每条消息都 new 一次
const P = pica({
  features: ['wasm', 'ww', 'js'],
  // Worker 环境下，给 pica 用的内部临时画布工厂
  createCanvas: (w, h) => new OffscreenCanvas(w, h)
});

self.onmessage = async (e) => {
  const { id, buf, type = 'image/webp', quality = 1, maxWidth = 1600 } = e.data || {};
  try {
    // 还原输入数据
    const inBlob = new Blob([buf]); // 确保是 Blob
    const bmp = await createImageBitmap(inBlob); // 直接用 ImageBitmap 作为源

    // 目标尺寸（不放大）
    const scale = Math.min(1, maxWidth / bmp.width);
    const w = Math.max(1, Math.round(bmp.width * scale));
    const h = Math.max(1, Math.round(bmp.height * scale));

    // 只创建目标画布；源直接传 bmp
    const dst = new OffscreenCanvas(w, h);
    // 提前建好带 willReadFrequently 的 context（已有 context 时，pica 会复用）
    dst.getContext('2d', { willReadFrequently: true });

    // 直接从 ImageBitmap → OffscreenCanvas
    await P.resize(bmp, dst, { quality: 3, alpha: false });

    // 编码（优先 OffscreenCanvas 的 convertToBlob）
    const outBlob = dst.convertToBlob
      ? await dst.convertToBlob({ type, quality })
      : await new Promise((res) => dst.toBlob(res, type, quality));

    const out = await outBlob.arrayBuffer(); // 用 transferable 回主线程
    self.postMessage({ id, out, mime: outBlob.type, w, h }, [out]);
  } catch (err) {
    self.postMessage({ id, error: String(err?.message || err) });
  }
};
