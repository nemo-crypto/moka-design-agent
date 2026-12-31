"""生成与检查交互场景记录。只读核对，不模拟接口。"""
import argparse
import csv
from collections import Counter
from pathlib import Path
import sys

GROUPS = {
    'core': '初始可用|焦点与键盘|禁用或只读|取消与返回|切后台再恢复|长译文与大字|输入法与安全区|切换主题|跨账号隔离',
    'form': '必填为空|格式与长度边界|编辑后清错|多字段错误定位|粘贴与自动填充|回车与输入法组合|离开未保存内容',
    'api': '正常成功|加载中|慢响应|业务拒绝|未发出时离线|响应超时|服务不可用|会话失效|无权限|限流|返回结构异常|旧响应迟到|恢复后重试|未知业务码',
    'read': '首次无数据|筛选无结果|刷新失败有旧值|局部加载失败|加载更多失败|末页|快速切换筛选|资源已移除',
    'write': '重复点击与回车|提交后断网结果未知|服务端已受理|成功但刷新失败|版本冲突|部分成功|关闭后回到原任务|撤销失败',
    'login': '凭据错误|密码显隐|连续失败限制|验证码过期与重发|二次验证取消|忘记密码返回|注册返回|成功后跳转失败|会话确认失败|第三方授权中断',
    'native': '导航返回取消与完成|模态关闭和焦点恢复|系统选择器取消|软键盘与安全区|字号和读屏|系统权限拒绝后返回',
    'gesture': '拖动开始与取消|手势冲突和滚动接管|滑动操作的按钮替代|触觉与视觉同步|系统禁用触觉|连续滑动不重复提交',
    'pointer': '键盘顺序和可见焦点|方向键与边界|回车空格单次触发|Esc退出与归焦|悬停信息的触摸替代|鼠标拖出与指针取消',
    'window': '平板横竖屏|分屏拖动保留选中项|断点前后重排|超宽屏阅读宽度|侧栏收起与焦点|缩放和横向滚动',
    'fold': '外屏展开保留输入与选区|内屏折回保留详情与返回路径|旋转或分屏保留滚动锚点|竖向遮挡避开关键内容|横向半折与软键盘|折叠中弹窗焦点恢复|提交时切换不重复请求|切屏后报价时效与账户核对|连续缩放与减弱动效|姿态信息不可用时回退',
    'amount': '零值与负零|未知值与非法值|极小正负数|超长金额与跨位|地区分隔符与精度|金额超出可用范围',
    'quote': '切换交易对后旧帧迟到|报价乱序与重复|断线后快照恢复|报价失效|确认前价格变化|涨跌符号与减弱动态效果',
    'input': '组合输入结束与计数|超长粘贴与选区替换|复合字段长错误换行|验证码退格与自动填充|重发与旧码回包',
    'dialog': '遮罩点击保留或关闭|键盘退出与显式关闭|系统返回和下滑手势|步骤切换与焦点恢复|关闭后滚动锁释放|提交后关闭结果未知',
    'loading': '首屏骨架占位|刷新保留旧值与时间|局部重试保留筛选|慢请求与取消|切账户清除私有内容|减弱动效保留加载说明',
    'toast': '轻量成功|信息提示|非阻断失败|警告升级常驻|带操作提示|连续重复|旧计时器与新消息|跨页与弹层|暂停与恢复|辅助技术播报'
}
FIELDS = ['动作','场景ID','情景','宽度','主题','触发依据','控件与数据','反馈载体','反馈原文或静默原因',
          '消失条件','焦点与播报','恢复或终点','重试约束','进度','证据','排除理由']
PERSIST = {'金额超出可用范围','报价失效','提交后关闭结果未知','业务拒绝','会话失效','无权限','限流','提交后断网结果未知','服务端已受理','部分成功',
           '凭据错误','连续失败限制','会话确认失败','必填为空','格式与长度边界','警告升级常驻'}
KEY = ['动作','场景ID','宽度','主题']

