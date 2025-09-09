import { onUnmounted, nextTick } from 'vue';

export const useToolbarDivider = () => {
  const addDivider = (toolbarEl) => {
    if (!(toolbarEl instanceof HTMLElement)) {
      return;
    }

    toolbarEl.querySelectorAll('.tox-toolbar__custom__divider').forEach((dividerEl) => {
      dividerEl.remove();
    });

    const toolbarGroupEls = toolbarEl.querySelectorAll('.tox-toolbar__group');
    if (!toolbarGroupEls.length) {
      return;
    }

    const toolbarHeight = toolbarEl.offsetHeight;
    const toolbar__groupHeight = toolbarGroupEls[0].offsetHeight;
    const rowCount = Math.round(toolbarHeight / toolbar__groupHeight);
    if (rowCount < 2) {
      return;
    }

    const dividerPercentageList = Array.from({ length: rowCount - 1 }, (_, i) => {
      return ((i + 1) / rowCount) * 100;
    });

    const dividerCssList = dividerPercentageList.map((percentage) => ({
      content: '',
      position: 'absolute',
      left: 0,
      right: 0,
      top: `${percentage}%`,
      transform: 'translateY(-50%)',
      'border-top': '1px solid #ebf0fa'
    }));

    dividerCssList.forEach((css) => {
      const dividerEl = document.createElement('div');
      Object.assign(dividerEl.style, css);
      dividerEl.classList.add('tox-toolbar__custom__divider');
      toolbarEl.appendChild(dividerEl);
    });
  };

  let observer = null;

  const addToolbarHorizontalDividers = (editorEl) => {
    if (!editorEl) {
      return;
    }

    observer = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        requestAnimationFrame(() => {
          const toolbarEl = entry.target?.querySelector('.tox-toolbar');
          addDivider(toolbarEl);
        });
      });
    });

    observer.observe(editorEl);
  };

  onUnmounted(() => {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  });

  return {
    addDivider,
    addToolbarHorizontalDividers
  };
};
