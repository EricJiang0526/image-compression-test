import { decode, encode } from '@jsquash/jpeg';

// 压缩逻辑
export async function compressJpeg(file, quality = 80) {
  // 1. 读取文件为ArrayBuffer
  const arrayBuffer = await file.arrayBuffer();

  // 2. 解码：将JPEG二进制数据转为像素数据（RGBA）
  const decoded = await decode(arrayBuffer);
  // decoded 包含 { data: Uint8Array, width: number, height: number }

  // 3. 编码：将像素数据重新压缩为JPEG
  const compressedBuffer = await encode(decoded, {
    quality: 80, // 核心参数：0-100，数值越低压缩率越高
    optimizeCoding: true, // 优化霍夫曼编码表（减小体积）
    progressive: true // 生成渐进式JPEG
  });

  const blob = new Blob([compressedBuffer], { type: 'image/jpeg' });

  const localUrl = URL.createObjectURL(blob);

  console.log('原始大小:', (file.size / 1024 / 1024).toFixed(2), 'MB');
  console.log('压缩后大小:', (blob.size / 1024 / 1024).toFixed(2), 'MB');

  return localUrl;
}
