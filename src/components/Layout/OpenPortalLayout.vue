<!--
 * @Author: chenjunru
 * @Date: 2025-02-11 14:20:34
 * @LastEditTime: 2025-02-11 14:46:17
 * @LastEditors: chenjunru
 * @Description: Do not Edit
-->
<template>
	<div class="ce-portal-main">
		<div class="ce-portal-main_header">
			<div class="left-shortcut-menu">
				<MainMenu class="main-menu-center" mode="horizontal" />
			</div>
		</div>
		<div class="ce-portal-main_container">
			<div :style="{ minHeight: mainContainerMinHeight }">
				<router-view></router-view>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref } from 'vue';
import MainMenu from './MainMenu';
const mainContainerMinHeight = ref('calc(100vh - 64px)');
</script>

<style lang="less" scoped>
.ce-portal-main {
	width: 100%;
	height: auto;

	&_header {
		width: 100%;
		height: 64px;
		position: fixed;
		top: 0;
		background: rgb(var(--primary-6));
		box-sizing: border-box;
		display: flex;
		align-items: center;
		flex-flow: row nowrap;
		justify-content: space-between;
		box-shadow: var(--shadow-s1);
		z-index: 999;
		.main-menu-center {
			:deep(.arco-menu-overflow-wrap) {
				display: flex;
				justify-content: center;
			}
		}
		.main-menu-right {
			:deep(.arco-menu-overflow-wrap) {
				display: flex;
				justify-content: flex-end;
			}
		}
		.left-shortcut-menu {
			flex: 1;
			:deep(.arco-menu) {
				.arco-menu-item:hover:not(.arco-menu-selected) {
					background: #f0f4fa33;
				}
				.arco-icon,
				.arco-menu-item,
				.arco-menu-pop-header {
					color: var(--color-bg-white);
					opacity: 0.75;
				}
				.arco-menu-selected,
				.arco-menu-selected.arco-icon {
					color: var(--color-bg-white);
					opacity: 1;
				}
				.arco-menu-selected-label {
					background-color: var(--color-bg-white);
				}
				svg {
					color: var(--color-bg-white);
				}
			}
		}
	}

	&_container {
		position: relative;
		padding-top: 64px;
	}
}
</style>
