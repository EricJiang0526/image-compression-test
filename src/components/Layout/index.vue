<!--
 * @Author: chenjunru
 * @Date: 2025-02-11 09:54:08
 * @LastEditTime: 2025-02-11 14:37:01
 * @LastEditors: chenjunru
 * @Description: Do not Edit
-->
<template>
	<div class="ce-portal-main">
		<div class="ce-portal-main_header flex-end-box"></div>
		<div class="ce-portal-main_body">
			<MainMenu v-if="showLeftMenu($route)" class="ce-portal-main_body_sider" showIcon />
			<div class="ce-portal-main_body_content">
				<router-view></router-view>
			</div>
		</div>
	</div>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router';
import MainMenu from './MainMenu.vue';

const router = useRouter();
const route = useRoute();
function showLeftMenu(route) {
	if (route.name) {
		return !route.name.startsWith('40');
	} else {
		return true;
	}
}
function identifyChange() {
	//切换身份事件
	location.reload();
}
function toLogin() {
	router.push({ name: 'Login' });
}
function loginOut() {
	router.push({ name: 'Login' });
	// 清除所有pinia里面的内容
	location.reload();
}
</script>

<style lang="less" scoped>
.ce-portal-main {
	width: 100%;
	height: 100%;
	&_header {
		width: 100%;
		height: 48px;
		background: rgb(var(--primary-6));
		box-sizing: border-box;
		display: flex;
		align-items: center;
		flex-flow: row nowrap;
		justify-content: space-between;
		box-shadow: var(--shadow-s1);
		position: relative;
		z-index: 999;
	}

	&_body {
		display: flex;
		height: calc(100% - 48px);
		&_content {
			flex: 1;
			overflow: auto;
		}
		&_sider {
			width: 220px !important;
			background-color: var(--color-bg-0);
			height: 100%;
			overflow: auto;

			:deep(.arco-layout-sider-children) {
				overflow: visible;
			}
		}
	}
}
.flex-end-box {
	justify-content: flex-end;
}
.user-switch {
	float: right;
}
</style>
