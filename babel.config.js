/*
 * @Autor: fengjinhui
 * @Date: 2023-07-17 09:23:21
 * @LastEditors: fengjinhui
 * @LastEditTime: 2023-07-17 16:48:51
 * @Description:
 */
module.exports = {
	presets: ['@vue/cli-plugin-babel/preset'],
	plugins: [
		'@babel/plugin-proposal-nullish-coalescing-operator',
		'@babel/plugin-proposal-optional-chaining',
		'@babel/plugin-transform-private-methods'
	]
};
