// Distanza dall'alto della pagina sommando gli offsetTop: a differenza di
// getBoundingClientRect ignora le trasformazioni delle sezioni impilate.
export function pageTop(node: HTMLElement) {
  let top = 0;
  for (let n: HTMLElement | null = node; n; n = n.offsetParent as HTMLElement | null) {
    top += n.offsetTop;
  }
  return top;
}
