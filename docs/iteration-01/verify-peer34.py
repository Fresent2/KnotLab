#!/usr/bin/env python3
"""Independent symbolic review of chapter 3/4 examples (SymPy; no project imports).

Run from the project root: python docs/iteration-01/verify-peer34.py
This helper only prints a review result; it does not write generated project data.
"""
import json
import sympy as s

A, t = s.symbols("A t", nonzero=True)
checks = []


def equal(name, actual, expected):
    difference = actual - expected
    ok = (all(s.simplify(x) == 0 for x in difference)
          if isinstance(difference, s.MatrixBase) else s.simplify(difference) == 0)
    assert ok, f"{name}: {actual} != {expected}"
    checks.append(name)


def components(pairs):
    parent = list(range(4))
    def root(x):
        while parent[x] != x:
            x = parent[x]
        return x
    for x, y in pairs:
        parent[root(x)] = root(y)
    return len({root(i) for i in range(4)})


def canonical(poly):
    poly = s.expand(poly)
    assert poly != 0
    powers = [term.as_powers_dict().get(t, 0) for term in s.Add.make_args(poly)]
    center = s.Rational(min(powers) + max(powers), 2)
    at_one = poly.subs(t, 1)
    assert center.is_integer and at_one in (-1, 1)
    normalized = s.expand(at_one * t ** (-center) * poly)
    assert s.simplify(normalized - normalized.subs(t, 1/t)) == 0
    return normalized


# The four-port closure is evaluated independently of the project's circle code.
outside = [(0, 3), (1, 2)]
equal("positive curl: original component count", components(outside + [(0, 2), (1, 3)]), 1)
equal("positive curl: A-state circle count", components(outside + [(0, 3), (1, 2)]), 2)
equal("positive curl: B-state circle count", components(outside + [(0, 1), (2, 3)]), 1)
delta = -A**2 - A**-2
equal("positive curl factor", A * delta + A**-1, -A**3)
equal("negative curl factor", A + A**-1 * delta, -A**-3)
equal("positive writhe correction", (-A**3)**-1 * (-A**3), 1)
equal("negative writhe correction", (-A**3) * (-A**-3), 1)

# Exact bracket/Jones arithmetic, including the sole term at A^-7.
bracket = A**3*delta + 3*A + 3*A**-1*delta + A**-3*delta**2
equal("trefoil eight-state group sum", bracket, -A**5-A**-3+A**-7)
normalized = s.expand((-A**3)**-3 * bracket)
equal("trefoil normalization", normalized, A**-4+A**-12-A**-16)
jones = sum(term.as_coeff_Mul()[0] * t**(-term.as_powers_dict().get(A, 0)/4)
            for term in s.Add.make_args(normalized))
equal("trefoil A-to-t substitution", jones, t+t**3-t**4)
equal("trefoil final term", A**-7*(-A**-9), -A**-16)
equal("trefoil t coefficient versus mirror", s.expand(jones).coeff(t, 1), 1)
equal("mirror t coefficient", s.expand(jones.subs(t, 1/t)).coeff(t, 1), 0)
j942 = t**-3-t**-2+t**-1-1+t-t**2+t**3
equal("942 counterexample polynomial is reciprocal", j942, j942.subs(t, 1/t))

# Independently multiply full matrices, rather than replaying two-cell updates.
positive = s.Matrix([[1-t, t], [1, 0]])
negative = s.Matrix([[0, 1], [1/t, 1-1/t]])
equal("positive times negative", positive*negative, s.eye(2))
equal("negative times positive", negative*positive, s.eye(2))
g1 = s.eye(3)
g1[:2, :2] = positive
g2minus = s.eye(3)
g2minus[1:, 1:] = negative
expected = [
    s.Matrix([[1-t, t, 0], [1, 0, 0], [0, 0, 1]]),
    s.Matrix([[1-t, 0, t], [1, 0, 0], [0, 1/t, 1-1/t]]),
    s.Matrix([[(1-t)**2, t-t**2, t], [1-t, t, 0], [1/t, 0, 1-1/t]]),
    s.Matrix([[(1-t)**2, 1, -t**2+2*t-1], [1-t, 0, t],
              [1/t, 1/t-1/t**2, 1-2/t+1/t**2]]),
]
B = s.eye(3)
for index, factor in enumerate([g1, g2minus, g1, g2minus], 1):
    B = B*factor
    equal(f"figure-eight B{index}", B, expected[index-1])
    equal(f"figure-eight B{index} fixes ones", B*s.ones(3, 1), s.ones(3, 1))
equal("figure-eight B4 cell (3,2)", B[2, 1], 1/t-1/t**2)
minor = (s.eye(3)-B)[1:, 1:]
equal("figure-eight first principal minor", minor,
      s.Matrix([[1, -t], [1/t**2-1/t, 2/t-1/t**2]]))
equal("figure-eight cofactor determinant", minor.det(), -1/t**2+3/t-1)
equal("figure-eight normalized Alexander", canonical(minor.det()), -1/t+3-t)
equal("unreduced full determinant is zero", (s.eye(3)-B).det(), 0)

trefoil_matrix = positive**3
trefoil_cofactor = 1-trefoil_matrix[1, 1]
equal("trefoil third-row update", trefoil_matrix[1, :], s.Matrix([[1-t+t**2, t-t**2]]))
equal("trefoil cofactor", trefoil_cofactor, 1-t+t**2)
equal("trefoil normalized Alexander", canonical(trefoil_cofactor), 1/t-1+t)
equal("Hopf cofactor", 1-(positive**2)[1, 1], 1-t)
equal("Hopf does not admit knot value-one normalization", (1-t).subs(t, 1), 0)
equal("one-strand empty cofactor determinant", s.zeros(0, 0).det(), 1)
equal("two-strand empty braid cofactor determinant", s.zeros(1, 1).det(), 0)

# These values use the documented Collins basis and positive-push-off convention.
seifert = s.Matrix([[-1, 0], [1, -1]])
equal("Seifert S-tS transpose", seifert-t*seifert.T, s.Matrix([[t-1, -t], [1, t-1]]))
equal("Seifert and Burau agree for trefoil", (seifert-t*seifert.T).det(), trefoil_cofactor)
equal("Seifert determinant at minus one", (seifert+seifert.T).det(), 3)
for index, poly in enumerate([trefoil_cofactor, minor.det()], 1):
    for exponent in (-2, 0, 3):
        for sign in (-1, 1):
            equal(f"unit normalization example {index}, shift {exponent}, sign {sign}",
                  canonical(sign*t**exponent*poly), canonical(poly))

print(json.dumps({"status": "passed", "tool": "SymPy "+s.__version__,
                  "independentOfProjectRuntime": True,
                  "checks": len(checks), "names": checks}, ensure_ascii=False, indent=2))
