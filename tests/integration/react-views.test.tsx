import { afterEach, describe, expect, it } from "vitest";
import { renderMarkup, disposeMarkup } from "../../src/shared/ui/markup";

afterEach(() => {
  disposeMarkup();
  document.body.replaceChildren();
});

describe("React authored views", () => {
  it("renders escaped text, SVG and editable values as React elements", () => {
    const host = document.createElement("main");
    document.body.append(host);
    renderMarkup(
      host,
      '<p>&lt;hello&gt;</p><svg viewBox="0 0 10 10"><path stroke-width="2" d="M0 0L10 10"/></svg><input value="3"><textarea>Мой момент</textarea>',
    );
    expect(host.querySelector("p")?.textContent).toBe("<hello>");
    expect(host.querySelector("svg")?.getAttribute("viewBox")).toBe(
      "0 0 10 10",
    );
    expect(host.querySelector("input")?.value).toBe("3");
    expect(host.querySelector("textarea")?.value).toBe("Мой момент");
    renderMarkup(host, "<button disabled>Получено</button>");
    expect(host.querySelector("button")?.disabled).toBe(true);
    expect(host.querySelector("input")).toBeNull();
  });

  it("releases a nested view before replacing its parent", () => {
    const host = document.createElement("main");
    document.body.append(host);
    renderMarkup(host, "<section><div data-live></div></section>");
    renderMarkup(host.querySelector("[data-live]")!, "<b>Награда</b>");
    renderMarkup(host, "<article>Следующий экран</article>");
    expect(host.textContent).toBe("Следующий экран");
  });

  it("can replace a view after its completed effect removed an authored node", () => {
    const host = document.createElement("main");
    document.body.append(host);
    renderMarkup(host, "<button>Открытие сохранено</button>");
    host.querySelector("button")!.remove();
    renderMarkup(host, "<p>Следующее открытие</p>");
    expect(host.textContent).toBe("Следующее открытие");
  });

  it("unmounts roots removed by a completed visual effect", async () => {
    const host = document.createElement("span");
    document.body.append(host);
    renderMarkup(host, "<b>Вспышка</b>");
    host.remove();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(host.childElementCount).toBe(0);
  });

  it("preserves a prepared view until it is attached, then releases it on removal", async () => {
    const host = document.createElement("span");
    renderMarkup(host, "<b>Предмет</b>");
    document.body.append(host);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(host.textContent).toBe("Предмет");
    host.remove();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(host.childElementCount).toBe(0);
  });
});
