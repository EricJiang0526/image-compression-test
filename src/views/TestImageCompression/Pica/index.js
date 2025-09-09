import { nanoid } from 'nanoid';

const worker = new Worker(new URL('./pica.worker.js', import.meta.url), { type: 'module' });

export function compressWithWorker(file, { maxWidth = 1600, type = 'image/webp', quality = 1 } = {}) {
  return new Promise(async (resolve, reject) => {
    const id = nanoid();
    const buf = await file.arrayBuffer(); // 输入用 ArrayBuffer，便于 transferable

    const onMessage = (e) => {
      const { id: rid, out, mime, w, h, error } = e.data || {};
      if (rid !== id) return;
      worker.removeEventListener('message', onMessage);
      if (error) return reject(new Error(error));

      const outBlob = new Blob([out], { type: mime });
      const ext = mime.includes('png') ? '.png' : mime.includes('webp') ? '.webp' : '.jpg';
      const outFile = new File([outBlob], file.name.replace(/\.\w+$/, ext), { type: mime });
      resolve({ file: outFile, width: w, height: h });
    };

    worker.addEventListener('message', onMessage);
    worker.postMessage({ id, buf, name: file.name, type, quality, maxWidth }, [buf]); // transferable
  });
}

export async function handleImageUpload(file) {
  try {
    const start = performance.now();
    const resizedFile = await compressWithWorker(file, 1600, 0.8);
    const end = performance.now();

    console.log(resizedFile);

    const localUrl = URL.createObjectURL(resizedFile.file);

    console.log('原始大小:', (file.size / 1024 / 1024).toFixed(2), 'MB');
    console.log('压缩后大小:', (resizedFile.file.size / 1024 / 1024).toFixed(2), 'MB');
    console.log('耗时:', (end - start).toFixed(2), 'ms');

    return localUrl;
  } catch (error) {
    console.error('压缩失败:', error);
  }
}
