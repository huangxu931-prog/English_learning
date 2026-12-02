"""Editable study classification, independent of frequency tiers.

Each current word has one study category. Multi-sense words use a primary
study sense; this is a learning aid rather than an exhaustive semantic ontology.
"""
import json
import re
from pathlib import Path

ORDER = ['教育与学术', '自然与环境', '科技与信息', '医疗与健康', '经济与金融', '商业与职场', '社会与政治', '法律与治安', '城市与交通', '文化与传媒', '家庭与人际', '情绪与心理', '饮食与农业', '运动与休闲', '时间与顺序', '数量与逻辑', '居家与日常', '人名地名与缩写', '抽象概念', '颜色与外观', '语法与功能词', '通用动作', '性质与评价', '通用名词']
CATEGORY_MAP = json.loads((Path(__file__).parent/'data/category-map.json').read_text(encoding='utf-8'))

def classify(word, meaning):
    if word in CATEGORY_MAP:
        return CATEGORY_MAP[word]
    if len(word) == 1:
        return '人名地名与缩写'
    if re.match(r'(?:vt\.|vi\.|v\.)', meaning.lstrip()):
        return '通用动作'
    if re.match(r'(?:a\.|adj\.|adv\.)', meaning.lstrip()):
        return '性质与评价'
    if re.match(r'(?:pron\.|prep\.|conj\.|art\.|aux\.|interj\.)', meaning.lstrip()):
        return '语法与功能词'
    return '通用名词'
