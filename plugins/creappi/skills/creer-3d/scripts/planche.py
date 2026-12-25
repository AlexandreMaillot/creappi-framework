"""python3 planche.py sortie.png taille_reelle image1.png image2.png ... : planche numérotée, taille réelle, silhouettes superposées."""
import sys
from PIL import Image, ImageChops, ImageDraw

sortie, petit, *noms = sys.argv[1:]
petit, COL, C, FOND = int(petit), 6, 300, (96, 78, 60)
L = [Image.open(f).convert("RGBA") for f in noms]
w, h = L[0].size
if len({i.size for i in L}) > 1: sys.exit("Les images n'ont pas toutes la même taille.")
ch = round(C * h / w)
rang = (len(L) + COL - 1) // COL
bande = round(petit * h / w) + 20
o = Image.new("RGB", (C * COL, ch * rang + bande * ((petit * len(L)) // (C * COL) + 1) + ch * 2), FOND)
d = ImageDraw.Draw(o)
for i, im in enumerate(L):
    v = im.resize((C, ch), Image.LANCZOS); x, y = i % COL * C, i // COL * ch
    o.paste(v, (x, y), v); d.text((x + 6, y + 4), str(i), fill="white", font_size=22)
y = ch * rang + 10
par = C * COL // petit
for i, im in enumerate(L):
    v = im.resize((petit, bande - 20), Image.LANCZOS); o.paste(v, (i % par * petit, y + i // par * bande), v)
y = o.height - ch * 2
pelure = Image.new("L", (w, h))
for im in L: pelure = ImageChops.add(pelure, im.getchannel("A").point(lambda a: a * 200 // 255 // max(1, len(L) // 3)))
pelure = pelure.resize((C * 2, ch * 2)); o.paste((255, 255, 255), (0, y), pelure)
plein = L[len(L) // 2].getchannel("A").resize((C * 2, ch * 2)); o.paste((0, 0, 0), (C * 3, y), plein)
o.save(sortie)
