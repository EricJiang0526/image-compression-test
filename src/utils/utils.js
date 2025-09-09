/**
 * 作者：yeshengqiang
 * 时间：2022-11-18
 * 描述：工具函数包
 */

/**
 * Parse the time to string
 * @param {(Object|string|number)} time
 * @param {string} cFormat
 * @returns {string | null}
 */
export function parseTime(time, cFormat) {
	if (arguments.length === 0) {
		return null;
	}
	const format = cFormat || '{y}-{m}-{d} {h}:{i}:{s}';
	try {
		let date;
		if (typeof time === 'object') {
			date = time;
		} else {
			if (typeof time === 'string' && /^[0-9]+$/.test(time)) {
				time = parseInt(time, 10);
			}
			if (typeof time === 'number' && time.toString().length === 10) {
				time = time * 1000;
			}
			date = new Date(time);
		}
		const formatObj = {
			y: date.getFullYear(),
			m: date.getMonth() + 1,
			d: date.getDate(),
			h: date.getHours(),
			i: date.getMinutes(),
			s: date.getSeconds(),
			a: date.getDay()
		};
		const time_str = format.replace(/{([ymdhisa])+}/g, (result, key) => {
			const value = formatObj[key];
			// Note: getDay() returns 0 on Sunday
			if (key === 'a') {
				return ['日', '一', '二', '三', '四', '五', '六'][value];
			}
			return value.toString().padStart(2, '0');
		});
		return time_str;
	} catch (error) {
		return '';
	}
}
// 当前时间
export const makeDefaultTime = () => {
	const end = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 1).getTime() - 1000;
	return [end + 1000 - 3600 * 1000 * 24 * 7, end];
};
// 千分位转换
export const regexHandleNum = (num) => {
	return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ','); // 3是千分位，4是万分位
};
const nToFixed = Number.prototype.toFixed;
export function toFixed(num, fixed) {
	const val = nToFixed.call(num, fixed);
	if (num === +val) return String(num);
	return val;
}
export function getSignificantDigit(val, fix = 4) {
	if (!val) return val;
	const k = 10000;
	const sizes = ['', '万', '亿', '万亿'];
	if (val < k) return regexHandleNum(val);
	const i = Math.floor(Math.log(val) / Math.log(k));
	const digitNum = 4 - toFixed(val / Math.pow(k, i)).length;
	return toFixed(val / Math.pow(k, i), 2) + sizes[i];
}

// 获取当前时间（防止时间篡改）
export function getNowTime() {
	return new Promise((resolve) => {
		const xhr = new window.XMLHttpRequest();
		xhr.responseType = 'document';
		// 通过get的方式请求当前文件
		xhr.open('head', location.href);
		xhr.send(null);
		// 监听请求状态变化
		xhr.onreadystatechange = function () {
			var time = null;
			if (xhr.readyState === 2) {
				// 获取响应头里的时间戳
				time = xhr.getResponseHeader('Date');
				time = time ? new Date(time) : new Date();
				resolve(time);
			}
		};

		setTimeout(function () {
			resolve(new Date());
		}, 2000);
	});
}

// 手机号分隔 188 9999 8888
export const phoneNumDivide = (str) => {
	if (!str) {
		return str;
	}
	if (str.length !== 11) {
		return str;
	}
	return `${str.substring(0, 3)} ${str.substring(3, 7)} ${str.substring(7, 11)}`;
};
// 节流
export const throttle = (e, t, a) => {
	void 0 === a && (a = !1);
	var i = new Date().getTime();
	return function () {
		for (var n = [], r = 0; r < arguments.length; r++) n[r] = arguments[r];
		var o = new Date().getTime();
		if (a) return e.apply(this, n), void (a = !1);
		o - i >= t && (e.apply(this, n), (i = o));
	};
};

export const getDicLabel = (value, dic, labelKey, valueKey) => {
	valueKey = valueKey || 'value';
	labelKey = labelKey || 'label';
	const info = dic.find((item) => item[valueKey] === value);
	if (info) {
		return info[labelKey];
	}
	return '';
};

