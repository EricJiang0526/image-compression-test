/**
 * 作者：yeshengqiang
 * 时间：2022-11-10
 * 描述：svg-icon
 */

import svgIcon from './svgIcon.vue';

const requireAll = (requireContext) => requireContext.keys().map(requireContext);
const req = require.context('./src', false, /\.svg$/);

requireAll(req);

const install = (Vue) => {
	Vue.component('SvgIcon', svgIcon);
};

export default install;
