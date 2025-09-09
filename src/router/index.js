/*
 * @Author: chenjunru
 * @Date: 2024-08-06 16:21:27
 * @LastEditTime: 2025-02-11 17:45:11
 * @LastEditors: chenjunru
 * @Description: Do not Edit
 */
import routes from './routes';
import { createRouter, createWebHashHistory } from 'vue-router';
// 进度条

const routerPrefixMap = window.routerPrefixMap;
const prefix = (routerPrefixMap && routerPrefixMap[process.env.VUE_APP_NAME]) || `/${process.env.VUE_APP_NAME}`;

if (window.__POWERED_BY_QIANKUN__ || process.env.NODE_ENV === 'development') {
	const childRouteHandle = (route) => {
		if (!route) {
			return;
		}
		if (route.path && route.path.startsWith('/') && !route.path.startsWith(prefix)) {
			route.path = prefix + route.path;
		}

		if (route.redirect && route.redirect.startsWith('/') && !route.redirect.startsWith(prefix)) {
			route.redirect = prefix + route.redirect;
		}

		if (route.children && route.children.length > 0) {
			for (const child_route of route.children) {
				childRouteHandle(child_route);
			}
		}
	};

	for (const route of routes) {
		childRouteHandle(route);
	}
}
const router = createRouter({
	// history: createWebHistory(process.env.BASE_URL),
	history: createWebHashHistory(`/${process.env.VUE_APP_NAME}`),
	routes
});

export default router;
