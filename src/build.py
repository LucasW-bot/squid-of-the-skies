#!/usr/bin/env python3
"""Builds the 2D game: packs src/dev.html and src/mods/*.js into the single index.html at the top of the repo.
Run from anywhere:  python3 src/build.py"""
from pathlib import Path
SRC = Path(__file__).resolve().parent
OUT = SRC.parent / 'index.html'
MODS = ['creatures', 'surface', 'sky', 'space', 'world', 'life40', 'feat50', 'sky60', 'space70', 'quests', 'extra', 'seaside', 'home', 'codex']
page = (SRC / 'dev.html').read_text(encoding='utf-8')
tags = ''.join(f'<script src="mods/{n}.js"></script>' for n in MODS)
assert tags in page, 'the script tags in dev.html do not match the MODS list'
code = ''.join('<script>\n' + (SRC / 'mods' / f'{n}.js').read_text(encoding='utf-8') + '\n</script>' for n in MODS)
head = (SRC / 'head.html').read_text(encoding='utf-8')
OUT.write_text(head + page.replace(tags, code) + '\n</body></html>', encoding='utf-8')
print('Built', OUT)
