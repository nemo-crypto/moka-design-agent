"""用真实需求句式检查所有技能的自动推荐与协作边界。"""
import json
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[1]
skills = {p.parent.name for p in (root/'skills').glob('*/SKILL.md')}
samples = """
accessibility|无障碍检查|读屏顺序|WCAG 对比度|VoiceOver 焦点
asset-management|素材管理|资产归档|统一资源命名|切图导出
color-system|深色配色|按钮颜色|品牌色值|浅色主题配色
competitor-analysis|竞品分析|比较竞对|竞争分析|调研钱包竞品
component-design|设计按钮组件|组件变体|弹窗组件规范|表格组件封装
content-design|优化登录文案|写错误提示语|按钮微文案|空状态提示语
design|从零设计钱包|整套交易页面|完整产品改版|跨页面引导
design-handoff|开发交接|导出交付标注|设计交付|整理交接文档
design-lint|设计稿自动检查|图层越界|Figma 图层命名|跨缝检查
design-performance|首屏性能|列表掉帧|性能预算|定位布局偏移
design-quality|发布前检查|评审交付清单|验收出稿质量|发布前走查
design-retest|复验历史报告|修复后回归|检查 audit.json|复验登录
design-review|验收报告|修改前后评分|A/B 对比|走查首页
design-style|改品牌风格|提升审美|消除模板感|品牌升级
design-system-sync|同步设计系统|组件库同步|设计与代码同步|设计系统差异
design-tokens|设计令牌|Design tokens|主题变量|语义变量
design-version|设计版本|设计变更记录|版本回滚|版本管理
figma-design|Figma 出稿|Figma 画板|用 Figma 生成设计|在 Figma 画板排版
figma-library|Figma 组件库|发布 Figma 库|Figma 变体|Figma 共享库
figma-to-code|Figma 转代码|把 Figma 还原成 React|用 Figma 生成代码|Figma 实现代码
icon-design|绘制图标|icon 规范|icon 设计|统一图标网格
information-architecture|信息架构|站点地图|优化导航结构|栏目层级
interaction-design|重试表单|鼠标操作|验证码弹窗|键盘导航
localization-design|多语言文案|长译文换行|国际化|RTL 排版
mobile-design|iOS 导航|Android 返回|安卓控件|触觉反馈
motion-3d|三维动效|3D 卡片动画|立方体动画|空间旋转动效
motion-brand|品牌动画|Logo 动效|品牌启动动效|logo 描边动画
motion-data|金额滚动动画|余额动效|排行动画|图表动效
motion-design|动画时序|动效设计|弹跳|翻牌
motion-feedback|Toast 动画|加载动效|成功动画|提交动效
motion-handoff|动效 ZIP|动画交接|导出动效交付包|交付加载动画
motion-interaction|磁吸|按钮动效|悬停动画|按钮弹跳
motion-marketing|奖励动画|抽奖动效|转盘动画|抽奖弹跳
motion-review|评审动画|检查动效|动画验收|走查转场动画
motion-scroll|滚动驱动动画|视差动效|滚动叙事动画|随滚动播放动画
motion-transition|转场|页面转场|弹窗转场动画|路由转场动效
motion-vector|SVG 动画|矢量动效|Lottie|路径描边动画
motion-video|导出动画 MP4|动效分镜|视频动画|WebM 动效
product-analysis|需求分析|拆解 PRD|产品分析|需求验收条件
responsive-design|折叠屏|超宽屏|多窗口|响应式页面
typography|标题字号|行高|字重|金额精度
ui-audit|验收 https://example.org|检查页面 URL|走查线上页面|评审 http://localhost/
user-flow|用户流程|兑换流程图|用户路径|梳理任务流
ux-research|用户访谈|可用性测试|用户调研|研究计划
visual-design|首页界面|设计页面|生成静态稿|调整登录页面
visual-regression|截图对比|检查基准图|双图回归|找不同
wireframe|低保真原型|线框图|wireframe|画交易页线框
"""
expected = {}
for row in samples.strip().splitlines():
    name, *texts = row.split('|')
    assert len(texts) == 4 and all(texts)
    for text in texts:
        assert text not in expected
        expected[text] = 'moka-' + name
assert set(expected.values()) == skills, set(expected.values()) ^ skills

