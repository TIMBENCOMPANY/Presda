/** Shared calculation for the existing bounded desktop hero. No captured state. */
export function fitArticleHero(hero: HTMLElement, copy: HTMLElement, desktop = window.matchMedia("(min-width: 1024px)").matches) {
  if (!desktop) {
    hero.style.removeProperty("--hero-copy-scale");
    hero.style.removeProperty("--hero-viewport-height");
    return;
  }
  const documentTop = hero.getBoundingClientRect().top + window.scrollY;
  hero.style.setProperty("--hero-viewport-height", `${Math.max(240, window.innerHeight - documentTop - 16)}px`);
  const fits = (scale: number) => {
    hero.style.setProperty("--hero-copy-scale", String(scale));
    const style = getComputedStyle(copy);
    const children = Array.from(copy.children);
    const required = children.reduce((height, child) => height + child.getBoundingClientRect().height, 0)
      + parseFloat(style.rowGap) * Math.max(0, children.length - 1)
      + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
    return required <= copy.clientHeight - 1;
  };
  if (fits(1)) return;
  let low = 0.45;
  let high = 1;
  for (let step = 0; step < 10; step++) {
    const middle = (low + high) / 2;
    if (fits(middle)) low = middle;
    else high = middle;
  }
  hero.style.setProperty("--hero-copy-scale", String(low));
}
