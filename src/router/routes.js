import { fattern } from '@/utils/utils';
import requireAll from '@/utils/requireAll';
const modules = requireAll(require.context('./modules', false, /\.js$/));
console.log(fattern(Object.values(modules)));

const routes = [
	...fattern(Object.values(modules)),
	{
		path: '/:pathMatch(.*)*',
		name: '404',
		component: () => import('@/views/Errors/404.vue')
	},
	{
		path: '/IC',
		name: 'IC',
		component: () => import('@/views/TestImageCompression'),
		meta: {
			title: '图片压缩'
		}
	},
	{
		path: '/IC-2',
		name: 'IC-2',
		component: () => import('@/views/TestImageCompression/index-2'),
		meta: {
			title: '图片压缩-2'
		}
	},
	{
		path: '/test-1',
		name: 'test-2',
		component: () => import('@/views/Test1'),
		meta: {
			title: 'Test-1'
		}
	}
];

export default routes;
