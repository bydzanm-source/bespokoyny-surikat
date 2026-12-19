import {
  createElement,
  Fragment,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createRoot, type Root } from "react-dom/client";
import { flushSync } from "react-dom";

const roots = new Map<
  Element,
  { root: Root; revision: number; wasConnected: boolean; ownedNodes: Node[] }
>();
let removalObserver: MutationObserver | undefined;

function observeRemovedViews(): void {
  if (removalObserver) return;
  removalObserver = new MutationObserver(() => {
    for (const [element, entry] of roots) {
      if (element.isConnected) entry.wasConnected = true;
      else if (entry.wasConnected) {
        roots.delete(element);
        element.replaceChildren(...entry.ownedNodes);
        entry.root.unmount();
      }
    }
  });
  removalObserver.observe(document.body, { childList: true, subtree: true });
}
const aliases: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  autofocus: "autoFocus",
  maxlength: "maxLength",
  minlength: "minLength",
  colspan: "colSpan",
  rowspan: "rowSpan",
  contenteditable: "contentEditable",
  spellcheck: "spellCheck",
  srcset: "srcSet",
  playsinline: "playsInline",
  viewbox: "viewBox",
  preserveaspectratio: "preserveAspectRatio",
  "xlink:href": "xlinkHref",
};
const booleanAttributes = new Set([
  "disabled",
  "hidden",
  "required",
  "multiple",
  "checked",
  "selected",
  "readOnly",
  "autoFocus",
  "open",
  "controls",
  "loop",
  "muted",
  "autoPlay",
  "playsInline",
]);

function styleProperties(style: CSSStyleDeclaration): CSSProperties {
  return Object.fromEntries(
    Array.from(style, (name) => [
      name.startsWith("--")
        ? name
        : name.replace(/-([a-z])/g, (_, letter: string) =>
            letter.toUpperCase(),
          ),
      style.getPropertyValue(name),
    ]),
  );
}

function reactNode(node: Node, key: number): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (!(node instanceof Element) || node.localName === "script") return null;
  const props: Record<string, unknown> = { key };
  for (const attribute of Array.from(node.attributes)) {
    if (/^on/i.test(attribute.name)) continue;
    const name =
      aliases[attribute.name] ||
      (attribute.name.startsWith("data-") || attribute.name.startsWith("aria-")
        ? attribute.name
        : attribute.name.replace(/-([a-z])/g, (_, letter: string) =>
            letter.toUpperCase(),
          ));
    if (name === "style") {
      props.style = styleProperties((node as HTMLElement).style);
    } else if (name === "value" && node.localName === "input") {
      props.defaultValue = attribute.value;
    } else if (name === "checked") {
      props.defaultChecked = true;
    } else if (name !== "selected") {
      props[name] = booleanAttributes.has(name) ? true : attribute.value;
    }
  }
  if (node.localName === "textarea") {
    props.defaultValue = node.textContent;
    return createElement("textarea", props);
  }
  if (node instanceof HTMLSelectElement) props.defaultValue = node.value;
  return createElement(
    node.localName,
    props,
    ...Array.from(node.childNodes, reactNode),
  );
}

/** Existing authored templates become React elements, never an embedded document. */
export function GameMarkup({ markup }: { markup: string }) {
  const template = document.createElement("template");
  template.innerHTML = markup;
  return createElement(
    Fragment,
    null,
    ...Array.from(template.content.childNodes, reactNode),
  );
}

function releaseDescendants(container: Element): void {
  for (const [element, entry] of [...roots].reverse()) {
    if (element !== container && container.contains(element)) {
      element.replaceChildren(...entry.ownedNodes);
      entry.root.unmount();
      roots.delete(element);
    }
  }
}

/** Commits synchronously so canvas effects can measure the rendered view. */
export function renderMarkup(container: Element, markup: string): void {
  observeRemovedViews();
  flushSync(() => releaseDescendants(container));
  let entry = roots.get(container);
  if (!entry) {
    entry = {
      root: createRoot(container),
      revision: 0,
      wasConnected: container.isConnected,
      ownedNodes: [],
    };
    roots.set(container, entry);
  }
  // Visual effects may remove authored nodes after their animation. Restore the
  // previous ownership only for the synchronous React disposal, before repaint.
  container.replaceChildren(...entry.ownedNodes);
  entry.revision += 1;
  flushSync(() =>
    entry.root.render(
      createElement(GameMarkup, { key: entry.revision, markup }),
    ),
  );
  entry.ownedNodes = Array.from(container.childNodes);
}

export function disposeMarkup(): void {
  removalObserver?.disconnect();
  removalObserver = undefined;
  flushSync(() => {
    for (const [element, entry] of [...roots].reverse()) {
      element.replaceChildren(...entry.ownedNodes);
      entry.root.unmount();
    }
    roots.clear();
  });
}
