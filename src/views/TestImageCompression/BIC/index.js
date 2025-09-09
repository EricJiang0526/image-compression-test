import imageCompression from 'browser-image-compression';
import Compressor from 'compressorjs';

export async function handleImageUpload(file) {
  // 压缩配置
  const options = {
    maxWidthOrHeight: 1600,
    initialQuality: 0.8,
    fileType: 'image/jpeg',
    alwaysKeepResolution: false,
    // onProgress: (p) => console.log('progress', p),
    useWebWorker: true // 启用 Web Worker，不阻塞 UI
  };

  try {
    // 压缩
    const start = performance.now();
    const compressedFile = await imageCompression(file, options);
    const end = performance.now();

    const localUrl = URL.createObjectURL(compressedFile);

    // 比较前后大小
    console.log('原始大小:', (file.size / 1024 / 1024).toFixed(2), 'MB');
    console.log('压缩后大小:', (compressedFile.size / 1024 / 1024).toFixed(2), 'MB');
    console.log('耗时:', (end - start).toFixed(2), 'ms');

    return localUrl;
  } catch (error) {
    console.error('压缩失败:', error);
  }
}
