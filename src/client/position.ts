const VIEWPORT_MARGIN_PX = 8;

/** Places `popover` below `link`, or above it if there isn't enough room, keeping it inside the viewport. */
export const placeNextTo = (popover: HTMLElement, link: HTMLElement) => {
  // The first line box: a link that wraps onto a second line gets the popover where it starts.
  const linkBox = link.getClientRects()[0] ?? link.getBoundingClientRect();
  const { offsetHeight: height, offsetWidth: width } = popover;

  const fitsBelow = linkBox.bottom + VIEWPORT_MARGIN_PX + height <= window.innerHeight;
  const top = fitsBelow
    ? linkBox.bottom + VIEWPORT_MARGIN_PX
    : linkBox.top - VIEWPORT_MARGIN_PX - height;
  const left = Math.min(linkBox.left, window.innerWidth - width - VIEWPORT_MARGIN_PX);

  popover.style.top = `${Math.max(top, VIEWPORT_MARGIN_PX)}px`;
  popover.style.left = `${Math.max(left, VIEWPORT_MARGIN_PX)}px`;
};
