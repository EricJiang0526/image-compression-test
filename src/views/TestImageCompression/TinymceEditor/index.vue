<template>
	<Editor
		ref="editorRef"
		v-model="textContent"
		:init="init"
		:disabled="disabled"
		class="editor-main-container"
	></Editor>
</template>
<script setup>
import { ref, watch, defineEmits } from 'vue';
import 'tinymce/tinymce'; // 核心包，不引入会请求tinymce云服务
import Editor from '@tinymce/tinymce-vue';
import 'tinymce/icons/default';
import 'tinymce/themes/silver/theme'; // 主题文件
import './plugins'; // 插件引入
import './langs/zh_CN'; // 中文语言包
import './utils/extraLang';
import './style/skin/skin.min.css'; // 皮肤样式  ----来源于tinymce样式编辑器 https://skin.tiny.cloud/t5/  -----
import skinContentCssText from './style/skin/content.min.css.js'; // 内容样式
import contentCssText from './style/content/content.min.css.js'; // 内容样式
// import addIcons from './utils/addIcons';
import moveMenuToToolbar from './utils/moveMenuToToolbar';
import { useToolbarDivider } from './utils/useToolbarDivider';
import './utils/toolbarExtraStyle.less';

const props = defineProps({
	modelValue: {
		//初始默认值
		type: String,
		default: ''
	},
	height: {
		type: [Number, String],
		default: '100%'
	},
	width: {
		type: [Number, String],
		default: '100%'
	},
	disabled: {
		type: Boolean,
		default: false
	},
	placeholder: {
		type: String,
		default: ''
	},
	initOptions: {
		// 额外的init选项
		type: Object,
		default: () => ({})
	},
	initCallback: {
		// 初始化完成回调
		type: Function,
		default: () => {}
	},
	imagesUploadHandler: {
		// 自定义图片上传处理函数
		type: [Function, null],
		default: null
	}
});

const editorRef = ref(null);

const { addToolbarHorizontalDividers } = useToolbarDivider();

const emits = defineEmits(['update:modelValue']);

const textContent = ref(props.modelValue);
watch(
	() => props.modelValue,
	() => {
		textContent.value = props.modelValue;
	}
);
watch(textContent, () => {
	emits('update:modelValue', textContent.value);
});

const imageUploadBase64 = (blobInfo, success) => {
	const type = blobInfo.blob().type;
	const img = `data:${type};base64,` + blobInfo.base64();
	success(img);
};

const init = {
	width: props.width,
	height: props.height,

	plugins:
		'formatpainter advlist anchor charmap code codesample directionality fullscreen image insertdatetime link lists media nonbreaking pagebreak preview save searchreplace table visualchars visualblocks wordcount hr searchreplace media',
	toolbar1:
		'undo redo formatpainter removeformat | _toolbarInsert | styleselect fontselect fontsizeselect | bold italic underline strikethrough subscript superscript forecolor backcolor | alignleft aligncenter alignright alignjustify outdent indent lineheight numlist bullist | table image media link charmap insertdatetime | searchreplace wordcount preview fullscreen',
	toolbar_mode: 'wrap', // 'floating', 'sliding', 'scrolling', or 'wrap'
	menu: {
		// file: { title: 'File', items: 'newdocument | preview' },
		// edit: { title: 'Edit', items: 'undo redo | cut copy | selectall | searchreplace' },
		// view: { title: 'View', items: 'code wordcount | visualchars visualblocks | preview fullscreen' },
		insert: {
			title: 'Insert',
			items: 'image link media template codesample charmap inserttable insertdatetime | hr pagebreak nonbreaking anchor'
		}
		// format: {
		// 	title: 'Format',
		// 	items: 'bold italic underline strikethrough superscript subscript codeformat | formats blockformats fontformats fontsizes align lineheight | forecolor backcolor | removeformat'
		// },
		// table: { title: 'Table', items: 'inserttable | cell row column | tableprops deletetable' }
	},
	menubar: 'insert',
	statusbar: false, // 是否显示底部状态栏

	language: 'zh_CN', // 语言包
	skin: false, // 设置为false绕过请求
	content_css: false, // 设置为false绕过请求
	content_style: contentCssText + skinContentCssText,

	fontsize_formats: '8px 10px 12px 14px 16px 18px 20px 24px 28px 30px 34px 36px 48px 56px 72px 76px',
	font_formats:
		'微软雅黑=Microsoft YaHei,Helvetica Neue,PingFang SC,sans-serif;苹果苹方=PingFang SC,Microsoft YaHei,sans-serif;宋体=simsun,serif;仿宋体=FangSong,serif;黑体=SimHei,sans-serif;Arial=arial,helvetica,sans-serif;Arial Black=arial black,avant garde;Book Antiqua=book antiqua,palatino;',

	placeholder: props.placeholder,

	external_plugins: {
		//word粘贴支持图片
		powerpaste: '/commonprovide/Tinymce/powerpaste/plugin.min.js'
	},
	// convert_urls: false, //保存链接地址的完整性，防止域名相同时的相对路径转换
	init_instance_callback: props.initCallback,
	//图片上传默认使用base64
	images_upload_handler: props.imagesUploadHandler || imageUploadBase64,
	powerpaste_word_import: 'merge', // 参数可以是propmt, merge, clear，效果自行切换对比
	powerpaste_html_import: 'merge', // propmt, merge, clear
	powerpaste_allow_local_images: true, //粘贴图片，默认为true
	setup: (editor) => {
		// addIcons(editor);
		const { onEditorInit, onUiRegistry } = moveMenuToToolbar(editor);
		onUiRegistry();
		editor.on('init', () => {
			onEditorInit();
			addToolbarHorizontalDividers(editor.container);
		});
		editor.on('NodeChange', () => {
			try {
				editor
					.getBody()
					.querySelectorAll('img')
					.forEach((img) => {
						if (!img.hasAttribute('style')) {
							img.setAttribute('style', 'max-width:100%;height:auto;');
						}
					});
			} catch (e) {
				console.warn('设置图片样式失败', e);
			}
		});
	},
	...props.initOptions
};
</script>
