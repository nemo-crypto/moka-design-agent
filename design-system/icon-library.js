// 普通脚本可在 file:// 下加载，资源路径相对当前脚本解析。
(() => {
  const base = new URL('icon-packs/', document.currentScript.src);
  const cache = new Map();
  window.mokaPacks = Object.create(null);
  let nextId = 0;

  function load(key) {
    if (!cache.has(key)) {
      const request = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = new URL(key + '.js', base);
        script.onload = () => { script.remove(); resolve(); };
        script.onerror = () => { script.remove(); reject(new Error('无法加载 ' + key)); };
        document.head.append(script);
      }).then(async () => {
        if (key === 'components') return window.mokaComponents;
        if (key === 'index') return window.mokaSources;
        const raw = atob(window.mokaPacks[key]);
        delete window.mokaPacks[key];
        const bytes = Uint8Array.from(raw, ch => ch.charCodeAt(0));
        const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
        return new Response(stream).json();
      }).catch(error => { cache.delete(key); throw error; });
      cache.set(key, request);
    }
    return cache.get(key);
  }

  const originals = {name:'Moka Originals', names:Object.keys(window.mokaIcons), license:'项目原创'};
  async function catalog() {
    return {moka: originals, ...await load('index')};
  }

  function uniqueIds(body) {
    const prefix = 'mk' + (++nextId) + '-';
    return body.replace(/(\bid="|\bhref="#|url\(#)([\w.-]+)/g, '$1' + prefix + '$2');
  }

  function format([width, height, body], options = {}) {
    const size = [16,20,24,32,48].includes(options.size) ? options.size : 24;
    const color = /^(currentColor|#[a-f\d]{6}|var\(--(accent|ink|muted|error|success|warning)\))$/i.test(options.color) ? options.color : 'currentColor';
    if (options.stroke >= 1 && options.stroke <= 3 && /stroke="currentColor"/.test(body)) {
      body = body.replace(/stroke-width="[\d.]+"/g, 'stroke-width="' + Number(options.stroke) + '"');
    }
    body = uniqueIds(body).replaceAll('currentColor', color);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size +
      '" viewBox="0 0 ' + width + ' ' + height + '" aria-hidden="true">' + body + '</svg>';
  }

  async function svg(id, options) {
    const [key, name, extra] = id.split(':');
    if (!name || extra !== undefined) throw new Error('需要 库名:图标名');
    if (key === 'moka' && originals.names.includes(name)) {
      const body = '<path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="' + mokaIcons[name] + '"/>';
      return format([24,24,body], options);
    }
    const sources = await load('index');
    if (!Object.hasOwn(sources, key)) throw new Error('未知图标库');
    const pack = await load(key);
    if (!Object.hasOwn(pack, name)) throw new Error('未知图标');
    const adjustable = ['lucide','tabler','heroicons','hugeicons','fi'].includes(key);
    return format(pack[name], adjustable ? options : {...options, stroke:0});
  }

  // 只为已存在的图标生成代码，导出表在首次打开 React 面板时加载。
  async function components(id, options = {}) {
    const [markup, registry, sources] = await Promise.all([svg(id, options), load('components'), catalog()]);
    const [key, name] = id.split(':');
    const pack = sources[key];
    const mapping = registry.mapping[key];
    const size = Number(markup.match(/width="(\d+)"/)[1]);
    const color = options.color && markup.includes('="'+options.color+'"') ? options.color : 'currentColor';
    const props = ' size={'+size+'} color="'+color+'" aria-hidden="true"';
    const pen = Number(options.stroke);
    const stroke = pen >= 1 && pen <= 3 ? ' strokeWidth={'+pen+'}' : '';
    const variants = [];
    function add(label, packages, imports, jsx, note) {
      const install = 'npm install '+packages.map(pkg=>pkg+'@'+registry.versions[pkg]).join(' ');
      const code = imports+'\n\nexport default function MokaIcon() {\n  return '+jsx+';\n}';
      variants.push({label, install, code, note});
    }
    const direct = mapping?.direct?.[name];
    if (direct) add('Lucide React', ['lucide-react'],
      'import { '+direct+' } from "lucide-react";', '<'+direct+props+stroke+' />',
      '使用 Lucide 原生组件。不同版本的路径可能略有差异。');
    const bundled = pack.bundle === 'react-icons';
    const component = bundled ? name : mapping?.names[name];
    if (component) add('React Icons', ['react-icons'],
      'import { '+component+' } from "react-icons/'+(bundled?key:mapping.path)+'";',
      '<'+component+props+(key==='lucide'?stroke:'')+' />',
      bundled?'组件和预览来自同一版本。':'按名称匹配，原库的版本与默认描边可能不同。精确复用请选择离线 SVG。');
    if (key === 'hugeicons') add('Hugeicons React', ['@hugeicons/react','@hugeicons/core-free-icons'],
      'import { HugeiconsIcon } from "@hugeicons/react";\nimport { '+name+' } from "@hugeicons/core-free-icons";',
      '<HugeiconsIcon icon={'+name+'}'+props+stroke+' />', '使用免费版图标数据与 React 渲染组件。');
    const [, w, h, body] = markup.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"[^>]*>([\s\S]*)<\/svg>$/);
    const data = JSON.stringify({width:Number(w),height:Number(h),body});
    add('Iconify React · 离线 SVG', ['@iconify/react'],
      'import { Icon } from "@iconify/react/offline";\n\nconst icon = '+data+';',
      '<Icon icon={icon} width={'+size+'} height={'+size+'} aria-hidden="true" />',
      '图形数据随代码导出，不请求图标 API。');
    return variants;
  }

  window.mokaIconLibrary = {catalog, svg, components};
})();
