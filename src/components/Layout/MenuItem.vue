<!--
 * @Author: chenjunru
 * @Date: 2024-09-29 11:22:43
 * @LastEditTime: 2024-11-22 14:41:31
 * @LastEditors: fengjinhui
 * @Description: Do not Edit
-->
<template>
	<!-- 按钮不显示菜单中 -->
	<a-sub-menu
		v-if="
			menuData.sfzs !== 'N' &&
			menuData.zyList &&
			menuData.zyList.length > 0 &&
			menuData.zyList[0].zyLx !== '2' &&
			!menuData.hidden
		"
		:key="menuData.zyDz || menuData.zdyDm"
	>
		<template #icon v-if="showIcon && menuData.zyTb">
			<i :class="menuData.zyTb"></i>
		</template>
		<template #title>
			<span>{{ menuData.zyMc }}</span>
		</template>
		<template #expand-icon-down> <div>x</div></template>
		<MenuItem
			v-for="item in menuData.zyList"
			:key="item.zyDz || item.zdyDm"
			:menuData="item"
			@click-menu="handleClickMenu"
		/>
	</a-sub-menu>
	<a-menu-item
		v-else-if="menuData.sfzs !== 'N' && !menuData.hidden"
		:key="getMenuItemKey(menuData)"
		@click="handleClickMenu(menuData)"
	>
		<template #icon v-if="showIcon && menuData.zyTb">
			<i :class="menuData.zyTb"></i>
		</template>
		<span>{{ menuData.zyMc }}</span>
	</a-menu-item>
</template>

<script setup>
import { defineComponent } from 'vue';
defineComponent({
	name: 'MenuItem'
});
const props = defineProps({
	showIcon: {
		type: Boolean,
		default: false
	},
	menuData: {
		type: Object,
		default: () => ({})
	}
});
const emit = defineEmits(['click-menu']);
function handleClickMenu(menu) {
	emit('click-menu', menu);
}
function getMenuItemKey(menuData) {
	return menuData.zyDz ? `${window?.mhbmPrefix ? '/' + window?.mhbmPrefix : ''}${menuData.zyDz}` : menuData.zdyDm;
}
</script>
<style lang="less" scoped>
.ce-menu {
	box-sizing: border-box;
}
</style>