export function downloadTxt(fileName, content) {
	if (!content) return;
	let a = document.createElement('a');
	a.href = 'data:text/plain;charset=utf-8,' + content;
	a.download = fileName;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
}
export function downloadUrl(url) {
	const eleLink = document.createElement('a');
	eleLink.style.display = 'none';
	eleLink.href = url;
	document.body.appendChild(eleLink);
	eleLink.click();
	document.body.removeChild(eleLink);
}
export function downloadFile(data, fileName = '') {
	if (data.headers) {
		fileName =
			fileName ||
			decodeURIComponent(
				data.headers['content-disposition'].split(';').reduce((sum, v) => {
					const args = v.split('=');
					if (args[0]) {
						sum[args[0]] = args[1] || '';
					}
					return sum;
				}, {}).filename
			);
		data = data.data;
	}
	const blob = new Blob([data], { type: 'application/octet-stream' });
	if (window.navigator.msSaveBlob) {
		try {
			window.navigator.msSaveBlob(blob, fileName);
		} catch (e) {
			console.log(e);
		}
	} else {
		// 谷歌浏览器 创建a标签 添加download属性下载
		const href = window.URL.createObjectURL(blob); // 创建下载的链接
		const downloadElement = document.createElement('a');
		downloadElement.href = href;
		downloadElement.download = fileName; // 下载后文件名
		document.body.appendChild(downloadElement);
		downloadElement.click(); // 点击下载
		document.body.removeChild(downloadElement); // 下载完成移除元素
		window.URL.revokeObjectURL(href); // 释放掉blob对象
	}
}
// 数据集左侧树过滤数据
export function formatDisabled(data, sum) {
	return data.reduce((s, v) => {
		if (['1', '2', '3'].includes(v.ywfl)) {
			if (v.ywfl !== '3') {
				v.disabled = true;
			} else {
				if (!s.select.node) {
					s.select.node = v;
				}
			}
			if (v.childList) {
				v.childList = formatDisabled(v.childList, {
					childList: [],
					select: s.select
				}).childList;
			}
			s.childList.push(v);
		}
		return s;
	}, sum);
}
export function filterObject(obj, filterFunc) {
	return Object.fromEntries(Object.entries(obj).filter(([key, value]) => filterFunc(key, value)));
}

export function isNullorUndef(x) {
	return typeof x === 'undefined' || x === null;
}

export function isEndWiths(path) {
	if (path.endsWith('s')) {
		return true;
	} else {
		return false;
	}
}

// 数据扁平化
export const fattern = (list = []) => {
	return list.reduce((arr, item) => arr.concat(Array.isArray(item) ? fattern(item) : item), []);
};
export const szIsLeaf = (list) => {
	list.forEach((item) => {
		if (item.childList && item.childList.length > 0) {
			szIsLeaf(item.childList);
		}
		if (item.ywfl == 3) {
			item.isLeaf = true;
		}
		if (item.ywfl !== '3') {
			item.disabled = true;
		}
	});
	return list;
};
export const hasDuplicates = (array) => {
	for (let i = 0; i < array.length; i++) {
		if (array.indexOf(array[i], i + 1) !== -1) {
			return true;
		}
	}
	return false;
};

export function uniqueFunc(...args) {
	const params = arguments.length;
	if (params.length == 1) {
		return [...new Set(args)];
	} else {
		const res = new Map();
		const flag = arguments[1];
		return arguments[0].filter((item) => !res.has(item[flag]) && res.set(item[flag], item));
	}
}

