"""Exhaustive cyclic window counts. Python 3.9+, no floating point."""
import json
from math import lcm, prod


def column(a_max, n):
    # 0 is blank, codes 1 through 4 represent right, up, left, down.
    return bytes(0 if n % a else 1 + (n // a) % 4 for a in range(1, a_max + 1))


def predicted(a_max, length, oriented):
    factors = []
    for p in range(2, a_max + 1):
        if any(p % d == 0 for d in range(2, p)):
            continue
        dyadic = oriented and p == 2
        count = 4 if dyadic else 1
        q = p
        while q <= a_max:
            count += 2 * min(length, q) if dyadic else min(length, q - q // p)
            q *= p
        factors.append(count)
    return prod(factors)


def check(a_max, oriented):
    m = lcm(*range(1, a_max + 1)) * (4 if oriented else 1)
    word = b''.join(column(a_max, t) for t in range(m))
    if not oriented:
        word = bytes(int(x != 0) for x in word)
    word += word[:a_max * (a_max + 1)]
    counts = []
    first_next = first_clear = None
    for length in range(1, a_max + 1):
        seen = {}
        unique_next = unique_clear = True
        for i in range(0, m * a_max, a_max):
            j = i + length * a_max
            upcoming = word[j:j + a_max]
            other = seen.setdefault(word[i:j], upcoming)
            if other != upcoming:
                unique_next = False
                if any(other[1:]) != any(upcoming[1:]):
                    unique_clear = False
        assert len(seen) == predicted(a_max, length, oriented)
        assert unique_next == (len(seen) == m)
        counts.append(len(seen))
        if unique_next and first_next is None:
            first_next = length
        if unique_clear and first_clear is None:
            first_clear = length
    largest = max(p for p in range(2, a_max + 1) if all(p % d for d in range(2, p)))
    assert first_clear == largest - 1
    return dict(period=m, counts=counts, next_column=first_next, next_clear=first_clear)


def history(t, length):
    return [column(8, n) for n in range(t - length, t)]


if __name__ == '__main__':
    assert history(13, 5) == history(973, 5)
    assert history(13, 6) != history(973, 6)
    assert not any(column(8, 13)[1:]) and column(8, 973)[6]
    assert history(8, 7) == history(1688, 7)
    assert (column(8, 8)[7], column(8, 1688)[7]) == (2, 4)
    data = {a: {"B": check(a, False), "C": check(a, True)} for a in range(2, 13)}
    print(json.dumps(data, indent=2))
