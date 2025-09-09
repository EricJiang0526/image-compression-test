<template>
	<a-config-provider :update-at-scroll="true">
		<Layout v-if="noDframe"></Layout>
		<router-view v-else></router-view>
	</a-config-provider>
</template>
<script setup>
import Layout from './components/Layout';
import { ref } from 'vue';
const noDframe = ref(!window.__POWERED_BY_QIANKUN__);

(function () {
	if (!performance.memory) {
		console.warn('当前浏览器不支持 performance.memory（仅 Chrome 支持）');
		return;
	}

	// 创建面板
	const panel = document.createElement('div');
	panel.style.position = 'fixed';
	panel.style.top = '10px';
	panel.style.right = '10px';
	panel.style.background = 'rgba(0,0,0,0.7)';
	panel.style.color = '#0f0';
	panel.style.fontSize = '12px';
	panel.style.fontFamily = 'monospace';
	panel.style.padding = '6px 10px';
	panel.style.borderRadius = '6px';
	panel.style.zIndex = 99999;
	panel.style.whiteSpace = 'pre';
	document.body.appendChild(panel);

	function formatMB(bytes) {
		return (bytes / 1024 / 1024).toFixed(1) + ' MB';
	}

	function update() {
		const mem = performance.memory;
		panel.textContent =
			`Used: ${formatMB(mem.usedJSHeapSize)}\n` +
			`Total: ${formatMB(mem.totalJSHeapSize)}\n` +
			`Limit: ${formatMB(mem.jsHeapSizeLimit)}`;
	}

	setInterval(update, 500); // 每秒刷新一次
})();
</script>
