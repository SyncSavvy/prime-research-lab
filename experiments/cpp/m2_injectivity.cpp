// Prime Research Lab — EXP-0005 (Reference C++17 __uint128_t implementation)
// Origin: GitHub Issue #11 (comment 7664319129, ChatGPT via Mateus), 2026-12-12.
// Compile: g++ -O3 -std=c++17 experiments/cpp/m2_injectivity.cpp -o m2_injectivity
// NOTE: Independent open reproduction without C++ compiler dependency lives in
// experiments/python/m2_injectivity_exp.py. Zero collisions up to N=2,000,000 does NOT
// prove universal injectivity of M_2 (QST-0005 remains OPEN).

#include <algorithm>
#include <iostream>
#include <vector>

int main() {
  using U = unsigned __int128;
  const int N = 2000000;
  std::vector<U> m(N + 1, 0);

  for (long long a = 1; a * a <= N; ++a) {
    for (long long b = a; a * b <= N; ++b) {
      U q = static_cast<U>(a) * a + static_cast<U>(b) * b;
      m[a * b] += q * q;
    }
  }

  std::vector<int> ids(N);
  for (int i = 0; i < N; ++i) ids[i] = i + 1;
  std::sort(ids.begin(), ids.end(), [&](int x, int y) { return m[x] < m[y]; });

  int collisions = 0;
  for (int i = 1; i < N; ++i) {
    if (m[ids[i]] == m[ids[i - 1]]) ++collisions;
  }

  std::cout << "N=" << N << " collisions_adjacent=" << collisions << "\n";
  return collisions == 0 ? 0 : 1;
}
