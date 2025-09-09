<template>
	<svg :class="svgClass" aria-hidden="true">
		<use :xlink:href="iconName" />
	</svg>
</template>
<script setup>
import { computed } from 'vue';

const props = defineProps({
	type: {
		type: String,
		required: true
	},
	// 使用iconfont 字体svg
	useIconFont: {
		type: Boolean,
		default: false
	},
	className: {
		type: String,
		default: ''
	}
});
const iconName = computed(() => {
	const prefix = props.useIconFont ? '' : 'icon-';
	return `#${prefix}${props.type}`;
});
const svgClass = computed(() => {
	if (props.className) {
		return 'svg-icon ' + props.className;
	} else {
		return 'svg-icon';
	}
});
</script>
<style lang="less" scoped>
.svg-icon {
	width: 1em;
	height: 1em;
	vertical-align: -0.15em;
	fill: currentColor;
	overflow: hidden;
	font-size: 1em;
}
.icon-code {
	vertical-align: 0;
}
</style>
