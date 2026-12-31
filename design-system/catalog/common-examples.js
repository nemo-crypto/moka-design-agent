const commonExamples={
 InputNumber:['数字步进器','输入 1 至 10 的整数，失焦时取整并限制范围。支持键盘方向键。修改 min、max、step 后可输入负数和小数，格式化值单独显示。',
 '<div class="mk-stepper"><button type="button" aria-label="减少">−</button><input type="number" aria-label="数量" min="1" max="10" value="1"><button type="button" aria-label="增加">+</button><output aria-label="格式化数值"></output></div>'],
 Textarea:['多行输入','输入或粘贴文本查看计数，按原生 maxlength 的 UTF-16 单元限制长度。',
 '<div class="mk-count"><label>备注<textarea rows="4" maxlength="120" placeholder="最多 120 个字符"></textarea></label><output></output></div>'],
 PasswordInput:['密码输入','测试明文切换时使用虚构内容。切换不会清空输入。',
 '<div class="mk-password"><div class="mk-split"><input aria-label="示例密码" type="password" placeholder="请使用虚构内容" autocomplete="new-password"><button type="button">显示</button></div></div>'],
 Segmented:['分段选择','按方向键切换选项。多个实例需分别设置 radio 的 name。',
 '<div class="mk-segment" role="group" aria-label="显示密度"><label><input type="radio" name="density" checked>紧凑</label><label><input type="radio" name="density">标准</label><label><input type="radio" name="density">宽松</label></div>'],
 Avatar:['头像','无图片时显示姓名首字母。在线状态同时提供可访问名称。',
 '<div class="mk-split"><span class="mk-avatar" role="img" aria-label="林晓，在线" data-online>林</span><span class="mk-avatar" role="img" aria-label="Alex Chen">AC</span></div>'],
 Card:['卡片','标题、摘要与可展开的次要信息。窄屏下跟随父容器宽度。',
 '<article class="mk-box"><strong>排版指南</strong><p>字号、字重与行距</p><details><summary>查看说明</summary>使用实际标题和长段落测试换行。</details></article>'],
 Divider:['分隔线','两侧线条弹性拉伸，适合简短分组文字。',
 '<div class="mk-stack"><strong>常用选项</strong><div class="mk-line">更多</div><span>其他选项</span></div>'],
 Skeleton:['骨架屏','用于内容加载阶段，数据就绪后替换整个状态区域。系统开启减少动态效果时停止呼吸动画。',
 '<div class="mk-stack" role="status" aria-label="加载中"><span class="mk-skeleton" style="width:55%"></span><span class="mk-skeleton"></span><span class="mk-skeleton" style="width:80%"></span></div>'],
 Accordion:['手风琴','使用同名 details 保持单项展开。不同实例需更换 name。',
 '<div class="mk-stack"><details class="mk-box" name="help" open><summary>如何开始？</summary>先选择组件。</details><details class="mk-box" name="help"><summary>如何复用？</summary>复制示例代码并引入样式。</details></div>'],
 Tree:['树形列表','逐层展开并选择叶子，父节点仅负责折叠，不做级联勾选。',
 '<div class="mk-tree"><details open><summary>资源</summary><details><summary>图像</summary><label><input type="checkbox">照片</label><label><input type="checkbox">插画</label></details><label><input type="checkbox">字体</label></details></div>'],
 Descriptions:['描述列表','语义化键值对，长值自动换行。',
 '<div class="mk-stack"><dl><dt>名称</dt><dd>Moka UI</dd><dt>语言</dt><dd>简体中文</dd><dt>版本标记</dt><dd>preview-component-library-001</dd></dl></div>'],
 Kbd:['快捷键提示','用键帽样式展示组合键，不注册全局快捷键。',
 '<div class="mk-split">查找 <kbd class="mk-kbd">⌘</kbd> + <kbd class="mk-kbd">F</kbd></div>']
};

