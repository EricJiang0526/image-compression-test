<template>
	<div style="height: 600px; width: 1000px; margin: 80px auto">
		<Editor :imagesUploadHandler="imagesUploadHandler"></Editor>
	</div>
</template>

<script setup>
import Editor from './TinymceEditor';
import { handleImageUpload } from './BIC';

const imagesUploadHandler = async (blobInfo, success) => {
	const src = blobInfo.blob();
	const file = new File([src], blobInfo.filename(), { type: src.type });

	const compressedUrl = await handleImageUpload(file);

	success(compressedUrl);
};
</script>
