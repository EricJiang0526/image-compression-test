import { nanoid } from 'nanoid';

/**
 * 图片压缩服务，使用Web Worker处理
 */
export class ImageCompressionService {
  constructor() {
    // 创建Web Worker实例
    this.worker = new Worker(new URL('./worker.js', import.meta.url), {
      type: 'module' // 支持ES模块语法
    });
  }

  /**
   * 压缩图片
   * @param {File} file - 原始图片文件
   * @param {string} targetType - 目标类型 ('jpeg' | 'png' | 'webp')
   * @param {Object} [encodeOptions] - 编码选项
   * @returns {Promise<Blob>} 压缩后的图片Blob
   */
  compress(file, targetType, encodeOptions = {}) {
    const taskId = nanoid();
    return new Promise((resolve, reject) => {
      // 监听Worker返回的结果
      const handleMessage = (e) => {
        if (e.data.taskId !== taskId) {
          // 不是当前任务的结果，忽略
          return;
        }
        if (e.data.success) {
          // 用转移过来的ArrayBuffer重建Blob
          const blob = new Blob([e.data.buffer], { type: e.data.type });
          const localUrl = URL.createObjectURL(blob);

          console.log('原始大小:', (file.size / 1024 / 1024).toFixed(2), 'MB');
          console.log('压缩后大小:', (blob.size / 1024 / 1024).toFixed(2), 'MB');
          console.log('压缩率:', ((1 - blob.size / file.size) * 100).toFixed(2), '%');

          resolve(localUrl);
        } else {
          reject(new Error(e.data.error));
        }
        // 移除事件监听，避免内存泄漏
        this.worker.removeEventListener('message', handleMessage);
      };

      this.worker.addEventListener('message', handleMessage);

      // 向Worker发送消息
      this.worker.postMessage({
        taskId,
        file,
        targetType,
        encodeOptions,
        maxWidth: encodeOptions.width
      });
    });
  }

  /**
   * 销毁Worker实例，释放资源
   */
  destroy() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }
}

// 使用示例
// const compressor = new ImageCompressionService();
//
// // 在文件上传时使用
// async function handleFileUpload(file) {
//   try {
//     const compressedBlob = await compressor.compress(file, 'webp', { quality: 70 });
//     console.log('压缩完成', compressedBlob);
//     // 处理压缩后的Blob（如上传到服务器）
//   } catch (error) {
//     console.error('压缩失败', error);
//   } finally {
//     // 不需要时销毁Worker
//     compressor.destroy();
//   }
// }
