import { encode as encodeJpeg } from '@jsquash/jpeg';
import { encode as encodePng } from '@jsquash/png';
import { encode as encodeWebp } from '@jsquash/webp';

self.addEventListener('message', async (e) => {
  try {
    const { file, targetType, encodeOptions, taskId } = e.data;

    console.log('targetType', targetType);

    // 1. 将File转换为Blob（确保跨环境兼容性）
    const blob = new Blob([await file.arrayBuffer()], { type: file.type });

    // 2. 使用createImageBitmap解码并同时缩放
    const imageBitmapOptions = {};
    if (encodeOptions?.width || encodeOptions?.height) {
      // 计算目标尺寸（保持比例）
      const { width: reqWidth, height: reqHeight, keepAspectRatio = true } = encodeOptions;

      // 先获取原始图片尺寸（通过临时ImageBitmap）
      const tempBitmap = await createImageBitmap(blob);
      const originalWidth = tempBitmap.width;
      const originalHeight = tempBitmap.height;
      tempBitmap.close(); // 释放临时资源

      let targetWidth, targetHeight;
      if (keepAspectRatio) {
        const ratio = Math.min(
          reqWidth ? reqWidth / originalWidth : Infinity,
          reqHeight ? reqHeight / originalHeight : Infinity
        );
        targetWidth = Math.round(originalWidth * ratio);
        targetHeight = Math.round(originalHeight * ratio);
      } else {
        targetWidth = reqWidth || originalWidth;
        targetHeight = reqHeight || originalHeight;
      }

      // 设置缩放参数（createImageBitmap会在解码时直接缩放）
      imageBitmapOptions.resizeWidth = targetWidth;
      imageBitmapOptions.resizeHeight = targetHeight;
      // 可选：设置缩放算法（浏览器自动选择，通常是双线性）
      imageBitmapOptions.resizeQuality = 'high';
    }

    // 执行解码+缩放（一步完成）
    const imageBitmap = await createImageBitmap(blob, imageBitmapOptions);
    const { width: targetWidth, height: targetHeight } = imageBitmap;

    // 3. 将ImageBitmap绘制到OffscreenCanvas获取像素数据
    const canvas = new OffscreenCanvas(targetWidth, targetHeight);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(imageBitmap, 0, 0);
    imageBitmap.close(); // 释放资源

    // 获取RGBA像素数据
    const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
    const pixelData = imageData.data;

    // 4. 使用@jsquash编码为目标格式
    let encodedBuffer;
    switch (targetType) {
      case 'jpeg':
        encodedBuffer = await encodeJpeg(
          {
            data: pixelData,
            width: targetWidth,
            height: targetHeight
          },
          { quality: 100, ...encodeOptions }
        );
        break;
      case 'png':
        encodedBuffer = await encodePng(
          {
            data: pixelData,
            width: targetWidth,
            height: targetHeight
          },
          { level: 8, ...encodeOptions }
        );
        break;
      case 'webp':
        encodedBuffer = await encodeWebp(
          {
            data: pixelData,
            width: targetWidth,
            height: targetHeight
          },
          { quality: 100, ...encodeOptions }
        );
        break;
      default:
        throw new Error(`不支持的目标类型: ${targetType}`);
    }

    // 5. 传输结果
    // const buffer = await new Blob([encodedBuffer]).arrayBuffer();
    self.postMessage(
      {
        success: true,
        taskId,
        buffer: encodedBuffer,
        type: `image/${targetType}`
      },
      [encodedBuffer]
    );
  } catch (error) {
    self.postMessage({ success: false, error: error.message });
  }
});