// 公共原型使用合成内容，不发起业务请求。
const extensionGroups={};
function extend(group,key,title,note,body){
 extensionGroups[group]=[extensionGroups[group],key].filter(Boolean).join(' ');
 commonExamples[key]=[title,note,'<div class="mk-box mk-extra" data-kind="'+key+'">'+body+'</div>'];
}
const action=label=>'<button type="button">'+label+'</button>';
const art='<svg viewBox="0 0 240 100" role="img" aria-label="山谷插图"><rect width="240" height="100" fill="var(--color-bg2)"/><circle cx="176" cy="31" r="16" fill="var(--color-p1)"/><path d="M0 90L80 24L155 90L192 60L240 100H0" fill="var(--color-t2)"/></svg>';
const inputGroup='输入与选择',layoutGroup='容器与布局',mobileGroup='触控与移动端',mediaGroup='文件与媒体';
for(const [k,t,n,s] of [
 ['Container','内容容器','最大宽 420，窄屏保留内边距。','<p>正文随容器收窄，内容决定高度。</p>'],
 ['Grid','自适应网格','每列至少 120px，空间不足自动换行。','<div class="mk-grid"><b>概览</b><b>动态</b><b>设置</b></div>'],
 ['Stack','垂直堆叠','固定间距，长内容向下推开后续项。','<div class="mk-stack"><b>标题</b><span>补充说明</span>'+action('继续')+'</div>'],
 ['Space','间隔','调整滑杆检查动作间距和换行。','<input type="range" min="0" max="36" aria-label="间距"><div class="mk-split">'+action('取消')+action('应用')+'</div>'],
 ['Flex','弹性布局','宽屏两端对齐，放不下自动折行。','<div class="mk-split" style="justify-content:space-between">个人资料'+action('编辑')+'</div>'],
 ['AspectRatio','宽高比','16:9 容器，插图居中，防止资源加载后布局跳动。','<div style="aspect-ratio:16/9;display:grid;align-items:center">'+art+'</div>']
])extend(layoutGroup,k,t,n,s);
extend(inputGroup,'Form','表单','比对两次输入。使用 taken@example.com 模拟占用，等待期间拦截重复提交。','<form><label>联系邮箱<input type="email" required autocomplete="email" placeholder="name@example.com"><span class="mk-error" aria-live="polite"></span></label><label>再次输入邮箱<input type="email" required autocomplete="off" placeholder="请再次输入联系邮箱"><span class="mk-error" aria-live="polite"></span></label><button type="submit">保存</button><output></output></form>');
extend(inputGroup,'FormItem','表单项','输入为空时失焦反馈，修改后清除错误。','<label>昵称（必填）<input required maxlength="20"></label><output></output>');
extend(inputGroup,'FormGroup','字段组','相同信息用 fieldset 和 legend 分组。','<fieldset><legend>收件信息</legend><label>地区<input autocomplete="off"></label><label>街道<input autocomplete="off"></label></fieldset>');
extend(inputGroup,'OTPInput','验证码','保留前导零，兼容全角数字与整段粘贴，只检查本地格式。','<label>六位验证码<input inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" dir="ltr"></label><output></output>');
extend(inputGroup,'TextField','文本框','最多 24 个字符，清空后回焦。','<label>标题<input maxlength="24"></label>'+action('清空')+'<output></output>');
for(const [k,t] of [['AppBar','顶部工具栏'],['Sidebar','侧边导航'],['BottomNavigation','底部导航'],['NavigationRail','窄侧导航'],['Anchor','锚点导航']]){
 const items=['概览','动态','设置'];
 extend('导航与操作',k,t,'键盘与点按切换选中项。嵌入页面时由宿主提供路由和固定位置。','<div class="mk-nav" aria-label="'+t+'" role="group">'+items.map(action).join('')+'</div><output></output>');
}
extend('布局与展示','Statistic','统计值','等宽数字，保留单位和精度。','<dl><dt>本月访问量</dt><dd style="font-variant-numeric:tabular-nums">12,540 次</dd></dl>');
extend('布局与展示','Timeline','时间线','步骤有文字状态，按时间排序。','<ol><li>已创建</li><li aria-current="step">审核中</li><li>待发布</li></ol>');
extend('布局与展示','DataGrid','可编辑表格','在单元格中编辑数量，合计即时更新。','<table><thead><tr><th>项目</th><th>数量</th></tr></thead><tbody>'+['A','B'].map(k=>'<tr><th>'+k+'</th><td><input aria-label="'+k+' 数量" type="number" value="1" min="0" max="99"></td></tr>').join('')+'</tbody></table><output></output>');
extend('布局与展示','Result','结果页','失败后允许重试。演示在本地切换结果。','<output>保存失败</output>'+action('重试'));
extend('布局与展示','Status','状态标记','文字和图形共同说明状态。','<span role="status">✓ 已完成</span>');
for(const [k,t,label] of [['Snackbar','操作提示','撤销'],['Notification','通知','标为已读'],['Banner','页面横幅','关闭'],['LoadingOverlay','加载遮罩','取消加载']]){
 extend('弹层与反馈',k,t,'提供可聚焦的退出操作，状态变化由读屏播报。','<output>'+({Snackbar:'已移除',Notification:'有新通知',Banner:'维护期间服务只读',LoadingOverlay:'处理中'})[k]+'</output>'+action(label));
}
for(const [k,t] of [['BottomSheet','底部面板'],['ActionSheet','操作菜单']]){
 extend(mobileGroup,k,t,'底部弹出，确认回填，取消和 Esc 恢复焦点。',action('打开')+'<dialog aria-label="'+t+'">'+action('保存草稿')+action('取消')+'</dialog><output></output>');
}
extend(mobileGroup,'PullToRefresh','下拉刷新','向下划动 60px 或点按按钮触发本地刷新。',action('刷新')+'<output></output>');
extend(mobileGroup,'SwipeAction','滑动操作','横向滑动或点按展开操作，支持撤销。',action('更多操作')+'<div hidden>'+action('移除')+'</div><output></output>');
extend(mediaGroup,'Image','图片','矢量占位保持比例，替换时保留替代文本。',art);
extend(mediaGroup,'ImagePreview','图片预览','打开原图，Esc 或关闭按钮返回。',action('查看图片')+'<dialog aria-label="预览">'+art+action('关闭')+'</dialog>');
extend(mediaGroup,'VideoPlayer','视频播放','仅播放自己选择的本地视频，保留原生控制。','<input type="file" accept="video/*" aria-label="选择视频"><video controls playsinline preload="metadata"></video>');
extend(mediaGroup,'FilePreview','文件预览','仅预览小于 64 KiB 的纯文本，以文本方式呈现。','<input type="file" accept="text/plain" aria-label="选择文本文件"><pre></pre>');
extend(inputGroup,'Cascader','级联选择','切换分组时重置下级选项。','<select aria-label="类别"><option>设计</option><option>开发</option></select><select aria-label="细分"></select>');
extend(inputGroup,'TreeSelect','树形选择','展开分类并勾选，折叠后保留已选状态。','<details open><summary>界面资源</summary><label><input type="checkbox">图标</label><label><input type="checkbox">插画</label></details>');
extend(inputGroup,'Transfer','穿梭选择','双向移动项目，空列表禁用对应操作。','<select size="3" aria-label="可选"><option>设计</option><option>开发</option></select>'+action('加入')+action('移回')+'<select size="3" aria-label="已选"></select>');
extend(inputGroup,'TimePicker','时间选择','本地时间，按 15 分钟步进。','<label>时间<input type="time" step="900" value="09:00"></label>');
extend(inputGroup,'ColorPicker','颜色选择','选择后显示十六进制色值。','<label>颜色<input type="color" value="#295be9"></label><output></output>');
extend('辅助工具','CopyButton','复制','无剪贴板权限时选中文本供手动复制。','<input aria-label="示例编号" value="DEMO-001" readonly>'+action('复制')+'<output></output>');
extend('辅助工具','Resizable','调整尺寸','拖动调整或用方向键调节宽度。','<input type="range" aria-label="宽度" min="40" max="100"><div class="mk-resize">预览</div>');
extend('辅助工具','Watermark','水印','纯展示用途，避免拦截点击。','<div style="position:relative">'+art+'<span aria-hidden="true" style="position:absolute;inset:40%;pointer-events:none">样稿</span></div>');
extend('辅助工具','Tour','操作引导','逐步演示，可随时结束并重新开始。','<output>1 / 3　选择页面</output>'+action('下一步')+action('结束'));
extend('辅助工具','BackToTop','回到顶部','仅滚动当前阅读区域。','<div tabindex="0" style="overflow:auto;max-height:100px">'+Array.from({length:12},(_,i)=>'<p>第 '+(i+1)+' 段</p>').join('')+'</div>'+action('回到顶部'));
extend('编辑输入','RichTextEditor','富文本编辑','选择文字后加粗，支持撤销。演示内容不提交。',action('加粗')+action('撤销')+'<div role="textbox" contenteditable="true" aria-label="正文">选择这段文字</div>');
extend('编辑输入','MarkdownEditor','Markdown 编辑','安全预览一级标题和普通段落，不解析 HTML。','<textarea aria-label="Markdown"># 标题</textarea><div></div>');
extend('编辑输入','CodeBlock','代码块','代码仅展示，保留缩进，支持局部滚动。','<pre tabindex="0" role="region" aria-label="代码示例，可横向滚动"><code>const theme = "light"</code></pre>');
extend('编辑输入','Mention','提及','输入 @ 后选择合成用户。','<label>留言<input></label><div hidden>'+action('@Mika')+action('@Kai')+'</div>');
