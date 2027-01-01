"""供标注、Figma 回读及交付检查共用的显式视口范围。"""
import re


def parse_screens(values):
    screens = {}
    names = set()
    for value in values:
        match = re.fullmatch(r'([\w-]+)=([1-9]\d*)x([1-9]\d*)', value)
        if not match or match[1].casefold() in names:
            raise ValueError('视口名称必须唯一，格式如 phone=390x844')
        names.add(match[1].casefold())
        screens[match[1]] = [int(match[2]), int(match[3])]
    if not screens:
        raise ValueError('至少指定一个视口')
    return screens
