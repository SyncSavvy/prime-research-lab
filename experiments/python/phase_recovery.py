"""INV-0007. Decode shifts from primitive harmonics using integer intervals."""
from harmonic_bounds import H, S, signal
from math import prod

# Pairwise coprime prime powers (q,p). No factorization of the shift.
CHANNELS = [(16, 2), (9, 3), (5, 5), (7, 7), (11, 11), (13, 13)]
MOD = prod(q for q, p in CHANNELS)


def locate(bins, p):
    """Only the observed bins are supplied to the peak detector."""
    q = len(bins)
    # p times the exact bin minus its class modulo q/p.
    step = q//p
    groups = [sum(bins[r::step]) for r in range(step)]
    scores = [p*x-groups[r%step] for r, x in enumerate(bins)]
    peak = max(scores)
    index = scores.index(peak)
    scores.pop(index)
    gap = peak-max(scores)
    return index, gap


def blind(window):
    """Direct decoder without access to original sample indices or shift."""
    if len(window) != 2*H-1:
        raise ValueError('window length')
    answer = 0
    for q, p in CHANNELS:
        bins = [0]*q
        for i, x in enumerate(window):
            bins[(H+i)%q] += (H-abs(i-H+1))*x
        index, gap = locate(bins, p)
        if gap <= 0:
            raise ArithmeticError('ambiguous peak')
        answer -= index*(MOD//q)*pow(MOD//q, -1, q)
    return answer%MOD


def recover(data, q, p):
    # T(h) = triangular sums grouped by absolute sample index m modulo q.
    # T(h+1)-T(h) = second box - first box, each of length H.
    total, left, right = [0]*q, [0]*q, [0]*q
    for i in range(2*H):
        m = H+i
        x = data[i]
        total[m%q] += (H-abs(i-H+1))*x
        (left if i < H else right)[m%q] += x
    residues = []
    min_gap = None
    for h in range(1, H+1):
        for r in range(q):
            total[r] += right[r]-left[r]
        i = h-1
        if h < H:
            left[(H+i)%q] -= data[i]
            left[(2*H+i)%q] += data[H+i]
            right[(2*H+i)%q] -= data[H+i]
            right[(3*H+i)%q] += data[2*H+i]
        # Rotate bins into observation coordinates n=m-h.
        bins = total[h%q:] + total[:h%q]
        index, gap = locate(bins, p)
        if gap <= 0:
            raise ArithmeticError((h, q))
        min_gap = gap if min_gap is None else min(min_gap, gap)
        residues.append((-index)%q)
    return residues, min_gap


def run():
    data = []
    width = 0
    for n, lo, hi in signal(4*H-1):
        data.append(lo)
        width = max(width, hi-lo)
    for h in (1, 8, 72, 360, 840, 1024, 30011, H-1, H):
        if blind(data[h:h+2*H-1]) != h:
            raise ArithmeticError(('blind', h))
    decoded = [0]*H
    print('q,p,shifts,correct_residues,min_gap_scaled_floor,error_scaled_ceil')
    for q, p in CHANNELS:
        residues, gap = recover(data, q, p)
        # Scale scores by q^5 / (p-1), in units of 10^-6.
        factor = 10**6*q**5
        lower = gap*factor//((p-1)*H*H*S)
        error = factor*((16*(5+(4*H).bit_length())+q*q)*S+4*width*H*H)
        den = 4*S*H*H
        upper = (error+den-1)//den
        count = sum(r == h%q for h, r in enumerate(residues, 1))
        if count != H or lower <= 2*upper or 2*upper >= 937500:
            raise ArithmeticError((q, count, lower, upper))
        print(q, p, H, count, lower, upper, sep=',')
        term = (MOD//q)*pow(MOD//q, -1, q)
        for i, r in enumerate(residues):
            decoded[i] += term*r
    if MOD <= H or any(x%MOD != h for h, x in enumerate(decoded, 1)):
        raise ArithmeticError('CRT')


if __name__ == '__main__':
    run()
