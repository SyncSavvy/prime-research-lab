"""Verificação exata de THM-0029. Uma unidade na roda j vale pi/(2j)."""
from math import isqrt


def step(state):
    birth = not state or state[-1] == 2 * len(state)
    rotated = [(q + 1) % (4 * j) for j, q in enumerate(state, 1)]
    return rotated + ([0] if birth else [])


def check(limit=10_000):
    state = []
    for n in range(limit + 1):
        a = len(state)
        assert a == isqrt(n), n
        assert not a or a * a + state[-1] == n, n
        for j, q in enumerate(state, 1):
            assert q == (n - j * j) % (4 * j), (n, j)
            assert (q % j == 0) == (n % j == 0), (n, j)
        state = step(state)
    print(f"OK 0..{limit}, {isqrt(limit)} nascimentos")


if __name__ == "__main__":
    check()
