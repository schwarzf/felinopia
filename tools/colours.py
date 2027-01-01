"""Grundfarben der Website, hell und dunkel. Sie stehen nur in src/assets/style.css."""
import re
from pathlib import Path

_css=(Path(__file__).resolve().parent.parent/'src/assets/style.css').read_text(encoding='utf-8')
LIGHT,DARK=(dict(re.findall(r'--(\w+): (#\w+);',re.search(block+r' \{([^}]+)\}',_css)[1])) for block in (r'\n:root',r'\n:root\[data-theme="dark"\]'))
