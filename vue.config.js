const path = require('path');
const { defineConfig } = require('@vue/cli-service');

function resolve(dir) {
	return path.join(__dirname, dir);
}

module.exports = defineConfig({
	publicPath: `/${process.env.VUE_APP_NAME}`,
	outputDir: 'dist',
	assetsDir: 'static',
	productionSourceMap: false,
	transpileDependencies: true,
	devServer: {
		port: 9888,
		client: {
			overlay: false
		},
		headers: {
			'Access-Control-Allow-Origin': '*',
			'Access-Control-Allow-Headers': '*',
			'Access-Control-Allow-Methods': '*'
		},
		proxy: {
		}
	},
	configureWebpack: {
		resolve: {
			alias: {
				'@': resolve('src'),
				'@public': resolve('public')
			},
			fallback: {
				crypto: false
			}
		},
		output: {
			// 把子应用打包成 umd 库格式
			library: '[name]',
			libraryTarget: 'umd',
			chunkLoadingGlobal: 'webpackJsonp_[name]'
		},
		optimization: {
			chunkIds: 'named',
			moduleIds: 'named'
		}
	},
	chainWebpack(config) {
		// set svg-sprite-loader
		const svgRule = config.module.rule('svg');
		svgRule.exclude.add([path.resolve('src/icons')]);

		// 添加要替换的 loader
		config.module
			.rule('svg-icon')
			.test(/\.(svg)(\?.*)?$/)
			.include.add([path.resolve('src/icons')])
			.end()
			.use('svg-sprite-loader')
			.loader('svg-sprite-loader')
			.options({
				symbolId: 'icon-[name]'
			})
			.end();
		config.plugin('html').tap((args) => {
			args[0].chunks = [process.env.VUE_APP_NAME, 'app'];
			args[0].chunksSortMode = 'manual';
			return args;
		});
	},
	css: {
		extract: { ignoreOrder: true }, // 编译时忽略排序
		loaderOptions: {
			less: {
				lessOptions: {
					modifyVars: {},
					javascriptEnabled: true
				}
			}
		}
	}
});
