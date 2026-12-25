"""python3 mesurer.py mouvement.json : mesure un mouvement, sort en 2 s'il a un défaut."""
import json, sys
import numpy as np

m = json.load(open(sys.argv[1]))
boucle, avance = m["boucle"], np.array(m.get("avance", [0, 0, 0]), float)
P = {k: np.array(v, float) for k, v in m["points"].items()}
noms, n = list(P), len(next(iter(P.values())))
A = np.stack([P[k] for k in noms])                       # points x images x 3
H = m["hauteur"]                                         # hauteur du sujet, dans la même unité
impacts = set(m.get("impacts", []))
vives = set(m.get("vives", []))                          # départs brusques voulus
defauts = []


def dire(nom, image, texte): defauts.append(f"DEFAUT image {image:>3}  {nom} : {texte}")


def suite(X): return np.concatenate([X, X[:, :1]], 1) if boucle else X


V = np.diff(suite(A), axis=1)                            # trajet entre l'image i et i+1
pas = np.linalg.norm(V, axis=2) / H * 100                # en % de la hauteur

# 1. Pieds : ni glissade à l'appui, ni enfoncement
for p in m.get("pieds", []):
    X, z = P[p], P[p][:, 2]
    W = V[noms.index(p)] + avance / m["ips"]
    for i in range(len(W)):
        j = (i + 1) % n
        if max(z[i], z[j]) < m.get("sol", 0) + .01 * H:
            g = np.linalg.norm(W[i, :2]) / H * 100
            if g > 1: dire(p, i, f"glisse de {g:.1f} % de la hauteur pendant l'appui")
    for i in np.where(z < m.get("sol", 0) - .01 * H)[0]: dire(p, i, f"sous le sol de {-z[i] / H * 100:.1f} %")

# 2. À-coups : image éloignée du chemin de ses quatre voisines
for k, nom in enumerate(noms):
    for i in range(n):
        if not boucle and not 2 <= i < n - 2: continue
        if i in vives or any(abs(i - c) <= 2 for c in impacts): continue
        a, b, c, d, e = (A[k, (i + q) % n] for q in (-2, -1, 0, 1, 2))
        ecart = np.linalg.norm(c - (-a + 4 * b + 4 * d - e) / 6) / H * 100
        voisin = np.median([pas[k, (i + q) % len(V[k])] for q in (-2, -1, 0, 1)])
        if ecart > 1 and ecart > .5 * voisin: dire(nom, i, f"à-coup, hors du chemin de {ecart:.1f} % de la hauteur")

# 3. Os : longueur constante
for a, b in m.get("os", []):
    L = np.linalg.norm(P[a] - P[b], axis=1); r = (L.max() - L.min()) / np.median(L) * 100
    if r > 2: dire(f"{a}-{b}", int(np.argmax(np.abs(L - np.median(L)))), f"longueur qui varie de {r:.0f} %")

# 4. Images mortes, puis couture de la boucle
for i in np.where(pas.max(0) < .05)[0]:
    if i not in m.get("tenues", []): dire("tout le corps", int(i), "aucun mouvement jusqu'à l'image suivante")
if boucle:
    k = int(np.argmax(pas[:, -1] - np.maximum(pas[:, -2], pas[:, 0])))
    if pas[k, -1] > 1.5 * max(pas[k, -2], pas[k, 0]) + .5: dire(noms[k], n - 1, f"saut à la couture ({pas[k, -1]:.1f} %)")

# 5. Repères pour le critique, sans verdict
print(f"{n} images à {m['ips']} par seconde, {n / m['ips']:.2f} s, boucle : {boucle}")
print("Image du plus grand déplacement et trajet total, par point :")
for k, nom in enumerate(noms): print(f"  {nom:<14} image {int(np.argmax(pas[k])):>3}  max {pas[k].max():5.1f} %  total {pas[k].sum():6.1f} %")
for c in impacts:
    p = m.get("arme"); v = pas[noms.index(p)]
    print(f"Impact image {c} : {p} a son maximum image {int(np.argmax(v))}")
    if not c - 2 <= int(np.argmax(v)) <= c: dire(p, c, "la vitesse maximale n'est pas juste avant l'impact")
print("\n".join(defauts) or "Aucun défaut mesuré.")
sys.exit(2 if defauts else 0)
