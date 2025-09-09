<template>
	<div>
		<img ref="originalRef" src="./big-image.png" alt="" width="1600" height="900" />
		<img ref="imgsRef" v-for="item in srcList" :key="item" :src="item" alt="" />
	</div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { handleImageUpload as handleImageUpload_BIC } from './BIC';
import { compressToPNG } from './Jsquash';
import BigImage from './big-image.png';
import ssim from 'ssim.js';

const imgsRef = ref(null);
const originalRef = ref(null);

const srcList = ref([]);

const init = async () => {
	const res = await fetch(BigImage);
	const blob = await res.blob();

	// 转成 File，方便传给 handleImageUpload
	const file = new File([blob], 'test.jpg', { type: blob.type });

	const start = performance.now();
	let count = 0;
	for (let i = 0; i < 1; i++) {
		handleImageUpload_BIC(file).then((result) => {
			srcList.value.push(result);
			count++;
			if (count === 1) {
				console.log('BIC time:', (performance.now() - start).toFixed(2), 'ms');
			}
		});
	}
	// for (let i = 0; i < 1; i++) {
	// 	compressToPNG(file, { width: 1600, height: 900 }).then((result) => {
	// 		srcList.value.push(result);
	// 		count++;
	// 		if (count === 1) {
	// 			console.log('Jsquash time:', (performance.now() - start).toFixed(2), 'ms');
	// 		}
	// 	});
	// }
};

init();

function getImageData(img) {
	const canvas = document.createElement('canvas');
	canvas.width = img.width;
	canvas.height = img.height;
	const ctx = canvas.getContext('2d');
	ctx.drawImage(img, 0, 0);
	return ctx.getImageData(0, 0, img.width, img.height).data;
}

// ① 读出 ImageData（可选：强制到指定宽高，确保两图同尺寸）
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

// ② PSNR（RGB 三通道均值，8-bit，忽略 alpha）
function psnrRGB8(imgA, imgB) {
	if (imgA.width !== imgB.width || imgA.height !== imgB.height) {
		throw new Error('Image sizes differ');
	}
	const a = imgA.data,
		b = imgB.data;
	const n = imgA.width * imgA.height;
	let sse = 0;
	for (let i = 0; i < n; i++) {
		const j = i * 4;
		const dr = a[j] - b[j];
		const dg = a[j + 1] - b[j + 1];
		const db = a[j + 2] - b[j + 2];
		sse += dr * dr + dg * dg + db * db; // 忽略 alpha
	}
	const mse = sse / (n * 3);
	if (mse === 0) return Infinity; // 完全一致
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

// ④ 使用示例
async function comparePSNR(imgEl1, imgEl2) {
	// 确保同尺寸：把第二张按第一张的宽高绘制
	const a = toImageData(imgEl1);
	const b = toImageData(imgEl2, a.width, a.height);

	console.log('PSNR-RGB:', psnrRGB8(a, b).toFixed(2), 'dB');
	console.log('PSNR-Y  :', psnrY8(a, b).toFixed(2), 'dB');
}

setTimeout(() => {
	// console.log(comparePSNR(originalRef.value, imgsRef.value[0]));
	const a = toImageData(originalRef.value);
	const b = toImageData(imgsRef.value[0], a.width, a.height);
	const { mssim, performance } = ssim(a, b, { windowSize: 11, downsample: 'original' });
	console.log('SSIM   :', mssim.toFixed(4));
}, 5000);
</script>
