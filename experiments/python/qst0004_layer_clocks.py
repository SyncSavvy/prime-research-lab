"""Check the successor using clocks, the ordered chain and an independent sieve.

Run with Python 3.10+ from the repository root. No third-party dependencies.
The optional argument is an inclusive upper bound for the arrival column.
"""
import json
from math import isqrt
import sys


def audit(limit=100_000):
    if not 2 <= limit:
        raise ValueError("limit must be at least 2")
    composite = bytearray(limit + 1)
    for p in range(2, isqrt(limit) + 1):
        if not composite[p]:
            for k in range(p * p, limit + 1, p):
                composite[k] = 1

    # At column 1 only the base exists. Each new arrow starts east.
    waits = [1]
    angles = [0]
    births = rigid = pairs = total_cost = prime_squares = 0
    last_tick = 0
    windows = {}
    counts = {key: dict(hits=0, false_alarms=0, misses=0) for key in
              ("last_local_180_before", "last_local_270_before",
               "last_moving_270_before", "old_last_moving_270_after")}
    samples = {}
    for n in range(1, limit):
        target = n + 1
        a = len(waits)
        residue = n - a * a
        assert 0 <= residue == last_tick <= 2 * a
        held = (n // a - a) % 4
        assert (residue == 2 * a) == (held == 2)
        birth = last_tick == 2 * a
        assert birth == (isqrt(target) > a), n
        assert (a + 1)**2 - n == 2 * a + 1 - residue
        # Check the entire last plateau of the backward extension.
        future = a + 1
        if n >= future * (future - 1):
            assert (n // future - future) % 4 == 3
        births += int(birth)
        # Every allowed positive offset, without crossing the next square.
        span = min(limit - n, 2 * a - last_tick)
        mask = bytearray(span)
        # Independent view, counting backwards from the next square.
        square = (a + 1)**2
        B = 2 * a + 1 - last_tick
        reverse = bytearray(span)
        for j, w in enumerate(waits[1:], 2):
            first = 1 + (B - 1 - square % j) % j
            assert first == w
            if first <= span:
                reverse[first - 1::j] = bytes([1]) * ((span - first) // j + 1)
            if w <= span:
                mask[w - 1::j] = bytes([1]) * ((span - w) // j + 1)
        assert reverse == mask == composite[n + 1:n + 1 + span], n
        pairs += span
        if n in (1, 3, 8, 10, 14, 15, 25):
            windows[n] = dict(waits_from_layer_2=waits[1:], next_square=(a + 1)**2,
                              rigid_arrivals=[n + h for h, c in enumerate(mask, 1) if not c])
        forecast = not birth and 1 not in waits[1:]
        old_last = angles[-1]
        rotation = 0
        cost = int(birth)
        joints = []
        for i, remaining in enumerate(waits):
            j = i + 1
            tick = (n - j * j) % (4 * j)
            assert remaining == j - n % j == j - tick % j, (n, j)
            assert tick // j == (n // j - j) % 4, (n, j)
            if remaining == 1:
                waits[i] = j
                rotation += 1
                if j > 1:
                    joints.append(j)
            else:
                waits[i] -= 1
            before = angles[i]
            angles[i] = (before + rotation) % 4
            cost += (0, 2, 4, 2)[(angles[i] - before - 1) % 4]
        total_cost += cost
        observed = cost == 0
        assert forecast == observed == (not composite[target]), target
        is_prime_square = birth and not composite[a + 1]
        assert (cost == 1) == is_prime_square
        assert (cost == int(birth)) == (observed or is_prime_square)
        prime_squares += int(is_prime_square)
        rigid += int(observed)
        assert angles[-1] == sum(target // j - a * a // j
                                 for j in range(1, a + 1)) % 4, (n, a)
        for key, signal in (
            ("last_local_180_before", held == 2),
            ("last_local_270_before", held == 3),
            ("last_moving_270_before", old_last == 3),
            ("old_last_moving_270_after", angles[-1] == 3),
        ):
            if signal:
                counts[key]["hits" if birth else "false_alarms"] += 1
            elif birth:
                counts[key]["misses"] += 1
        if target in (2, 4, 6, 7, 9, 11, 13, 14, 15, 16, 17, 25, 36, 713):
            samples[target] = dict(last_index=a, exact_before_ticks=residue,
                                   local_before_deg=90 * held, moving_before_deg=90 * old_last,
                                   old_moving_after_deg=90 * angles[-1], joints=joints,
                                   birth=birth, rigid=observed, D=cost)
        last_tick = 0 if birth else last_tick + 1
        if birth:
            waits.append(a + 1)
            angles.append(0)
    assert births == isqrt(limit) - 1
    return dict(arrivals=[2, limit], births=births, rigid=rigid,
                prime_squares=prime_squares, sum_D=total_cost, forecasts=pairs, tests_for_birth=counts,
                windows_by_departure=windows, samples_by_arrival=samples)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Assertions must be enabled")
    print(json.dumps(audit(int(sys.argv[1]) if len(sys.argv) > 1 else 100_000), indent=2))
