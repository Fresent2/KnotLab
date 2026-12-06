export type LaurentJSON = ReadonlyArray<readonly [exponent: number, coefficient: string]>;

function checkedExponent(value: number): number {
  if (!Number.isSafeInteger(value)) throw new RangeError('指数必须在安全整数范围内。');
  return value;
}

/** A finite sum of integral powers with exact integer coefficients. */
export class Laurent {
  readonly #terms = new Map<number, bigint>();

  constructor(terms: Iterable<readonly [number, bigint]> = []) {
    for (const [exponent, coefficient] of terms) {
      checkedExponent(exponent);
      const total = (this.#terms.get(exponent) ?? 0n) + coefficient;
      if (total === 0n) this.#terms.delete(exponent);
      else this.#terms.set(exponent, total);
    }
  }

  static monomial(exponent: number, coefficient = 1n): Laurent {
    return new Laurent([[exponent, coefficient]]);
  }

  static fromJSON(terms: LaurentJSON): Laurent {
    return new Laurent(terms.map(([exponent, coefficient]) => {
      if (!/^-?(0|[1-9]\d*)$/.test(coefficient)) throw new TypeError('系数必须为十进制整数字符串。');
      return [exponent, BigInt(coefficient)];
    }));
  }

  entries(): [number, bigint][] {
    return [...this.#terms].sort(([left], [right]) => left - right);
  }

  coefficient(exponent: number): bigint {
    return this.#terms.get(exponent) ?? 0n;
  }

  add(other: Laurent): Laurent {
    return new Laurent([...this.#terms, ...other.#terms]);
  }

  subtract(other: Laurent): Laurent {
    return this.add(other.shift(0, -1n));
  }

  multiply(other: Laurent): Laurent {
    const products: [number, bigint][] = [];
    for (const [i, a] of this.#terms) {
      for (const [j, b] of other.#terms) products.push([i + j, a * b]);
    }
    return new Laurent(products);
  }

  shift(exponent: number, coefficient = 1n): Laurent {
    checkedExponent(exponent);
    return new Laurent([...this.#terms].map(([index, value]) => [index + exponent, value * coefficient]));
  }

  pow(exponent: number): Laurent {
    checkedExponent(exponent);
    if (exponent < 0) {
      const [[index, coefficient] = [0, 0n]] = this.#terms;
      if (this.#terms.size !== 1 || (coefficient !== 1n && coefficient !== -1n)) {
        throw new RangeError('负整数次幂仅适用于 Laurent 多项式的单位。');
      }
      return Laurent.monomial(index * exponent, exponent % 2 === 0 ? 1n : coefficient);
    }
    let result = Laurent.monomial(0);
    let base: Laurent = this;
    for (let remaining = exponent; remaining > 0; remaining = Math.floor(remaining / 2)) {
      if (remaining % 2 === 1) result = result.multiply(base);
      if (remaining > 1) base = base.multiply(base);
    }
    return result;
  }

  invertVariable(): Laurent {
    return new Laurent([...this.#terms].map(([index, coefficient]) => [-index, coefficient]));
  }

  equals(other: Laurent): boolean {
    return this.#terms.size === other.#terms.size &&
      [...this.#terms].every(([exponent, coefficient]) => other.coefficient(exponent) === coefficient);
  }

  toJSON(): LaurentJSON {
    return this.entries().map(([exponent, value]) => [exponent, value.toString()]);
  }

  /** Use numeratorScale / denominator for an exact change of variable in the display. */
  toLatex(variable = 'A', numeratorScale = 1, denominator = 1): string {
    const terms = this.entries();
    const order = variable === 'A' ? -1 : 1;
    if (order * numeratorScale < 0) terms.reverse();
    return terms.map(([exponent, coefficient], index) => {
      const power = exponent * numeratorScale;
      const negative = coefficient < 0n;
      const sign = negative ? '-' : index === 0 ? '' : '+';
      const absolute = negative ? -coefficient : coefficient;
      if (power === 0) return `${sign}${absolute}`;
      const value = power / denominator;
      const fractional = power % denominator !== 0;
      const divisor = denominator === 4 && power % 2 === 0 ? 2 : 1;
      const superscript = fractional ? `${power < 0 ? '-' : ''}\\frac{${Math.abs(power / divisor)}}{${denominator / divisor}}` : value;
      const factor = value === 1 ? variable : `${variable}^{${superscript}}`;
      return `${sign}${absolute === 1n ? '' : absolute}${factor}`;
    }).join('') || '0';
  }
}
