/** The design tokens of globals.css, because three.js cannot read CSS variables. */
export function readTokens<Name extends string>(...names: Name[]): Record<Name, string> {
  const styles = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    names.map((name) => [name, styles.getPropertyValue(`--${name}`).trim()]),
  ) as Record<Name, string>;
}

/** The same "random" numbers every time, so that a scene never changes between visits. */
export function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16_807) % 2_147_483_647;
    return state / 2_147_483_647;
  };
}
