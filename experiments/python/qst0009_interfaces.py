"""QST-0009 / SES-0067. Comparação exata de janelas e interfaces, sem dependências."""
from fractions import Fraction
from itertools import product
from math import isqrt, lcm


def windows(y, h):
    prefix = [0]
    for value in y:
        prefix.append(prefix[-1] + value)
    return [prefix[min(len(y), i)] - prefix[max(0, i-h)]
            for i in range(1, len(y)+h)]


def check(y, widths, h):
    """Inteiros de entrada. Escala comum para manter médias e energias exatas."""
    if not widths or not 1 <= h <= min(widths) or sum(widths) != len(y):
        raise ValueError("Partição incompatível")
    scale = lcm(*widths)
    means = [0]
    start = 0
    for w in widths:
        means.append(sum(y[start:start+w]) * (scale // w))
        start += w
    means.append(0)
    jumps = [b-a for a, b in zip(means, means[1:])]
    z, m = [], []
    edge = absolute = 0
    for r, w in enumerate(widths):
        block = [v*scale-means[r+1] for v in y[len(m):len(m)+w]]
        z.extend(block)
        m.extend([means[r+1]]*w)
        left = right = 0
        for j in range(1, h):
            left += block[j-1]
            right += block[-j]
            terms = -jumps[r]*left, jumps[r+1]*right
            edge += (h-j)*sum(terms)
            absolute += (h-j)*sum(map(abs, terms))
    tm, tz = windows(m, h), windows(z, h)
    direct = sum(a*b for a, b in zip(tm, tz))
    if direct != edge or abs(direct) > absolute:
        raise AssertionError((y, widths, h, direct, edge, absolute))
    norm = len(y)*scale**2
    return Fraction(2*edge, norm), Fraction(2*absolute, norm)


def contrast(x, y):
    # Enumeração por menor divisor no intervalo (x,2x]. y é o corte inteiro.
    if (y+1)**3 <= 2*x or not 1 <= y < x:
        raise ValueError("Regime cúbico inválido")
    labels = []
    for n in range(x+1, 2*x+1):
        d = next((k for k in range(2, isqrt(n)+1) if n % k == 0), n)
        labels.append(1 if d == n else -1 if d > y else 0)
    p, b = labels.count(1), labels.count(-1)
    if not p*b:
        raise ValueError("Classe vazia")
    # pb F = X (b P - p B).
    return [x*(b if v == 1 else -p if v == -1 else 0) for v in labels], p*b


def main():
    count = 0
    for n in range(1, 7):
        for cuts in product((False, True), repeat=n-1):
            ends = [0]+[i+1 for i, cut in enumerate(cuts) if cut]+[n]
            widths = [b-a for a, b in zip(ends, ends[1:])]
            for h in range(1, min(widths)+1):
                for y in product((-1, 0, 1), repeat=n):
                    check(y, widths, h)
                    count += 1
    print("Casos exatos:", count)
    for y, target in [([2, 0, 0, -2], 1), ([0, 2, -2, 0], -1)]:
        if check(y, [2, 2], 2)[0] != target:
            raise AssertionError(y)
    f, scale = contrast(10000, 39)
    # Valores de referência via crivo, enumeração dos produtos e J(F)-J(M)-J(Z).
    expected = {
        5: Fraction(31143760443843, 564490081000),
        10: Fraction(69976691666179, 282245040500),
        20: Fraction(50200622008149, 141122520250),
        25: Fraction(-12987745774317, 22579603240),
    }
    for k, target in expected.items():
        cross, bound = check(f, [10000//k]*k, 359)
        if cross != target * scale**2:
            raise AssertionError((k, cross, target))
        print(f"K={k}: C={cross/scale**2}, limite={bound/scale**2}")


if __name__ == "__main__":
    main()
