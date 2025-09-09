<!--
 * @Author: chenjunru
 * @Date: 2024-09-27 13:35:29
 * @LastEditTime: 2025-02-11 10:19:54
 * @LastEditors: chenjunru
 * @Description: Do not Edit
-->
<template>
	<a-menu v-bind="$attrs" :selected-keys="selectedKeys" v-model:open-keys="openKeys">
		<MenuItem
			v-for="menu in menuListOptions"
			:showIcon="$attrs.showIcon"
			:key="menu.zyDz || menu.zdyDm"
			:menuData="menu"
			@click-menu="handleClickMenu"
		/>
		<template #expand-icon-down> <span>更多</span></template>
	</a-menu>
</template>

<script setup>
import { computed, watch, ref } from 'vue';
import MenuItem from './MenuItem.vue';
import { useRouter, useRoute } from 'vue-router';
const $route = useRoute();
const router = useRouter();
const menuListOptions = computed(() => {
	return getDevMenuList();
});
const openKeys = ref([]);
const selectedKeys = ref([]);
// 查询父节点和目标节点
const findParentAndKeys = (list, target, type, prefix) => {
	for (let i in list) {
		const itemDz = list[i].zyDz ? `${prefix ? '/' + prefix : ''}${list[i].zyDz}` : list[i].zdyDm;
		if (type === 'selected') {
			// 兼容面包屑自动带上/问题
			if (itemDz === target || itemDz + '/' === target) {
				// 返回功能但是不返回按钮,1为功能，2为按钮
				if (list[i].zyLx === '2') {
					return [];
				} else {
					return [itemDz];
				}
			}
		} else {
			if (list[i].zyDz) {
				// 返回功能但是不返回按钮,1为功能，2为按钮
				if (list[i].zyLx === '2') {
					return [];
				} else {
					return [itemDz];
				}
			}
		}

		if (list[i].zyList) {
			let node = findParentAndKeys(list[i].zyList, target, type, prefix);
			if (node !== undefined) {
				//查询到功能把子节点父节点连起来
				return node.concat(itemDz);
			}
		}
	}
};
// 获取选中的keys
function getTargetKey(type = 'selected', currentRoute = '') {
	let keys = [];
	const prefix = window.mhbmPrefix || '';
	if (currentRoute) {
		const arr = findParentAndKeys(menuListOptions.value, currentRoute, type, prefix) || [];
		// 设置展开菜单
		const set = new Set([...openKeys.value, ...arr]);
		openKeys.value = [...set];
		keys = [arr.shift() || ''];
	}
	return keys;
}

// 开发环境调试使用
function getDevMenuList() {
	const menuFunc = (list, fPath) => {
		list.forEach((item) => {
			if (item.path && item.path.startsWith('/')) {
				item.zyDz = item.path;
			} else {
				item.zyDz = fPath ? `${fPath}${fPath.endsWith('/') ? '' : '/'}${item.path}` : item.path;
			}
			item.zyMc = (item.meta && item.meta.title) || item.name;
			item.zyList = item.children;
			if (item.children && item.children.length > 0) {
				menuFunc(item.children, item.zyDz);
			}
		});
	};
	menuFunc(router.options.routes);
	return router.options.routes;
}

function handleClickMenu(menu) {
	router.push({ name: menu.name });
}
watch(
	() => $route.path,
	(newValue, oldValue) => {
		selectedKeys.value = getTargetKey('selected', newValue);
	},
	{ immediate: true, deep: true }
);
</script>

<style lang="less" scoped>
:deep(.arco-menu-inner) {
	&::-webkit-scrollbar-thumb {
		border-color: var(--color-bg-0);
		&:hover {
			border-color: var(--color-bg-0);
		}
	}
	.arco-menu-overflow-wrap {
		font-size: var(--font-size-title-1);
		.arco-menu-overflow-sub-menu {
			> span:first-child {
				display: none;
			}
		}
	}
}
</style>
