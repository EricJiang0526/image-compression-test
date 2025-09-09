import { encode as encodePNG } from '@jsquash/png';

// 某些版本返回 Uint8Array；做个小工具拿到“刚好长度”的 ArrayBuffer 用于 transfer
const toArrayBuffer = (out) => {
  if (out instanceof ArrayBuffer) return out;
  if (out?.buffer) {
    return out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength);
  }
  // 最兜底：复制一份
  return new Uint8Array(out).buffer;
};

self.onmessage = async (e) => {
  const { jobId, buffer, type, name, options = {} } = e.data || {};
  try {
    const { width, height, pngOptions = {} } = options;

    // 1) 在 worker 内解码
    const blob = new Blob([buffer], { type: type || 'image/*' });
    const bitmap = await createImageBitmap(blob);

    // 2) 计算目标尺寸（等比）
    let targetW = bitmap.width;
    let targetH = bitmap.height;
    if (width && height) {
      targetW = width;
      targetH = height;
    } else if (width) {
      targetW = width;
      targetH = Math.round((bitmap.height / bitmap.width) * width);
    } else if (height) {
      targetH = height;
      targetW = Math.round((bitmap.width / bitmap.height) * height);
    }

    // 3) OffscreenCanvas 绘制+取像素
    const canvas = new OffscreenCanvas(targetW, targetH);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    const imageData = ctx.getImageData(0, 0, targetW, targetH);

    // 4) WASM 编码 PNG
    const encoded = await encodePNG(imageData, pngOptions);
    const outBuf = toArrayBuffer(encoded);

    // 5) 回主线程（transfer outBuf）
    self.postMessage(
      {
        jobId,
        name: (name || 'image').replace(/\.[^/.]+$/, '') + '.png',
        type: 'image/png',
        width: targetW,
        height: targetH,
        buffer: outBuf
      },
      [outBuf]
    );
  } catch (err) {
    self.postMessage({
      jobId,
      error: err?.message || String(err)
    });
  }
};