export const getAllImg = (data) => {
	const arr = [];
	const getImg = (data) => {
		const keys = Object.keys(data);
		keys.forEach((item) => {
			if (!data[item]) {
				return [];
			}
			if (Array.isArray(data[item]) && data[item].length > 0) {
				getImg(data[item][0]);
			} else if (data[item] && Object.prototype.toString.call(data[item]) === '[object Object]') {
				getImg(data[item]);
			} else if (
				/^\s*data:(?:[a-z]+\/[a-z0-9-+.]+(?:;[a-z-]+=[a-z0-9-]+)?)?(?:;base64)?,([a-z0-9!$&',()*+;=\-._~:@/?%\s]*?)\s*$/i.test(
					data[item]
				)
			) {
				arr.push({
					name: item,
					value: data[item]
				});
			}
		});
	};
	getImg(data);
	return arr;
};
export const getFileSize = (fileByte) => {
	const fileSizeByte = fileByte;
	let fileSizeMsg = '';
	if (isNaN(fileSizeByte)) {
		return fileByte;
	}
	if (fileSizeByte < 1048576) {
		fileSizeMsg = fileSizeByte / 1024 + 'KB';
	} else if (fileSizeByte == 1048576) {
		fileSizeMsg = '1MB';
	} else if (fileSizeByte > 1048576 && fileSizeByte < 1073741824) {
		fileSizeMsg = fileSizeByte / (1024 * 1024) + 'MB';
	} else if (fileSizeByte > 1048576 && fileSizeByte == 1073741824) {
		fileSizeMsg = '1GB';
	} else if (fileSizeByte > 1073741824 && fileSizeByte < 1099511627776) {
		fileSizeMsg = fileSizeByte / (1024 * 1024 * 1024) + 'GB';
	} else {
		fileSizeMsg = '文件超过1TB';
	}
	return fileSizeMsg;
};
export const fommat = (arrayList) => {
	arrayList = JSON.parse(JSON.stringify(arrayList));
	const listOjb = {}; // 用来储存{key: obj}格式的对象
	const treeList = []; // 用来储存最终树形结构数据的数组
	// 将数据变换成{key: obj}格式，方便下面处理数据
	for (let i = 0; i < arrayList.length; i++) {
		listOjb[arrayList[i]['id']] = arrayList[i];
	}
	// 根据pid来将数据进行格式化
	for (let j = 0; j < arrayList.length; j++) {
		// 判断父级是否存在
		const haveParent = listOjb[arrayList[j]['parentId']];
		if (haveParent) {
			// 如果有没有父级children字段，就创建一个children字段
			!haveParent['children'] && (haveParent['children'] = []);
			// 在父级里插入子项
			haveParent['children'].push(arrayList[j]);
		} else {
			// 如果没有父级直接插入到最外层
			treeList.push(arrayList[j]);
		}
	}
	return treeList;
};
export const flatObj2 = (treeList, result) => {
	if (!treeList || treeList.length === 0) {
		result = {};
	}
	treeList.forEach((item) => {
		if (item.children) {
			if (item.sjlx === 'JSONArray' || item.sjlx === 'List') {
				const obj = {};
				item.children.forEach((i) => {
					obj[i.mc] = i.slz || '';
				});
				result[item.mc] = [obj];
			} else {
				result[item.mc] = {};
			}
			flatObj2(item.children, result[item.mc]);
		} else {
			if (item.sjlx === 'JSONArray' || item.sjlx === 'List') {
				result[item.mc] = JSON.parse(item.slz);
			} else {
				result[item.mc] = item.slz || '';
			}
		}
	});
};
export const flatObj = (treeList, result) => {
	if (!treeList || treeList.length === 0) {
		result = {};
	}
	treeList.forEach((item) => {
		if (item.children) {
			if (item.sjlx === 'JSONArray' || item.sjlx === 'List') {
				const obj = {};
				item.children.forEach((i) => {
					obj[i.mc] = i.mrz || '';
				});
				result[item.mc] = [obj];
			} else {
				result[item.mc] = {};
			}
			flatObj(item.children, result[item.mc]);
		} else {
			if (item.sjlx === 'JSONArray' || item.sjlx === 'List') {
				result[item.mc] = [];
			} else if (item.sjlx === 'JSONObject') {
				result[item.mc] = {};
			} else {
				result[item.mc] = item.mrz || '';
			}
		}
	});
};
// 获取设定长度的小写字母字符串
export const randomLowerCaseLetters = (length) => {
	const start = 'a'.charCodeAt();
	const end = 'z'.charCodeAt();
	const getRandomLetter = () => {
		const charCodeNum = parseInt(Math.random() * (end - start + 1) + start);
		return String.fromCharCode(charCodeNum);
	};
	const arr = new Array(length).fill('').map((i) => getRandomLetter());
	return arr.join('');
};
export const getToday = () => {
	// 获取当前日期
	var date = new Date();
	// 获取当前月份
	var nowMonth = date.getMonth() + 1;
	// 获取当前是几号
	var strDate = date.getDate();
	// 添加分隔符“-”
	var seperator = '-';
	// 对月份进行处理，1-9月在前面添加一个“0”
	if (nowMonth >= 1 && nowMonth <= 9) {
		nowMonth = '0' + nowMonth;
	}
	// 对月份进行处理，1-9号在前面添加一个“0”
	if (strDate >= 0 && strDate <= 9) {
		strDate = '0' + strDate;
	}
	// 最后拼接字符串，得到一个格式为(yyyy-MM-dd)的日期
	return date.getFullYear() + seperator + nowMonth + seperator + strDate + ' ' + '00:00:00';
};
export const getNextMonth = (lateDate) => {
	// 获取当前日期
	var date = new Date();
	// 获取当前月份
	var nextMonth = date.getMonth() + lateDate;
	// 获取当前是几号
	var strDate = date.getDate();
	// 添加分隔符“-”
	var seperator = '-';
	// 对月份进行处理，1-9月在前面添加一个“0”
	if (nextMonth >= 1 && nextMonth <= 9) {
		nextMonth = '0' + nextMonth;
	}
	// 对月份进行处理，1-9号在前面添加一个“0”
	if (strDate >= 0 && strDate <= 9) {
		strDate = '0' + strDate;
	}
	// 最后拼接字符串，得到一个格式为(yyyy-MM-dd)的日期
	return date.getFullYear() + seperator + nextMonth + seperator + strDate + ' ' + '00:00:00';
};
export function addSx(list, isOut, startId, headerList, requestList) {
	console.log(headerList, requestList);
	list?.map((item, index) => {
		//如果有子参数，递归调用设值
		if (item.children && item.children.length > 0) {
			addSx(item.children, isOut, startId);
		}

		item.xh = index + 1;
		item.csywm = item.mc ? item.mc : '';
		item.cszwm = item.bm ? item.bm : '';
		item.dlId = item.id;
		//参数位置字段赋值
		item.cslx = item.qqcswz || item.lx;
		item.id = '';

		//请求参数添加是否推荐
		if (!isOut) {
			item.sftj = 'Y';
		}

		//参数类型小写
		item.sjlx = item.sjlx?.toLowerCase();

		//如果是返回参数 默认设置 输出到调用端
		if (isOut) {
			item.sfscjg = 'Y';
		} else {
			item.yyJdcsId = '';
			item.yyApiId = '';
			item.sfscjg = '';
			item.yylylx = item.yylylx ? item.yylylx : 1;
		}

		if (item.yylylx === 1) {
			item.yyFwjdJdid = startId;
		}
		return item;
	});
	return list;
}
export function zjjy(list) {
	return list.some((i) => {
		if (![1, 2].includes(i.yylylx) && !(i.yyApiId && i.yyApiId !== '' && i.csywm && i.csywm !== '')) {
			return false;
		} else if (i.yylylx === 1 && !(i.csywm && i.csywm !== '')) {
			return false;
		}
		if (i.children) {
			return zjjy(i.children);
		}
		return true;
	});
}
export function filterData(list = []) {
	const temp = [];
	list.forEach((item) => {
		if (item.sfscjg !== 'P') {
			const obj = { ...item };
			if (item.children) {
				obj.children = filterData(item.children);
			}
			temp.push(obj);
		}
	});
	return temp;
}
export function getParentNodeData(currentNodeValue, treeData) {
	const findParentNode = (node, parentPath = []) => {
		if (node.childList) {
			for (let i = 0; i < node.childList.length; i++) {
				const childNode = node.childList[i];
				const currentPath = [...parentPath, childNode.bm];
				if (childNode.bm === currentNodeValue) {
					return {
						node: node,
						path: parentPath
					};
				}
				const result = findParentNode(childNode, currentPath);
				if (result) {
					return result;
				}
			}
		}
		return null;
	};

	for (let i = 0; i < treeData.length; i++) {
		const rootNode = treeData[i];
		const result = findParentNode(rootNode);
		if (result) {
			return result.node;
		}
	}

	return null;
}

export function getUrlParam(name) {
	// 构造一个含有目标参数的正则表达式对象
	var reg = new RegExp('(^|&)' + name + '=([^&]*)(&|$)');
	// 匹配目标参数
	const paramsString = window.location.href.split('?');
	if (!paramsString || paramsString.length < 2) {
		return null;
	}
	var r = paramsString[1].match(reg);
	// 返回参数
	if (r != null) {
		return unescape(r[2]);
	} else {
		return null;
	}
}
