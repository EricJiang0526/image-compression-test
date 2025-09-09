import imageCompression from 'browser-image-compression';

export async function handleImageUpload(file, customOptions = {}) {
  const workerScript = new URL('browser-image-compression/dist/browser-image-compression.js', import.meta.url);
  // 压缩配置
  const options = {
    maxWidthOrHeight: customOptions.size ? Number(customOptions.size) : 0,
    initialQuality: customOptions.quality ? Number(customOptions.quality) : 0.8,
    fileType: customOptions.type || file.type,
    alwaysKeepResolution: false,
    libURL: workerScript.href,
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
    console.log('压缩率:', ((1 - compressedFile.size / file.size) * 100).toFixed(2), '%');

    // console.log('耗时:', (end - start).toFixed(2), 'ms');

    return localUrl;
  } catch (error) {
    console.error('压缩失败:', error);
  }
}
