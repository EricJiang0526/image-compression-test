function psnrRGB(imgA, imgB) {
  // 校验图片尺寸是否一致（与psnrY8保持相同的前置校验）
  if (imgA.width !== imgB.width || imgA.height !== imgB.height) {
    throw new Error('Image sizes differ');
  }

  const a = imgA.data; // 图像A的像素数据（Uint8ClampedArray，格式为[R, G, B, A, R, G, B, A, ...]）
  const b = imgB.data; // 图像B的像素数据
  const pixelCount = imgA.width * imgA.height; // 总像素数
  const channelCount = 3; // 只计算RGB三个通道（忽略Alpha通道）
  let totalSSE = 0; // 所有通道的平方误差总和

  // 遍历每个像素的RGB通道
  for (let i = 0; i < pixelCount; i++) {
    const baseIndex = i * 4; // 每个像素占4个位置（R, G, B, A）

    // 计算R通道的平方误差
    const rDiff = a[baseIndex] - b[baseIndex];
    totalSSE += rDiff * rDiff;

    // 计算G通道的平方误差
    const gDiff = a[baseIndex + 1] - b[baseIndex + 1];
    totalSSE += gDiff * gDiff;

    // 计算B通道的平方误差
    const bDiff = a[baseIndex + 2] - b[baseIndex + 2];
    totalSSE += bDiff * bDiff;
  }

  // 计算所有通道的平均均方误差（MSE）
  const mse = totalSSE / (pixelCount * channelCount);

  // 处理完全相同的情况
  if (mse === 0) return Infinity;

  // 计算PSNR（像素最大值为255，与psnrY8保持一致）
  const MAX = 255;
  return 10 * Math.log10((MAX * MAX) / mse);
}

// ③ PSNR-Y（只在亮度通道上算，更贴近主观感知）
function psnrY8(imgA, imgB) {
  if (imgA.width !== imgB.width || imgA.height !== imgB.height) {
    throw new Error('Image sizes differ');
  }
  const a = imgA.data,
    b = imgB.data;
  const n = imgA.width * imgA.height;
  let sse = 0;
  for (let i = 0; i < n; i++) {
    const j = i * 4;
    const ya = 0.299 * a[j] + 0.587 * a[j + 1] + 0.114 * a[j + 2];
    const yb = 0.299 * b[j] + 0.587 * b[j + 1] + 0.114 * b[j + 2];
    const d = ya - yb;
    sse += d * d;
  }
  const mse = sse / n;
  if (mse === 0) return Infinity;
  const MAX = 255;
  return 10 * Math.log10((MAX * MAX) / mse);
}

function toImageData(img, targetW = img.naturalWidth || img.width, targetH = img.naturalHeight || img.height) {
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  // 如需把透明合成到白底：先 fillRect 再 drawImage
  // ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);
  return ctx.getImageData(0, 0, targetW, targetH);
}

export async function comparePSNR(imgEl1, imgEl2) {
  // 确保同尺寸：把第二张按第一张的宽高绘制
  const a = toImageData(imgEl1);
  const b = toImageData(imgEl2, a.width, a.height);

  console.log('PSNR :', psnrRGB(a, b).toFixed(2), 'dB');
}

export function calculatePSNR(imgA, imgB, useYUV = false) {
  if (imgA.width !== imgB.width || imgA.height !== imgB.height) {
    throw new Error('Image sizes differ');
  }
  const a = imgA.data,
    b = imgB.data;
  const n = imgA.width * imgA.height;
  let sse = 0;

  for (let i = 0; i < n; i++) {
    const j = i * 4; // RGBA格式，每个像素4字节（R、G、B、A）

    if (useYUV) {
      // 仅计算Y亮度通道（符合人眼感知）
      const ya = 0.299 * a[j] + 0.587 * a[j + 1] + 0.114 * a[j + 2];
      const yb = 0.299 * b[j] + 0.587 * b[j + 1] + 0.114 * b[j + 2];
      const d = ya - yb;
      sse += d * d;
    } else {
      // 计算RGB三通道均方误差
      for (let c = 0; c < 3; c++) {
        // R、G、B通道
        const da = a[j + c];
        const db = b[j + c];
        const d = da - db;
        sse += d * d;
      }
    }
  }

  const mse = sse / (n * (useYUV ? 1 : 3)); // 单通道或三通道平均
  if (mse === 0) return Infinity;
  const MAX = 255;
  return 10 * Math.log10((MAX * MAX) / mse);
}
