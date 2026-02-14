import { Notice, Plugin } from "obsidian";

function getInlineCodeText(el: HTMLElement): string | null {
	// Reading view: <code> not inside <pre>
	if (el.tagName === "CODE" && el.parentElement?.tagName !== "PRE") {
		return el.textContent;
	}
	// Live preview: CM6 renders inline code as spans with cm-inline-code
	if (el.hasClass("cm-inline-code") && !el.hasClass("cm-formatting")) {
		// Collect the full inline code text from adjacent cm-inline-code spans
		const parent = el.parentElement;
		if (!parent) return el.textContent;

		let text = "";
		let sibling: Element | null = el;
		// Walk backward to the start of the inline code run
		while (sibling.previousElementSibling?.hasClass("cm-inline-code")) {
			sibling = sibling.previousElementSibling;
		}
		// Skip the opening backtick formatting span
		if (sibling.hasClass("cm-formatting")) {
			sibling = sibling.nextElementSibling;
		}
		// Collect text from all content spans
		while (sibling && sibling.hasClass("cm-inline-code") && !sibling.hasClass("cm-formatting")) {
			text += sibling.textContent;
			sibling = sibling.nextElementSibling;
		}
		return text || null;
	}
	return null;
}

function isReadingView(el: HTMLElement): boolean {
	return el.closest(".markdown-reading-view") !== null;
}

function flashElement(el: HTMLElement): void {
	el.addClass("inline-code-copy-flash");
	setTimeout(() => el.removeClass("inline-code-copy-flash"), 400);
}

function handleClick(evt: MouseEvent): void {
	const target = evt.target as HTMLElement;
	const text = getInlineCodeText(target);
	if (!text) return;

	if (isReadingView(target)) {
		navigator.clipboard.writeText(text);
		new Notice("Copied!");
		flashElement(target);
	} else if (evt.metaKey || evt.ctrlKey) {
		evt.preventDefault();
		navigator.clipboard.writeText(text);
		new Notice("Copied!");
		flashElement(target);
	}
}

function handleKeyChange(evt: KeyboardEvent): void {
	if (evt.key === "Meta" || evt.key === "Control") {
		document.body.toggleClass("inline-code-copy-mod-held", evt.type === "keydown");
	}
}

export function registerCopyHandler(plugin: Plugin): void {
	plugin.registerDomEvent(document, "click", handleClick);
	plugin.registerDomEvent(document, "keydown", handleKeyChange);
	plugin.registerDomEvent(document, "keyup", handleKeyChange);
	// Clear the modifier class if the window loses focus (e.g. user Cmd+Tabs away)
	plugin.registerDomEvent(window, "blur", () => {
		document.body.removeClass("inline-code-copy-mod-held");
	});
}
