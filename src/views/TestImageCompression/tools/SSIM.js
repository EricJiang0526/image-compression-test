// 1) 生成 1D 高斯核
function gaussianKernel1D(size = 11, sigma = 1.5) {
  const half = Math.floor(size / 2);
  const k = new Float32Array(size);
  let sum = 0;
  for (let i = -half; i <= half; i++) {
    const v = Math.exp(-(i * i) / (2 * sigma * sigma));
    k[i + half] = v;
    sum += v;
  }
  for (let i = 0; i < size; i++) k[i] /= sum;
  return k;
}

// 2) 可分离卷积（边界 clamp）
function separableConvolve(src, w, h, k1d) {
  const half = Math.floor(k1d.length / 2);
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);

  // 横向
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let t = -half; t <= half; t++) {
        const xx = Math.min(w - 1, Math.max(0, x + t));
        s += src[row + xx] * k1d[t + half];
      }
      tmp[row + x] = s;
    }
  }
  // 纵向
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let t = -half; t <= half; t++) {
        const yy = Math.min(h - 1, Math.max(0, y + t));
        s += tmp[yy * w + x] * k1d[t + half];
      }
      out[y * w + x] = s;
    }
  }
  return out;
}

// 3) 将 ImageData 转亮度数组（Float32, 0..255），忽略 alpha
function toLumaArray(imgData) {
  const { data, width: w, height: h } = imgData;
  const Y = new Float32Array(w * h);
  for (let i = 0, p = 0; i < Y.length; i++, p += 4) {
    Y[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  }
  return Y;
}

// 4) 窗口化高斯 SSIM（Y 通道）
function ssimGaussianY(A, B, { size = 11, sigma = 1.5 } = {}) {
  if (A.width !== B.width || A.height !== B.height) throw new Error('size mismatch');
  const w = A.width,
    h = A.height;
  const Y1 = toLumaArray(A);
  const Y2 = toLumaArray(B);

  const k = gaussianKernel1D(size, sigma);

  // 局部均值
  const mu1 = separableConvolve(Y1, w, h, k);
  const mu2 = separableConvolve(Y2, w, h, k);

  // 二阶项的期望
  const Y1_sq = new Float32Array(Y1.length);
  const Y2_sq = new Float32Array(Y2.length);
  const Y12 = new Float32Array(Y1.length);
  for (let i = 0; i < Y1.length; i++) {
    const a = Y1[i],
      b = Y2[i];
    Y1_sq[i] = a * a;
    Y2_sq[i] = b * b;
    Y12[i] = a * b;
  }
  const mu1_sq = new Float32Array(mu1.length);
  const mu2_sq = new Float32Array(mu2.length);
  const mu1_mu2 = new Float32Array(mu1.length);
  for (let i = 0; i < mu1.length; i++) {
    mu1_sq[i] = mu1[i] * mu1[i];
    mu2_sq[i] = mu2[i] * mu2[i];
    mu1_mu2[i] = mu1[i] * mu2[i];
  }
  const sigma1_sq = separableConvolve(Y1_sq, w, h, k);
  const sigma2_sq = separableConvolve(Y2_sq, w, h, k);
  const sigma12 = separableConvolve(Y12, w, h, k);

  // Var/Cov = E[x^2] - (E[x])^2
  for (let i = 0; i < mu1.length; i++) {
    sigma1_sq[i] = Math.max(0, sigma1_sq[i] - mu1_sq[i]); // 数值误差防负
    sigma2_sq[i] = Math.max(0, sigma2_sq[i] - mu2_sq[i]);
    sigma12[i] = sigma12[i] - mu1_mu2[i];
  }

  // SSIM map & mean
  const L = 255,
    K1 = 0.01,
    K2 = 0.03;
  const C1 = (K1 * L) ** 2,
    C2 = (K2 * L) ** 2;
  let sum = 0;
  for (let i = 0; i < mu1.length; i++) {
    const num = (2 * mu1_mu2[i] + C1) * (2 * sigma12[i] + C2);
    const den = (mu1_sq[i] + mu2_sq[i] + C1) * (sigma1_sq[i] + sigma2_sq[i] + C2);
    sum += den > 0 ? num / den : 1; // 避免除0
  }
  return sum / mu1.length; // 平均 SSIM
}
