import ssim from 'ssim.js';

let width = 0;
let height = 0;

async function loadImage(url) {
  // 创建Image对象加载图片
  const img = new Image();
  // 处理跨域图片（如果需要）
  img.crossOrigin = 'anonymous';

  // 等待图片加载完成
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error(`无法加载图片: ${url}`));
    img.src = url; // 触发加载
  });

  // 创建Canvas用于提取像素数据
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  // 设置Canvas尺寸与图片一致
  if (width && height) {
    canvas.width = width;
    canvas.height = height;
  } else {
    canvas.width = img.width;
    canvas.height = img.height;
    width = img.width;
    height = img.height;
  }

  // 将图片绘制到Canvas
  ctx.drawImage(img, 0, 0);

  // 获取ImageData（包含data: Uint8ClampedArray，width，height）
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

export async function compareImages(url1, url2) {
  try {
    // 加载两张图片的像素数据
    // const [imgData1, imgData2] = await Promise.all([loadImage(url1), loadImage(url2)]);
    const imgData1 = await loadImage(url1);
    const imgData2 = await loadImage(url2);

    // 使用ssim.js计算SSIM
    const { mssim } = ssim(imgData1, imgData2);

    return { mssim };
  } catch (error) {
    console.error('比较图片失败:', error);
    throw error;
  }
}