expected.update({
    '价格提醒联动': 'moka-interaction-design',
    '复验历史报告并输出验收报告': 'moka-design-retest',
    '走查 https://example.com 并输出验收报告': 'moka-ui-audit',
    '检查截图并生成验收报告': 'moka-visual-regression',
    '仅对比两张截图': 'moka-visual-regression',
    '只改 iOS 按钮字号': 'moka-typography',
    '只改 Android 按钮颜色': 'moka-color-system',
    '从零设计钱包全流程，包含设计交付': 'moka-design',
    '不要 $moka-typography，只改字号': 'moka-design',
    '不使用 $moka-ui-audit，检查 https://example.com': 'moka-design-review',
    '表单草稿恢复': 'moka-interaction-design',
    '资产分布图': 'moka-visual-design',
    'Token 治理': 'moka-design-tokens',
    '组件状态矩阵': 'moka-component-design',
    '弱网恢复和撤销操作': 'moka-interaction-design',
    '跨端一致性': 'moka-responsive-design',
    '从零设计整套钱包，支持超大金额': 'moka-design',
    'Figma 转代码，适配德语长文案': 'moka-figma-to-code',
    '复验历史报告里的长译文溢出': 'moka-design-retest',
    '检查超大金额截图': 'moka-visual-regression',
    '检查多语言压力测试': 'moka-localization-design',
    '阿拉伯语排版': 'moka-localization-design',
    '德语长文案': 'moka-localization-design',
    '文案扩展 50%': 'moka-localization-design',
    '超大金额排版': 'moka-typography',
    '极小余额精度': 'moka-typography',
    '负数金额显示': 'moka-typography',
    '超大金额滚动动画': 'moka-motion-data',
    '不要动画只改字号': 'moka-typography',
    '将 Figma 转代码，跳过 $moka-component-design': 'moka-figma-to-code',
    '不要 $moka-motion-design，$moka-color-system': 'moka-color-system',
    '不要动效，只改金额字号': 'moka-typography',
    '只改颜色，不需要动画': 'moka-color-system',
    '不要图标，改为线框': 'moka-wireframe',
    '跳过评审，画用户路径': 'moka-user-flow',
    '修复验证码弹窗': 'moka-interaction-design',
    '复验修复后 https://example.org': 'moka-design-retest',
    '评审 https://www.figma.com/design/test': 'moka-design-review',
    '从零设计钱包全流程': 'moka-design',
    '$moka-missing Figma 转代码': 'moka-figma-to-code',
    '$moka-typo $moka-design $moka-user-flow $moka-user-flow': 'moka-design',
    '不要 $moka-motion-video，做静态稿': 'moka-visual-design',
    '只改动效 ZIP': 'moka-motion-handoff',
    'Figma 转代码，不要动画': 'moka-figma-to-code',
    '不要动画，只改按钮颜色': 'moka-color-system',
})
program = """
const {route}=require('./design-system/guide/rules.js')
const inputs=JSON.parse(require('fs').readFileSync(0,'utf8'))
console.log(JSON.stringify(inputs.map(route)))
"""
results = json.loads(subprocess.check_output(
    ['node', '-e', program], cwd=root, input=json.dumps(list(expected)), text=True))
assert len(results) == len(expected)
for (prompt, primary), result in zip(expected.items(), results):
    assert result['skill'] == primary, (prompt, primary, result['skill'])
    if prompt in ('文案扩展 50%', '极小余额精度', '德语长文案'):
        assert any(item['href'] == 'stress.html' for item in result['examples']), result
    if prompt in ('组件状态矩阵', '弱网恢复和撤销操作', '跨端一致性'):
        assert any(item['href'] == 'states.html' for item in result['examples'])
    extra = result['supporting']
    assert set(extra) <= skills and len(extra) == len(set(extra)) and primary not in extra
    if result['suppressMotion']:
        assert not any(item['motion'] for item in result['examples'])
    if '跳过 $moka-component-design' in prompt:
        assert 'moka-component-design' not in extra
    if prompt.startswith('$moka-typo'):
        assert result['unknown'] == ['moka-typo'] and extra == ['moka-user-flow']
    if prompt.startswith('Figma 转代码'):
        assert extra == ['moka-design-tokens', 'moka-component-design', 'moka-visual-regression']
    if result['mode'] == 'Quick':
        assert not extra
print(f'PASS {len(expected)} prompts / {len(skills)} skills')
