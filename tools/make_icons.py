"""Gera os ícones pixel-art do site (originais) a partir de grades ASCII.

Uso: python tools/make_icons.py  -> escreve assets/icons/*.svg
Cada caractere da grade é um pixel; '.' = transparente.
"""
from pathlib import Path

PAL = {
    'k': '#0b0f0e',  # contorno
    'w': '#f2efe6',  # branco
    'g': '#c0c0c0',  # cinza claro
    'd': '#7b7b7b',  # cinza escuro
    'G': '#5fbf86',  # verde fósforo
    'y': '#e8c35a',  # amarelo
    'o': '#b8862f',  # ouro escuro
    'b': '#4a78c2',  # azul
    'r': '#c9554a',  # vermelho
    'c': '#2f9e9e',  # ciano
}

ICONS = {
    'term': [
        "kkkkkkkkkkkkkkkk",
        "kggggggggggggggk",
        "kkkkkkkkkkkkkkkk",
        "kk............kk",
        "kk.GG.........kk",
        "kk..GG........kk",
        "kk...GG.......kk",
        "kk..GG........kk",
        "kk.GG..GGGGG..kk",
        "kk............kk",
        "kk............kk",
        "kkkkkkkkkkkkkkkk",
    ],
    'folder': [
        "..kkkkk.........",
        ".kyyyyyk........",
        "kyyyyyyykkkkkkk.",
        "kyyyyyyyyyyyyyyk",
        "koooooooooooooyk",
        "kyyyyyyyyyyyyyyk",
        "kyyyyyyyyyyyyyyk",
        "kyyyyyyyyyyyyyyk",
        "kyyyyyyyyyyyyyyk",
        "kyyyyyyyyyyyyyok",
        "kkkkkkkkkkkkkkkk",
    ],
    'note': [
        ".kkkkkkkkkkk....",
        ".kwwwwwwwwwkk...",
        ".kwwwwwwwwwkwk..",
        ".kwdddddddwkkkk.",
        ".kwwwwwwwwwwwwk.",
        ".kwdddddddddwwk.",
        ".kwwwwwwwwwwwwk.",
        ".kwdddddddddwwk.",
        ".kwwwwwwwwwwwwk.",
        ".kwddddddwwwwwk.",
        ".kwwwwwwwwwwwwk.",
        ".kkkkkkkkkkkkkk.",
    ],
    'globe': [
        "....kkkkkk......",
        "..kkcGGccckk....",
        ".kcGGGGccccck...",
        ".kcGGGcccccck...",
        "kccGGcccGGccck..",
        "kcccccccGGGcck..",
        "kcccccccGGGcck..",
        "kccGGcccccccck..",
        ".kcGGGcccccck...",
        ".kccGGccccck....",
        "..kkccccckk.....",
        "....kkkkkk......",
    ],
    'chip': [
        "..k.k.k.k.k.k...",
        ".kkkkkkkkkkkkk..",
        "kkdddddddddddkk.",
        ".kdGGGGGGGGGdk..",
        "kkdGkkkkkkkGdkk.",
        ".kdGkGGGGGkGdk..",
        "kkdGkGGGGGkGdkk.",
        ".kdGkkkkkkkGdk..",
        "kkdGGGGGGGGGdkk.",
        ".kdddddddddddk..",
        ".kkkkkkkkkkkkk..",
        "..k.k.k.k.k.k...",
    ],
    'trophy': [
        "..kkkkkkkkkk....",
        "kkkyyyyyyyykkk..",
        "kykyyyyyyyykyk..",
        "kykyyyyyyyykyk..",
        ".kkyyyyyyyykk...",
        "...kyyyyyyk.....",
        "....kyyyyk......",
        ".....kook.......",
        ".....kook.......",
        "...kkkkkkkk.....",
        "...koooooook....",
        "...kkkkkkkkk....",
    ],
    'skull': [
        "...kkkkkkkk.....",
        "..kwwwwwwwwk....",
        ".kwwwwwwwwwwk...",
        ".kwkkkwwkkkwk...",
        ".kwkkkwwkkkwk...",
        ".kwwwwkkwwwwk...",
        "..kwwwwwwwwk....",
        "...kwkwkwkk.....",
        "...kwkwkwk......",
        "....kkkkk.......",
    ],
    'net': [
        "......kkkk......",
        "......kGGk......",
        "......kkkk......",
        ".......kk.......",
        "..kkkkkkkkkkkk..",
        "..k....kk....k..",
        "kkkk..kkkk..kkkk",
        "kGGk..kGGk..kGGk",
        "kkkk..kkkk..kkkk",
    ],
    'mail': [
        "kkkkkkkkkkkkkkkk",
        "kwkwwwwwwwwwwkwk",
        "kwwkwwwwwwwwkwwk",
        "kwwwkwwwwwwkwwwk",
        "kwwwwkkwwkkwwwwk",
        "kwwwwwwkkwwwwwwk",
        "kwwwwwwwwwwwwwwk",
        "kwwwwwwwwwwwwwwk",
        "kkkkkkkkkkkkkkkk",
    ],
    'cert': [
        "kkkkkkkkkkkkkkk.",
        "kwwwwwwwwwwwwwk.",
        "kwdddddddddddwk.",
        "kwwwwwwwwwwwwwk.",
        "kwdddddddwwwwwk.",
        "kwwwwwwwwwkkkwk.",
        "kwddddwwwkrrrkk.",
        "kwwwwwwwwkrrrkk.",
        "kkkkkkkkkkkrkkk.",
        "..........krk...",
        "..........k.k...",
    ],
    'box': [
        "......kkkk......",
        "....kkGGGGkk....",
        "..kkGGGGGGGGkk..",
        "kkGGGGGGGGGGGGkk",
        "kdkkGGGGGGGGkkGk",
        "kdddkkGGGGkkGGGk",
        "kdddddkkkkGGGGGk",
        "kdddddddkGGGGGGk",
        "kdddddddkGGGGGGk",
        ".kkdddddkGGGGkk.",
        "...kkdddkGGkk...",
        ".....kkkkkk.....",
    ],
}


def to_svg(grid):
    h = len(grid)
    w = max(len(r) for r in grid)
    rects = []
    for y, row in enumerate(grid):
        for x, ch in enumerate(row):
            if ch in PAL:
                rects.append(f'<rect x="{x}" y="{y}" width="1" height="1" fill="{PAL[ch]}"/>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
            f'shape-rendering="crispEdges">{"".join(rects)}</svg>')


if __name__ == '__main__':
    out = Path(__file__).resolve().parent.parent / 'assets' / 'icons'
    out.mkdir(parents=True, exist_ok=True)
    for name, grid in ICONS.items():
        (out / f'{name}.svg').write_text(to_svg(grid), encoding='utf-8')
    print(f'{len(ICONS)} ícones em {out}')
