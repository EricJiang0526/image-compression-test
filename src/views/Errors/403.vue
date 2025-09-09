<template>
	<div class="main">
		<img src="@/assets/images/403.png" alt="img" />
		<div class="text-403">403</div>
		<div class="info-403">对不起，您没有此页面的访问权限，请查看其它内容</div>
	</div>
</template>

<script>
export default {
	name: 'Page403'
};
</script>

<style lang="less" scoped>
.text-403 {
	font-size: 24px;
	color: rgb(102, 102, 102);
	margin: 12px 0px;
}
.info-403 {
	color: rgb(51, 51, 51);
}
.main {
	width: 100%;
	height: 100%;
	display: flex;
	align-items: center;
	flex-direction: column;
	justify-content: center;
}
</style>
