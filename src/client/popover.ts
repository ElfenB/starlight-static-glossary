import { createGlossaryPopover } from "./glossary-popover.ts";

/**
 * Shows a glossary term's definition in a popover when hovering (mouse only) or focusing a glossary link.
 * On touch devices, tapping a link simply follows it.
 */

const popover = createGlossaryPopover();

/** The glossary link at `target`. Links inside the popover itself don't open another popover. */
const glossaryLinkAt = (target: EventTarget | null) => {
  const link =
    target instanceof Element ? target.closest<HTMLAnchorElement>("a.static-glossary-term") : null;
  return link && !popover.contains(link) ? link : undefined;
};

document.addEventListener("pointerover", (event) => {
  if (event.pointerType !== "mouse") {
    return;
  }
  const link = glossaryLinkAt(event.target);
  if (link && link !== popover.currentLink) {
    popover.showSoon(link);
  } else if (popover.isOnPopoverOrLink(event.target)) {
    // Back on the link or moving into the popover: keep it open.
    popover.cancelPending();
  }
});

document.addEventListener("pointerout", (event) => {
  if (
    event.pointerType === "mouse" &&
    popover.currentLink &&
    !popover.isOnPopoverOrLink(event.relatedTarget)
  ) {
    popover.hideSoon();
  }
});

document.addEventListener("focusin", (event) => {
  const link = glossaryLinkAt(event.target);
  if (link) {
    popover.showSoon(link);
  }
});

document.addEventListener("focusout", (event) => {
  if (popover.currentLink && !popover.isOnPopoverOrLink(event.relatedTarget)) {
    popover.hideSoon();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    popover.hide();
  }
});

window.addEventListener("scroll", popover.hide, { passive: true });
