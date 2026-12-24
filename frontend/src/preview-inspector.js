(() => {
  if (typeof window === 'undefined' || !window.document || !window.parent || window.parent === window) return;

  const win = window;
  const doc = win.document;
  let parentOrigin = '';
  let overlay;
  let badge;
  let lockedSelection;
  let highlightFrame = null;

  const resetHighlight = () => {
    lockedSelection = undefined;
    if (highlightFrame !== null) {
      win.cancelAnimationFrame(highlightFrame);
      highlightFrame = null;
    }
    if (overlay) overlay.style.display = 'none';
  };

  win.addEventListener('message', (event) => {
    if (event.source !== win.parent) return;
    if (event.data?.type === 'liorui:traverse-history') {
      const direction = event.data.direction;
      const navigation = win.navigation;
      const canGo = direction === 'back' ? navigation?.canGoBack : direction === 'forward' && navigation?.canGoForward;
      // Navigation API 只遍历当前 iframe 的同源历史条目。
      if (canGo) navigation[direction]().finished.catch(() => {});
    } else if (event.data?.type === 'liorui:clear-selection') {
      resetHighlight();
    } else if (event.data?.type === 'liorui:inspect-mode') {
      parentOrigin = event.data.active ? (event.origin === 'null' ? '*' : event.origin) : '';
      doc.documentElement.style.cursor = parentOrigin ? 'crosshair' : '';
      if (!parentOrigin) resetHighlight();
    } else if (event.data?.type === 'liorui:capture-screenshot') {
      const requestId = event.data.requestId;
      const width = Number(event.data.width) || Math.max(win.innerWidth || 1280, 320);
      const height = Number(event.data.height) || Math.max(win.innerHeight || 800, 240);
      const replyOrigin = event.origin && event.origin !== 'null' ? event.origin : '*';
      captureViewportScreenshot(width, height)
        .then((dataUrl) => {
          win.parent.postMessage({ type: 'liorui:screenshot-captured', requestId, dataUrl }, replyOrigin);
        })
        .catch((err) => {
          win.parent.postMessage({
            type: 'liorui:screenshot-captured',
            requestId,
            error: err instanceof Error ? err.message : 'Failed to capture preview screenshot',
          }, replyOrigin);
        });
    }
  });

  // 在沙箱 iframe 同源内部截取当前视口快照（作为无头浏览器不可用时的前端降级能力）
  async function captureViewportScreenshot(width, height) {
    const prevDisplay = overlay ? overlay.style.display : '';
    if (overlay) overlay.style.display = 'none';
    try {
      const clone = (doc.body || doc.documentElement).cloneNode(true);
      clone.querySelectorAll('script, #__liorui_inspector_overlay__').forEach((n) => n.remove());
      const cssParts = [];
      doc.querySelectorAll('style').forEach((s) => {
        if (s.textContent) cssParts.push(s.textContent);
      });
      try {
        Array.from(doc.styleSheets || []).forEach((sheet) => {
          if (sheet.ownerNode && sheet.ownerNode.tagName === 'STYLE') return;
          try {
            const rules = Array.from(sheet.cssRules || []).map((r) => r.cssText).join('\n');
            if (rules) cssParts.push(rules);
          } catch {}
        });
      } catch {}
      const bg = (doc.body && win.getComputedStyle(doc.body).backgroundColor) || '#ffffff';
      const serialized = new XMLSerializer().serializeToString(clone);
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
        `<rect width="100%" height="100%" fill="${bg === 'rgba(0, 0, 0, 0)' ? '#ffffff' : bg}"/>` +
        `<foreignObject width="100%" height="100%">` +
        `<div xmlns="http://www.w3.org/1999/xhtml" style="width:${width}px;height:${height}px;overflow:hidden;">` +
        (cssParts.length ? `<style><![CDATA[${cssParts.join('\n').replace(/]]>/g, ']]]]><![CDATA[>')}]]></style>` : '') +
        serialized +
        `</div></foreignObject></svg>`;
      const bytes = new TextEncoder().encode(svg);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      const svgUrl = 'data:image/svg+xml;base64,' + btoa(bin);
      return await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = doc.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject(new Error('Canvas context unavailable'));
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/png'));
          } catch (e) {
            reject(e);
          }
        };
        img.onerror = () => reject(new Error('Failed to render screenshot image'));
        img.src = svgUrl;
      });
    } finally {
      if (overlay) overlay.style.display = prevDisplay;
    }
  }

  const NON_DECORATIVE_TAGS = new Set([
    'img', 'svg', 'video', 'audio', 'canvas', 'iframe', 'picture', 'object', 'embed',
    'input', 'textarea', 'select', 'button', 'a', 'label', 'hr',
  ]);
  const INTERACTIVE_ROLES = new Set([
    'button', 'link', 'checkbox', 'switch', 'radio', 'tab', 'menuitem', 'textbox', 'slider', 'combobox', 'option',
  ]);

  function isInspectorOverlay(el) {
    return Boolean(el && (el.id === '__liorui_inspector_overlay__' || el.closest?.('#__liorui_inspector_overlay__')));
  }

  // 判断元素是否为无内容且全覆盖/绝对定位的纯装饰背景遮罩层
  function isDecorativeOverlay(el) {
    if (!el || isInspectorOverlay(el)) return false;
    const tag = el.tagName?.toLowerCase() ?? '';
    if (!tag || tag === 'html' || tag === 'body' || NON_DECORATIVE_TAGS.has(tag)) return false;
    const role = (el.getAttribute('role') ?? '').toLowerCase();
    if (INTERACTIVE_ROLES.has(role)) return false;
    const tabIndexAttr = el.getAttribute('tabindex');
    if (tabIndexAttr !== null && Number.isFinite(Number(tabIndexAttr)) && Number(tabIndexAttr) >= 0) return false;
    if (el.childElementCount > 0 || (el.textContent ?? '').trim() !== '') return false;

    const style = win.getComputedStyle(el);
    if (style.position !== 'absolute' && style.position !== 'fixed') return false;

    if (el.getAttribute('aria-hidden') === 'true') return true;
    const zIndex = Number(style.zIndex);
    if (Number.isFinite(zIndex) && zIndex < 0) return true;

    const parent = el.parentElement;
    if (parent) {
      const rect = el.getBoundingClientRect();
      const parentRect = parent.getBoundingClientRect();
      if (
        parentRect.width > 0 &&
        parentRect.height > 0 &&
        rect.width >= parentRect.width - 2 &&
        rect.height >= parentRect.height - 2 &&
        Math.abs(rect.left - parentRect.left) <= 2 &&
        Math.abs(rect.top - parentRect.top) <= 2
      ) {
        return true;
      }
    }
    return false;
  }

  function resolveHitTarget(event) {
    if (!(event.target instanceof Element)) return null;
    const rawTarget = event.target;
    if (isInspectorOverlay(rawTarget)) return null;
    if (!isDecorativeOverlay(rawTarget)) return rawTarget;

    if (typeof doc.elementsFromPoint === 'function' && Number.isFinite(event.clientX) && Number.isFinite(event.clientY)) {
      const stack = doc.elementsFromPoint(event.clientX, event.clientY);
      for (const candidate of stack) {
        if (candidate instanceof Element && !isInspectorOverlay(candidate) && !isDecorativeOverlay(candidate)) {
          return candidate;
        }
      }
    }

    let fallback = rawTarget.parentElement;
    while (fallback && isDecorativeOverlay(fallback)) {
      fallback = fallback.parentElement;
    }
    return fallback ?? rawTarget;
  }

  // 读取直接包裹该 DOM 节点的 React 组件 Fiber 上记录的源码标记（兼容 Web data-* 与 RNW dataSet）
  function readFiberSource(element) {
    const fiberKey = Object.keys(element).find(
      (key) => key.startsWith('__reactFiber$') || key.startsWith('__reactInternalInstance$')
    );
    if (!fiberKey) return null;

    let fiber = element[fiberKey]?.return ?? null;
    for (let step = 0; fiber && step < 20; step += 1, fiber = fiber.return ?? null) {
      if (typeof fiber.type === 'string' || fiber.tag === 3) break;
      const props = fiber.memoizedProps ?? fiber.pendingProps;
      if (!props || typeof props !== 'object') continue;
      const dataSet = props.dataSet && typeof props.dataSet === 'object' ? props.dataSet : null;
      const source = props['data-liorui-id'] ?? props['data-liorui-source'] ?? dataSet?.lioruiSource;
      if (typeof source === 'string' && source) {
        const tagName = props['data-liorui-name'] ?? props['data-liorui-tag'] ?? dataSet?.lioruiTag;
        return {
          source,
          tagName: typeof tagName === 'string' ? tagName : '',
        };
      }
    }
    return null;
  }

  function describe(target) {
    let current = target;
    while (current) {
      const directSource = current.getAttribute('data-liorui-id') ?? current.getAttribute('data-liorui-source');
      if (directSource) {
        const tagName =
          current.getAttribute('data-liorui-name') ??
          current.getAttribute('data-liorui-tag') ??
          current.tagName.toLowerCase();
        return {
          element: current,
          source: directSource,
          tagName,
          rect: current.getBoundingClientRect(),
        };
      }

      const fiberInfo = readFiberSource(current);
      if (fiberInfo) {
        return {
          element: current,
          source: fiberInfo.source,
          tagName: fiberInfo.tagName || current.tagName.toLowerCase(),
          rect: current.getBoundingClientRect(),
        };
      }

      const fallbackSource = current.getAttribute('data-liorui-fallback-source');
      if (fallbackSource) {
        const tagName = current.getAttribute('data-liorui-fallback-tag') ?? current.tagName.toLowerCase();
        return {
          element: current,
          source: fallbackSource,
          tagName,
          rect: current.getBoundingClientRect(),
        };
      }

      current = current.parentElement;
    }

    return {
      element: target,
      source: '',
      tagName: target.tagName.toLowerCase(),
      rect: target.getBoundingClientRect(),
    };
  }

  function parsePx(val) {
    if (!val) return 0;
    const n = parseFloat(val);
    return Number.isNaN(n) ? 0 : Math.round(n * 10) / 10;
  }

  function getBoxModelMetrics(el, rect) {
    const style = win.getComputedStyle(el);
    const margin = {
      top: parsePx(style.marginTop),
      right: parsePx(style.marginRight),
      bottom: parsePx(style.marginBottom),
      left: parsePx(style.marginLeft),
    };
    const border = {
      top: parsePx(style.borderTopWidth),
      right: parsePx(style.borderRightWidth),
      bottom: parsePx(style.borderBottomWidth),
      left: parsePx(style.borderLeftWidth),
    };
    const padding = {
      top: parsePx(style.paddingTop),
      right: parsePx(style.paddingRight),
      bottom: parsePx(style.paddingBottom),
      left: parsePx(style.paddingLeft),
    };
    return {
      margin,
      border,
      padding,
      content: {
        width: Math.max(0, Math.round((rect.width - border.left - border.right - padding.left - padding.right) * 10) / 10),
        height: Math.max(0, Math.round((rect.height - border.top - border.bottom - padding.top - padding.bottom) * 10) / 10),
      },
      rect: {
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        x: rect.x,
        y: rect.y,
      },
    };
  }

  function getComputedLayoutSummary(el) {
    const style = win.getComputedStyle(el);
    return {
      display: style.display || undefined,
      flexDirection: style.flexDirection || undefined,
      height: style.height || undefined,
      minHeight: style.minHeight || undefined,
      overflow: style.overflow || undefined,
    };
  }

  function detectActiveTheme() {
    const root = doc.documentElement;
    if (!root) return undefined;
    const dataTheme = (root.getAttribute('data-theme') || '').toLowerCase();
    if (dataTheme === 'dark' || dataTheme === 'light') return dataTheme;
    if (root.classList.contains('dark')) return 'dark';
    if (root.classList.contains('light')) return 'light';
    const scheme = (win.getComputedStyle(root).colorScheme || '').toLowerCase();
    const hasDark = scheme.includes('dark');
    const hasLight = scheme.includes('light');
    if (hasDark && !hasLight) return 'dark';
    if (hasLight && !hasDark) return 'light';
    return undefined;
  }

  function getComputedStyleSummary(el) {
    const style = win.getComputedStyle(el);
    const hasBorder =
      parsePx(style.borderTopWidth) > 0 ||
      parsePx(style.borderRightWidth) > 0 ||
      parsePx(style.borderBottomWidth) > 0 ||
      parsePx(style.borderLeftWidth) > 0;
    const bgImage = style.backgroundImage && style.backgroundImage !== 'none'
      ? style.backgroundImage.slice(0, 120)
      : undefined;
    const borderRadius = style.borderRadius && style.borderRadius !== '0px' ? style.borderRadius : undefined;
    return {
      color: style.color || undefined,
      backgroundColor: style.backgroundColor || undefined,
      backgroundImage: bgImage,
      borderColor: hasBorder ? (style.borderColor || undefined) : undefined,
      borderRadius,
      boxShadow: style.boxShadow || undefined,
      outline: style.outline || undefined,
      outlineOffset: style.outlineOffset || undefined,
      fontSize: style.fontSize || undefined,
      fontWeight: style.fontWeight || undefined,
      theme: detectActiveTheme(),
    };
  }

  function highlight({ source, tagName, rect }) {
    if (!overlay) {
      overlay = doc.createElement('div');
      overlay.id = '__liorui_inspector_overlay__';
      overlay.style.cssText =
        'position:fixed;pointer-events:none;z-index:2147483647;border:2px solid #3b82f6;background:rgba(59,130,246,0.12);border-radius:4px;box-sizing:border-box;';
      badge = doc.createElement('div');
      badge.id = '__liorui_inspector_badge__';
      badge.style.cssText =
        'position:absolute;left:0;background:#1e3a8a;color:#fff;font:11px monospace;padding:2px 6px;border-radius:4px;white-space:nowrap;';
      overlay.appendChild(badge);
      doc.body.appendChild(overlay);
    }

    Object.assign(overlay.style, {
      display: 'block',
      top: `${rect.top}px`,
      left: `${rect.left}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
    });
    badge.textContent = `<${tagName}> ${source.replace(/:\d+$/, '')}`;
    badge.style.top = rect.top < 26 ? 'calc(100% + 4px)' : '-24px';
  }

  // 捕获页面和内部容器的滚动，每帧按锁定元素的当前视口坐标重绘。
  win.addEventListener('scroll', () => {
    if (!lockedSelection || highlightFrame !== null) return;
    highlightFrame = win.requestAnimationFrame(() => {
      highlightFrame = null;
      if (!lockedSelection.element.isConnected) {
        resetHighlight();
        return;
      }
      highlight({ ...lockedSelection, rect: lockedSelection.element.getBoundingClientRect() });
    });
  }, { capture: true, passive: true });

  win.addEventListener('mousemove', (event) => {
    if (!parentOrigin || lockedSelection) return;
    const hitTarget = resolveHitTarget(event);
    if (hitTarget) {
      highlight(describe(hitTarget));
    }
  }, { passive: true });

  win.addEventListener('click', (event) => {
    if (!parentOrigin || !(event.target instanceof Element)) return;
    event.preventDefault();
    event.stopImmediatePropagation();

    const hitTarget = resolveHitTarget(event) ?? event.target;
    const selection = describe(hitTarget);
    const { element, source, tagName, rect } = selection;
    const [, file, line, column] = source.match(/^(.*):(\d+):(\d+)$/) ?? [];
    lockedSelection = selection;
    highlight(selection);

    const boxModel = getBoxModelMetrics(element, rect);
    const computedLayout = getComputedLayoutSummary(element);
    const computedStyle = getComputedStyleSummary(element);

    // 只发送完整事件，等待用户在局部编辑面板确认后再填入聊天。
    win.parent.postMessage({
      type: 'liorui:element-selected',
      element: {
        id: `el-${Date.now()}`,
        tagName,
        componentPath: (file ?? source).replace(/\\/g, '/'),
        line: line ? Number(line) : undefined,
        column: column ? Number(column) : undefined,
        className: element.getAttribute('class') ?? '',
        textSnippet: (element.textContent ?? '').trim().slice(0, 80),
        boundingBox: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
        boxModel,
        computedLayout,
        computedStyle,
      },
    }, parentOrigin);
  }, true);

  const collectRenderedFiles = () => {
    const seen = new Set();
    const files = [];
    const nodes = doc.querySelectorAll('[data-liorui-id], [data-liorui-source]');
    for (let i = 0; i < nodes.length && files.length < 64; i++) {
      const raw = nodes[i].getAttribute('data-liorui-id') ?? nodes[i].getAttribute('data-liorui-source');
      if (!raw) continue;
      const clean = raw.replace(/:\d+(?::\d+)?$/, '').replace(/\\/g, '/').replace(/^\.\//, '');
      if (!clean || seen.has(clean)) continue;
      seen.add(clean);
      files.push(clean);
    }
    return files;
  };

  let lastContextSignature = '';
  let previewContextTimer = null;
  const notifyPreviewContext = () => {
    const { pathname, search, hash, href } = win.location;
    const route = (pathname || '/') + (search || '') + (hash || '');
    const renderedFiles = collectRenderedFiles();
    const signature = `${route}|${renderedFiles.join(',')}`;
    if (signature === lastContextSignature) return;
    lastContextSignature = signature;
    win.parent.postMessage({
      type: 'liorui:preview-context',
      pathname: route,
      url: href,
      renderedFiles,
    }, '*');
  };
  const schedulePreviewContext = () => {
    if (previewContextTimer !== null) {
      win.clearTimeout(previewContextTimer);
    }
    previewContextTimer = win.setTimeout(() => {
      previewContextTimer = null;
      notifyPreviewContext();
    }, 300);
  };

  const notifyRouteChange = () => {
    const { pathname, search, hash, href } = win.location;
    win.parent.postMessage({ type: 'liorui:route-changed', pathname: pathname + search + hash, url: href }, '*');
    schedulePreviewContext();
  };
  for (const method of ['pushState', 'replaceState']) {
    const original = win.history[method].bind(win.history);
    win.history[method] = (...args) => {
      const result = original(...args);
      notifyRouteChange();
      return result;
    };
  }
  win.addEventListener('popstate', notifyRouteChange);
  win.addEventListener('hashchange', notifyRouteChange);
  win.addEventListener('load', schedulePreviewContext);
  if (typeof win.MutationObserver === 'function' && doc.body) {
    const observer = new win.MutationObserver(() => schedulePreviewContext());
    observer.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-liorui-id', 'data-liorui-source'] });
  }
  schedulePreviewContext();
})();
