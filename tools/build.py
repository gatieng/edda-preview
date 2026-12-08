#!/usr/bin/env python3
"""Construit la démo publique EDDA (GitHub Pages) à partir du projet local, sans jamais le modifier.

Usage : python3 tools/build.py /chemin/vers/edda-lifting-v2
Copie les variantes A et B validées et leurs ressources dans ce dépôt (la variante B en ligne est construite
à partir de variantes/variante-z depuis le 2026-12-08, à la demande du client ; la variante-b locale n'est pas publiée), adapte la barre de prévisualisation
(seulement A et B, lien vers la même page dans l'autre variante) et vérifie que chaque ressource locale
existe avec la casse exacte (GitHub Pages distingue majuscules et minuscules, contrairement à macOS).
"""
import os, re, shutil, sys
from urllib.parse import urlsplit, unquote

SRC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '../edda-lifting-v2')
OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COPY = [('assets', 'assets'), ('variantes/shared', 'variantes/shared'),
        ('variantes/variante-a', 'variantes/variante-a'), ('variantes/variante-z', 'variantes/variante-b')]
SKIP = {'ref', 'captures', '.DS_Store'}          # supports de travail, inutiles en ligne
assert os.path.isfile(f'{SRC}/variantes/variante-z/index.html'), f'Projet introuvable : {SRC}'

for _, dst in COPY:
    shutil.rmtree(f'{OUT}/{dst}', ignore_errors=True)
for src, dst in COPY:
    shutil.copytree(f'{SRC}/{src}', f'{OUT}/{dst}', ignore=lambda d, names: [n for n in names if n in SKIP])

# Barre de prévisualisation : A / B seulement, vers la même page de l'autre variante
for v in ('a', 'b'):
    d = f'{OUT}/variantes/variante-{v}'
    for f in sorted(os.listdir(d)):
        if not f.endswith('.html'): continue
        p = f'{d}/{f}'; s = open(p, encoding='utf-8').read()
        cur = ' aria-current="page"'
        pv = ('<div class="pv" role="note"><span>Preview</span><span class="pv-k">Variante</span>'
              f'<a href="../variante-a/{f}"{cur if v == "a" else ""}>A</a>'
              f'<a href="../variante-b/{f}"{cur if v == "b" else ""}>B</a></div>')
        s, n = re.subn(r'<div class="pv" role="note">.*?</div>', pv, s, count=1, flags=re.S)
        assert n == 1, p
        s = s.replace('<title>Variante Z · ', '<title>Variante B · ', 1)   # Z est publiée sous le nom B
        assert 'variante-z' not in s, p
        open(p, 'w', encoding='utf-8').write(s)

# Barre A/B : sur mobile, la règle locale l'étire sur toute la largeur (prévue pour 6 liens) ; ici 2 liens seulement
with open(f'{OUT}/variantes/shared/variantes.css', 'a', encoding='utf-8') as css:
    css.write('\n/* Démo GitHub Pages : barre A/B compacte sur mobile */\n'
              '@media (max-width:640px){.pv{right:auto;justify-content:flex-start}}\n')

# Vérification : chaque ressource locale référencée existe (casse exacte)
def exists_exact(path):
    path = os.path.normpath(path)
    if not path.startswith(OUT): return False
    cur = OUT
    for part in os.path.relpath(path, OUT).split(os.sep):
        if part not in os.listdir(cur): return False
        cur = os.path.join(cur, part)
    return True

missing = []
for root, _, files in os.walk(OUT):
    if '/.git' in root or '/tools' in root: continue
    for f in files:
        if not f.endswith(('.html', '.css')): continue
        p = os.path.join(root, f); s = open(p, encoding='utf-8').read()
        refs = re.findall(r'(?:src|href)="([^"]+)"', s) + re.findall(r'url\(["\']?([^"\')]+)', s)
        for r in refs:
            if re.match(r'^(https?:|mailto:|tel:|data:|#|javascript:)', r): continue
            u = unquote(urlsplit(r).path)
            if not u: continue
            if not exists_exact(os.path.join(root, u)): missing.append(f'{os.path.relpath(p, OUT)} → {r}')
print('pages :', sum(f.endswith('.html') for _, _, fs in os.walk(f'{OUT}/variantes') for f in fs))
print('ressources manquantes :', len(set(missing)))
for m in sorted(set(missing)): print('  ', m)
sys.exit(1 if missing else 0)
