<template>
	<div>
		<a-upload v-model:file-list="fileList" :auto-upload="false" multiple></a-upload>

		<a-form :model="options">
			<a-form-item label="图片格式">
				<a-radio-group v-model="options.type">
					<a-radio value="image/jpeg">jpeg</a-radio>
					<a-radio value="image/png">png</a-radio>
					<a-radio value="image/webp">webp</a-radio>
					<a-radio value="">custom</a-radio>
				</a-radio-group>
			</a-form-item>
			<a-form-item label="最大尺寸">
				<a-input v-model="options.size"></a-input>
			</a-form-item>
			<a-form-item label="图片质量">
				<a-input v-model="options.quality"></a-input>
			</a-form-item>
		</a-form>
		<a-button @click="compress_1">压缩-BIC</a-button>
		<a-button @click="compress_2">压缩-jSquash</a-button>
		<a-button @click="showOrigin">{{ isShowOrigin ? '隐藏' : '显示' }}原图</a-button>

		<div>
			{{ imgList.length && `压缩完成，耗时 ${(end - start).toFixed(2)} 毫秒` }}
		</div>

		<div v-if="isShowOrigin">
			<img ref="fileListRef" v-for="item in fileList" :src="item.url" :key="item.uid" width="1600" />
		</div>

		<div>
			<img ref="imgListRef" v-for="item in imgList" :src="item.src" :key="item.key" width="1600" />
		</div>
	</div>
</template>

<script setup>
import { ref, nextTick } from 'vue';
import { handleImageUpload } from './utils/BIC';
import { ImageCompressionService } from './utils/jSquash';
import { calculatePSNR, comparePSNR } from './compare/psnr';
import ssim from 'ssim.js';
import { nanoid } from 'nanoid';

const fileList = ref([]);

const options = ref({
	type: '',
	size: '1600',
	quality: '0.9'
});

const imgList = ref([]);

const isShowOrigin = ref(false);

const fileListRef = ref(null);
const imgListRef = ref(null);

const start = ref(0);
const end = ref(0);

const compress_1 = () => {
	imgList.value = Array.from({ length: fileList.value.length }).map(() => ({ src: '', key: '' }));
	start.value = performance.now();
	let count = 0;
	fileList.value.forEach((file, idx) => {
		handleImageUpload(file.file, options.value).then((res) => {
			imgList.value[idx] = { src: res, key: nanoid() };
			count += 1;
			if (count === fileList.value.length) {
				end.value = performance.now();
			}
		});
	});
};

const imageCompressionService = new ImageCompressionService();
const compress_2 = () => {
	imgList.value = Array.from({ length: fileList.value.length }).map(() => ({ src: '', key: '' }));
	start.value = performance.now();
	let count = 0;

	fileList.value.forEach((file, idx) => {
		imageCompressionService
			.compress(file.file, `${(options.value.type || file.file.type)?.split('/')[1]}`, {
				width: parseInt(options.value.size),
				// maxHeight: parseInt(options.value.size),
				quality: parseFloat(options.value.quality) * 100
			})
			.then((res) => {
				imgList.value[idx] = { src: res, key: nanoid() };
				count += 1;
				if (count === fileList.value.length) {
					end.value = performance.now();
				}
			});
	});
};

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

const showOrigin = async () => {
	isShowOrigin.value = !isShowOrigin.value;
	await new Promise((resolve) => setTimeout(resolve, 1000));
	comparePSNR(fileListRef.value[0], imgListRef.value[0]);

	const img1 = toImageData(imgListRef.value[0]);
	const img2 = toImageData(fileListRef.value[0], img1.width, img1.height);
	const { mssim } = ssim(img1, img2);
	console.log('ssim:', mssim);
};
</script>
