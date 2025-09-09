import App from './App.vue';
import svgIcon from './icons';

import { createApp } from 'vue';
import ArcoVue from '@arco-design/web-vue';
import '@arco-design/web-vue/dist/arco.css';
import '@/assets/css/common.less';
import JsonViewer from 'vue3-json-viewer';
import pinia from '@/store';

/** **************
 * 子应用相关代码
 *****************/

async function createRouterSome() {
	delete require.cache[require.resolve('./router')];
	const router = await import(/* webpackMode:"eager" */ './router');
	return router.default;
}
let instance = null;
let Router = null;
async function render(props = {}) {
	const { container } = props;
	Router = await createRouterSome();
	instance = createApp(App);
	instance.use(pinia);
	instance.use(Router);
	instance.use(ArcoVue);
	instance.use(svgIcon);
	instance.use(JsonViewer);
	instance.mount(container ? container.querySelector('#app') : '#app');
}

if (!window.__POWERED_BY_QIANKUN__) {
	// 主题包样式
	render();
}

export async function mount(props) {
	await render(props);
	console.log('#########mount', instance);
	// 增加消息监听
	if (props && props.messageManager) {
		props.messageManager.addEventListener('data-api', async (message) => {
			console.log('@@@@@@@@@@@收到消息', message);
			if (message.type === 'resetRouter') {
				instance.unmount();
				instance._container.innerHTML = '';
				instance = null;
				Router.options.history.destroy();
				Router = null;
				await render(props);
			}
		});
	}
}

export async function unmount(props) {
	console.log('#########unmount', instance);
	instance.unmount();
	instance._container.innerHTML = '';
	instance = null;
	Router.options.history.destroy();
	Router = null;
	props.messageManager.removeAllListeners('data-api');
}

export async function bootstrap() {
	console.log('[vue] vue app bootstraped');
}
