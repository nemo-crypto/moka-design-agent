"""生成独立的国际化试排清单，不修改交互状态表。"""
import argparse
import csv
from pathlib import Path
import re
import sys
from collections import Counter

# 最窄视口聚焦高风险组合，指定视口各做一次布局检查。
SAMPLES = [
    ('fit','默认布局与固定操作区','default','auto','100%'),
    ('long','主次操作及加载标签重排','de-DE','ltr','100%'),
    ('large','多行错误、键盘与固定底栏','stress','auto','200%'),
    ('mixed','邮箱、负号与括号隔离','ar','rtl','100%'),
    ('marks','字体回退、附标与行高','th','ltr','100%'),
    ('word','长串摘要和原值核对','stress','auto','100%'),
    ('punct','标点、换行与禁则','ja','ltr','100%'),
    ('format','数字、货币、日期及时区跨日','fr-FR','ltr','100%'),
    ('plural','零值、单复数与占位符重排','stress','auto','100%'),
    ('switch','切换中保留表单、焦点与反馈','stress','auto','100%'),
    ('race','连续切换、旧响应与请求去重','stress','auto','100%'),
    ('fallback','语言包失败、缺键与回退','stress','auto','100%'),
]
FIXED=['检查ID','情景','语种或样本','方向','宽度','字号比例','主题']
DETAIL=['场景ID','试排原文','布局决策','验收结果','证据']
FIELDS=FIXED+DETAIL+['进度','排除理由']

def baseline(args):
    sizes=sorted(set(args.sizes))
    samples=SAMPLES.copy()
    for locale in dict.fromkeys(args.locales):
        tag,direction=locale.split(':')
        samples.extend([('main','正式语种主操作',tag,direction,'100%'),
                        ('error','正式语种最长异常',tag,direction,'100%')])
    for code,title,lang,direction,scale in samples:
        for width in sizes if code=='fit' else sizes[:1]:
            for theme in dict.fromkeys(args.themes):
                yield (code,title,lang,direction,str(width),scale,theme)

def empty(s):
    return s.strip().lower() in {'','-','todo','待补','待定','待确认'}

def check(args):
    required=set(baseline(args))
    seen=set()
    errors=[]
    counts=Counter()
    with args.file.open(encoding='utf-8-sig',newline='') as f:
        reader=csv.DictReader(f)
        if reader.fieldnames!=FIELDS:
            raise ValueError('表头与模板不符')
        for row in reader:
            if None in row or None in row.values():
                raise ValueError(f'第 {reader.line_num} 行字段数不符')
            key=tuple(row[k] for k in FIXED)
            label='/'.join(key)
            if key not in required:
                errors.append(label+' 范围或标识不符')
            if key in seen:
                errors.append(label+' 重复记录')
            seen.add(key)
            status=row['进度'].strip()
            counts[status]+=1
            if status=='不适用':
                if key[0] in ('fit','main','error') or empty(row['排除理由']):
                    errors.append(label+' 基线不能排除或缺少排除依据')
                continue
            if status not in ('已设计','已验证') or (args.verified and status!='已验证'):
                errors.append(label+' 未达到交付阶段')
                continue
            for k in DETAIL:
                if empty(row[k]):
                    errors.append(label+' 缺'+k)
    errors.extend('/'.join(k)+' 缺行' for k in sorted(required-seen))
    print('预计',len(required),'记录',dict(counts),'问题',len(errors))
    for message in errors:
        print(message)
    return int(bool(errors))

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode',choices=['new','check'])
    parser.add_argument('file',type=Path)
    parser.add_argument('--sizes',nargs='+',type=int,required=True)
    parser.add_argument('--themes',nargs='+',choices=['light','dark'],default=['light','dark'])
    parser.add_argument('--locales',nargs='+',default=[])
    parser.add_argument('--verified',action='store_true')
    args=parser.parse_args()
    if min(args.sizes)<1:
        parser.error('宽度须为正数')
    for item in args.locales:
        if not re.fullmatch(r'[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*:(ltr|rtl)',item):
            parser.error('语种格式示例 zh-Hant:ltr ar:rtl')
    if args.mode=='check':
        return check(args)
    rows=list(baseline(args))
    with args.file.open('x',encoding='utf-8-sig',newline='') as f:
        writer=csv.writer(f)
        writer.writerow(FIELDS)
        for row in rows:
            writer.writerow([*row,*['']*len(DETAIL),'待设计',''])
    print('生成',len(rows),'条记录。压力样本不代表产品支持该语种。')
    return 0

if __name__=='__main__':
    try:
        sys.exit(main())
    except (OSError,ValueError,csv.Error) as exc:
        print(exc,file=sys.stderr)
        sys.exit(2)
