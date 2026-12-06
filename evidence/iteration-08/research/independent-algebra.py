"""Finite arithmetic checks for the source review; no production modules imported.

Run with Python 3. Coefficients are integers or fractions; Laurent exponents are
integers. This checks the stated examples, not existence of a general invariant.
"""
from __future__ import annotations

from fractions import Fraction
from itertools import permutations
import json
from pathlib import Path


def clean(p):
    return {k: v for k, v in p.items() if v}


def add(*polys):
    out = {}
    for p in polys:
        for k, v in p.items():
            out[k] = out.get(k, 0) + v
    return clean(out)


def scale(p, c):
    return clean({k: c * v for k, v in p.items()})


def mul(p, q):
    out = {}
    for k, v in p.items():
        for j, w in q.items():
            e = tuple(a + b for a, b in zip(k, j))
            out[e] = out.get(e, 0) + v * w
    return clean(out)


def power(p, n):
    if n < 0:
        assert len(p) == 1
        (e, c), = p.items()
        assert c in (-1, 1)
        return {tuple(x * n for x in e): c ** abs(n)}
    one = {tuple(0 for _ in next(iter(p))): 1}
    while n:
        if n & 1:
            one = mul(one, p)
        p = mul(p, p)
        n //= 2
    return one


def a_substitution(p):
    out = {}
    for (a_exp, z_exp), c in p.items():
        assert z_exp >= 0, "The general z inverse needs a localization."
        out = add(out, scale(mul(power({(3,): -1}, a_exp),
                                 power({(1,): 1, (-1,): 1}, z_exp)), c))
    return out


def eval_poly(p, values):
    return sum(Fraction(c) * product(Fraction(x) ** n for x, n in zip(values, e))
               for e, c in p.items())


def product(xs):
    value = Fraction(1)
    for x in xs:
        value *= x
    return value


def determinant(matrix):
    out = {}
    n = len(matrix)
    for perm in permutations(range(n)):
        sign = (-1) ** sum(perm[i] > perm[j] for i in range(n) for j in range(i + 1, n))
        term = {(0,): sign}
        for i, j in enumerate(perm):
            term = mul(term, matrix[i][j])
        out = add(out, term)
    return out


def circles(inside, outside):
    parent = list(range(4))
    def find(x):
        while parent[x] != x:
            x = parent[x]
        return x
    for x, y in inside + outside:
        parent[find(x)] = find(y)
    return len({find(x) for x in range(4)})


checks = []
def check(name, assertion, result):
    assert assertion, name
    checks.append({"name": name, "passed": True, "result": result})


one = {(0, 0): 1}
a = {(1, 0): 1}
ai = {(-1, 0): 1}
z = {(0, 1): 1}
loop = {(1, -1): 1, (-1, -1): 1, (0, 0): -1}
check("positive and negative curled unknot normalization",
      mul(ai, a) == one and mul(a, ai) == one,
      {"unknot": "1", "positive": "a^-1*a=1", "negative": "a*a^-1=1"})
check("sum-skein loop factor", mul(z, add(loop, one)) == add(a, ai),
      "z*(delta+1)=a+a^-1, delta=(a+a^-1)/z-1")
outside = [(0, 3), (1, 2)]
counts = [circles(q, outside) for q in [[(0, 2), (1, 3)], [(0, 2), (1, 3)],
                                       [(0, 1), (2, 3)], [(0, 3), (1, 2)]]]
check("four local pictures share one outside closure", counts == [1, 1, 1, 2], counts)
check("local directed crossing sign", 2 * 2 - 2 * (-2) == 8,
      {"over": [2, 2], "under": [-2, 2], "determinant": 8})

f = {(-2, 2): 1, (-4, 2): 1, (-3, 1): 1, (-5, 1): 1,
     (-2, 0): -2, (-4, 0): -1}
raw = {(1, 2): 1, (-1, 2): 1, (0, 1): 1, (-2, 1): 1,
       (1, 0): -2, (-1, 0): -1}
check("source trefoil raw versus normalized", mul({(3, 0): 1}, f) == raw,
      "Lambda=a^3*F, w=3")
fa = a_substitution(f)
bracket = a_substitution(raw)
check("source trefoil F specialization", fa == {(-4,): 1, (-12,): 1, (-16,): -1},
      {"A_terms": [[e[0], c] for e, c in sorted(fa.items())], "Jones": "t+t^3-t^4"})
check("source trefoil Lambda specialization",
      bracket == {(5,): -1, (-3,): -1, (-7,): 1}
      and mul(power({(3,): -1}, 3), fa) == bracket,
      [[e[0], c] for e, c in sorted(bracket.items())])
mirror = {(-e[0], e[1]): c for e, c in f.items()}
check("mirror specialization", a_substitution(mirror) == {(-e[0],): c for e, c in fa.items()},
      "a inversion agrees with A inversion for this explicit trefoil polynomial")
delta_a = {(2,): -1, (-2,): -1}
check("loop specialization without illegal Laurent inversion",
      mul({(1,): 1, (-1,): 1}, add(delta_a, {(0,): 1})) == {(3,): -1, (-3,): -1},
      "(A+A^-1)*(delta_A+1)=-A^3-A^-3")
value = eval_poly(f, [Fraction(-8), Fraction(5, 2)])
check("rational numerical specialization", value == Fraction(4111, 65536)
      and value == eval_poly(fa, [Fraction(2)]), str(value))

minus_x = {(1,): -1}; x = {(1,): 1}; u = {(0,): 1}; neg = {(0,): -1}; zero = {}
historical = [[minus_x, zero, x, u, neg], [minus_x, u, zero, x, neg],
              [minus_x, x, u, zero, neg]]
minor_last = determinant([row[:3] for row in historical])
minor_first = determinant([row[2:] for row in historical])
check("Alexander 1928 equation 4.7 two region minors",
      minor_last == {(1,): -1, (2,): 1, (3,): -1}
      and minor_first == {(0,): -1, (1,): 1, (2,): -1},
      {"deleteLastTwoColumns": "-x*(1-x+x^2)", "deleteFirstTwoColumns": "-(1-x+x^2)",
       "historicalRepresentative": "1-x+x^2", "centeredRepresentative": "x^-1-1+x"})

# L(ia,-iz) on the unlink: every term has an even total power of i.
converted = {}
for (ea, ez), c in loop.items():
    exponent = (ea + 3 * ez) % 4
    assert exponent in (0, 2)
    converted[(ea, ez)] = -c * (1 if exponent == 0 else -1)  # c(K)=2,w=0
check("Dubrovnik conversion on the two-component unlink",
      converted == {(1, -1): 1, (-1, -1): -1, (0, 0): 1},
      "-Lambda_unlink(ia,-iz)=1+(a-a^-1)/z")

report = {"implementation": "independent Python integers/Fraction, no production imports",
          "scope": "Twelve finite arithmetic checks; not a general invariant algorithm or topology proof.",
          "passed": True, "count": len(checks), "checks": checks}
assert len(checks) == 12
target = Path(__file__).with_name("independent-algebra.json")
target.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
print(json.dumps(report, ensure_ascii=False, indent=2))
