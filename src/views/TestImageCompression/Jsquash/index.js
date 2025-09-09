import { encode as encodePNG } from '@jsquash/png';

/**
 * 使用 @jsquash/png 压缩/转码为 PNG（可选缩放）
 * @param {File} file            原始图片 File（任意格式）
 * @param {Object} [options]
 * @param {number} [options.width]   目标宽度（与height二选一或都给；只给一边则等比缩放）
 * @param {number} [options.height]  目标高度
 * @param {boolean} [options.returnFile=true] 是否返回 File（否则返回 Blob）
 * @param {Object} [options.pngOptions]  直接透传给 encodePNG 的参数（不同版本选项名可能不同，留空即可）
 * @returns {Promise<Blob|File>}
 */
export async function compressToPNG(file, options = {}) {
  const { width, height, returnFile = true, pngOptions = {} } = options;

  // 1) 用 createImageBitmap 高效解码
  const bitmap = await createImageBitmap(file);
  let targetW = bitmap.width;
  let targetH = bitmap.height;

  if (width && height) {
    targetW = width;
    targetH = height;
  } else if (width && !height) {
    targetW = width;
    targetH = Math.round((bitmap.height / bitmap.width) * width);
  } else if (!width && height) {
    targetH = height;
    targetW = Math.round((bitmap.width / bitmap.height) * height);
  }

  // 2) 画到 canvas（可选缩放）
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bitmap, 0, 0, targetW, targetH);

  // 3) 拿到 ImageData
  const imageData = ctx.getImageData(0, 0, targetW, targetH);

  // 4) 用 @jsquash/png 编码（WASM）
  //    encodePNG 返回 ArrayBuffer/Uint8Array（取决于版本），统一包一层 Blob
  const pngBuffer = await encodePNG(imageData, pngOptions);
  const pngBlob = new Blob([pngBuffer], { type: 'image/png' });

  const compressedFile = new File([pngBlob], 'test2.png', { type: 'image/png' });

  console.log('原始大小:', (file.size / 1024 / 1024).toFixed(2), 'MB');
  console.log('压缩后大小:', (compressedFile.size / 1024 / 1024).toFixed(2), 'MB');

  return URL.createObjectURL(compressedFile);

  // 5) 需要 File 就包成 File；文件名后缀改为 .png
  // if (returnFile) {
  //   return new File([pngBlob], 'test2.png', { type: 'image/png' });
  // }
  // return pngBlob;
}