def expected(args):
    groups = {'core',*args.groups}
    if 'login' in groups:
        groups.update(['form','write'])
    if groups.intersection(['read','write']):
        groups.add('api')
    for group,labels in GROUPS.items():
        if group not in groups:
            continue
        for i,label in enumerate(labels.split('|'),1):
            if label=='切换主题' and len(set(args.themes))==1:
                continue
            for size in dict.fromkeys(args.sizes):
                for theme in dict.fromkeys(args.themes):
                    yield {'动作':args.action,'场景ID':f'{group}-{i:02}','情景':label,
                           '宽度':str(size),'主题':theme,'进度':'待设计'}

def key(row):
    return tuple(row[k] for k in KEY)

def issues(row,verified):
    if row['进度']=='不适用':
        if not row['排除理由']:
            yield '缺排除理由'
        return
    if row['进度'] not in ('已设计','已验证'):
        yield '待设计或进度无效'
        return
    if verified and row['进度']!='已验证':
        yield '尚未验证'
    for field in FIELDS[5:13]+['证据']:
        if row[field] in ('','-','待定','待补','TODO'):
            yield '缺'+field
    carrier=''.join(row['反馈载体'].casefold().split())
    if row['情景'] in PERSIST and carrier in ('toast','仅toast','仅轻提示','轻提示','无','静默'):
        yield '需要持久反馈或可返回的处理入口'

def check(args):
    allowed_sizes=set(map(str,args.sizes))
    required={key(row):row['情景'] for row in expected(args)}
    seen=set()
    active=set()
    counts=Counter()
    problems=[]
    with args.file.open(encoding='utf-8-sig',newline='') as f:
        reader=csv.DictReader(f)
        if reader.fieldnames!=FIELDS:
            raise ValueError('列名或顺序不符，请对照新生成的表头')
        for raw in reader:
            if None in raw or None in raw.values():
                raise ValueError(f'第 {reader.line_num} 行字段数不符')
            row={k:v.strip() for k,v in raw.items()}
            k=key(row)
            if not all(k) or not row['情景'] or row['动作']!=args.action:
                problems.append((k,'缺标识或动作不匹配'))
            if row['宽度'] not in allowed_sizes or row['主题'] not in args.themes:
                problems.append((k,'宽度或主题超出本次范围'))
            if k not in required and k[1].partition('-')[0] in GROUPS and k[1].partition('-')[2].isdigit():
                problems.append((k,'内置场景与范围不符，请检查分组或使用自定义 ID'))
            if k in seen:
                problems.append((k,'重复'))
            seen.add(k)
            if k in required and row['进度'] in ('已设计','已验证'):
                active.add(k[2:])
            if k in required and row['情景']!=required[k]:
                problems.append((k,'情景与标识不符'))
            counts[row['进度']]+=1
            problems.extend((k,s) for s in issues(row,args.verified))
    problems.extend((k,'缺行 '+required[k]) for k in sorted(required.keys()-seen))
    for size,theme in sorted({k[2:] for k in required}-active):
        problems.append(((args.action,'*',size,theme),'该尺寸主题没有已设计或已验证的基线场景'))
    print('基线',len(required),'记录',sum(counts.values()),dict(counts),'问题',len(problems))
    for k,msg in problems:
        print('/'.join(k),msg)
    return int(bool(problems))

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode',choices=['new','check'])
    parser.add_argument('file',type=Path)
    parser.add_argument('--action',required=True)
    parser.add_argument('--groups',nargs='+',choices=list(GROUPS),default=['core'])
    parser.add_argument('--sizes',nargs='+',type=int,required=True)
    parser.add_argument('--themes',nargs='+',choices=['light','dark'],default=['light','dark'])
    parser.add_argument('--verified',action='store_true')
    args=parser.parse_args()
    if args.action!=args.action.strip() or not args.action or args.action[0] in '=+-@' or min(args.sizes)<1:
        parser.error('动作标识或宽度无效')
    if args.mode=='check':
        return check(args)
    rows=list(expected(args))
    with args.file.open('x',encoding='utf-8-sig',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(rows)
    print('已生成',len(rows),'项候选检查，按适用范围合并复用画板。')
    return 0

if __name__=='__main__':
    try:
        sys.exit(main())
    except (OSError,ValueError,csv.Error) as error:
        print(error,file=sys.stderr)
        sys.exit(2)
