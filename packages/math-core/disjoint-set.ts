export class DisjointSet {
  readonly #parent: number[];

  constructor(size: number) {
    this.#parent = Array.from({ length: size }, (_, index) => index);
  }

  root(index: number): number {
    let current = index;
    while (this.#parent[current] !== current) {
      this.#parent[current] = this.#parent[this.#parent[current]];
      current = this.#parent[current];
    }
    return current;
  }

  join(left: number, right: number): void {
    this.#parent[this.root(left)] = this.root(right);
  }

  get size(): number {
    return this.#parent.filter((parent, index) => parent === index).length;
  }
}
