"""Check sRGB contrast with optional foreground alpha. Exit 1 when below threshold."""
import argparse
import re

def composite(fg,bg):
    if not re.fullmatch(r'#?[a-fA-F0-9]{8}',fg):
        return fg
    rgba=bytes.fromhex(fg.lstrip('#'))
    luminance(bg)
    alpha=rgba[3]/255
    return bytes(round(a*alpha+b*(1-alpha)) for a,b in zip(rgba,bytes.fromhex(bg.lstrip('#')))).hex()


def luminance(value):
    if not re.fullmatch(r'#?[a-fA-F0-9]{6}',value):
        raise ValueError('请输入六位十六进制颜色')
    channels = [c/255 for c in bytes.fromhex(value.lstrip('#'))]
    linear = [c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4 for c in channels]
    return sum(c*w for c,w in zip(linear,(0.2126,0.7152,0.0722)))

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('foreground')
    parser.add_argument('background')
    parser.add_argument('--minimum',default=4.5,type=float)
    args=parser.parse_args()
    if not 1<=args.minimum<=21:
        parser.error('阈值应为 1 至 21')
    try:
        low,high=sorted(map(luminance,(composite(args.foreground,args.background),args.background)))
    except ValueError as error:
        parser.error(str(error))
    ratio=(high+.05)/(low+.05)
    passed=ratio>=args.minimum
    print(f'{ratio:.4f}:1', 'PASS' if passed else 'FAIL')
    raise SystemExit(0 if passed else 1)
