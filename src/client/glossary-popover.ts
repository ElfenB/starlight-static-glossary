import { getDefinition } from "./definitions.ts";
import { createPopoverContent } from "./popover-content.ts";
import { placeNextTo } from "./position.ts";

const SHOW_DELAY_MS = 200;
const HIDE_DELAY_MS = 200;

/**
 * The popover element and its state: the link it belongs to and a pending (delayed) show or hide.
 * Uses the native `popover="manual"` so it renders in the top layer, above everything else.
 */
export const createGlossaryPopover = () => {
  const element = document.createElement("div");
  element.id = "static-glossary-popover";
  element.className = "static-glossary-popover";
  element.popover = "manual";

  /** The link the popover is shown (or about to be shown) for. */
  let currentLink: HTMLAnchorElement | undefined;
  let pendingTimeout: number | undefined;

  const cancelPending = () => {
    window.clearTimeout(pendingTimeout);
  };

  const schedule = (action: () => void, delay: number) => {
    cancelPending();
    pendingTimeout = window.setTimeout(action, delay);
  };

  const hide = () => {
    cancelPending();
    currentLink?.removeAttribute("aria-describedby");
    currentLink = undefined;
    if (element.matches(":popover-open")) {
      element.hidePopover();
    }
  };

  const show = async (link: HTMLAnchorElement) => {
    const { hash, pathname } = new URL(link.href);
    const definition = await getDefinition(hash.slice(1));
    // The pointer or focus may have moved on while the definitions were loading.
    if (!definition || currentLink !== link) {
      return;
    }

    element.replaceChildren(...createPopoverContent(definition, pathname));
    if (!element.isConnected) {
      document.body.append(element);
    }
    element.showPopover();
    placeNextTo(element, link);
    link.setAttribute("aria-describedby", element.id);
  };

  return {
    get currentLink() {
      return currentLink;
    },

    contains: (node: Node) => element.contains(node),

    /** Whether `target` is (inside) the popover or the link it belongs to. */
    isOnPopoverOrLink: (target: EventTarget | null) =>
      target instanceof Node &&
      (element.contains(target) || currentLink?.contains(target) === true),

    showSoon: (link: HTMLAnchorElement) => {
      currentLink = link;
      schedule(() => void show(link), SHOW_DELAY_MS);
    },

    hideSoon: () => {
      schedule(hide, HIDE_DELAY_MS);
    },

    hide,
    cancelPending,
  };
};
