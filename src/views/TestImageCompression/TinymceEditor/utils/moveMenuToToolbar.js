/**
 * 将menu的idx的按钮移动到toolbar的text上 （例 menu[0] 移动到 toolbar的_toolbarInsert）
 */
const moveTargetLabels = ['_toolbarInsert'];

const getToBeMovedElements = (editorEl, TOOLBAR_BTN_LABEL, idx) => {
	const menuItemInsertEl = editorEl.querySelector('[role="menubar"]').children[idx];
	const toolbarContainerInsertEl = Array.from(editorEl.querySelector(['[role="group"]'])?.children || []).find((el) =>
		Array.from(el.querySelectorAll('.tox-tbtn__select-label')).some(
			(labelEl) => labelEl.innerHTML === TOOLBAR_BTN_LABEL
		)
	);
	return {
		menuItemInsertEl,
		toolbarContainerInsertEl
	};
};

const moveMenuToToolbar = (editor) => {
	const onEditorInit = () => {
		const editorEl = editor.getContainer();
		moveTargetLabels.forEach((label, idx) => {
			const { menuItemInsertEl, toolbarContainerInsertEl } = getToBeMovedElements(editorEl, label, idx);
			formatMenuItemEl(menuItemInsertEl);
			if (menuItemInsertEl && toolbarContainerInsertEl) {
				toolbarContainerInsertEl.innerHTML = '';
				toolbarContainerInsertEl.appendChild(menuItemInsertEl);
			}
		});
	};

	const onUiRegistry = () => {
		moveTargetLabels.forEach((label) => {
			editor.ui.registry.addMenuButton(label, {
				fetch: () => {},
				text: label
			});
		});
	};

	const formatMenuItemEl = (menuItemEl) => {
		menuItemEl.style['justify-content'] = 'space-between';
		const svgContainerEl = menuItemEl.querySelector('.tox-mbtn__select-chevron');
		svgContainerEl.style.display = 'flex';
		svgContainerEl.style.fill = 'rgba(70, 90, 128, .5)';
	};

	return {
		onEditorInit,
		onUiRegistry
	};
};

export default moveMenuToToolbar;
