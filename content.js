(() => {
	if (window.__lbhlLoaded) return;
	window.__lbhlLoaded = true;

	const PRESETS = [
		["#e8bf20", "Yellow"],
		["#4aa866", "Green"],
		["#d9647f", "Pink"],
		["#5a8fd6", "Blue"],
	];
	const ERASER =
		'<svg viewBox="0 0.7 24 24" width="24" height="24" stroke-linecap="round" stroke-linejoin="round"><path d="M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21" fill="#ffffff" stroke="#ffffff" stroke-width="2"/><path d="m5.082 11.09 8.828 8.828" fill="none" stroke="#1f1f23" stroke-width="2.5"/></svg>';

	const bar = document.createElement("div");
	bar.id = "lbhl-bar";
	const swatches = [];
	let savedRange = null;
	let activeGroup = null;
	let groupCounter = 0;

	function paint(m, hex, group) {
		m.dataset.color = hex;
		if (group) m.dataset.g = group;
		m.style.setProperty("background-image", `linear-gradient(${hex}80, ${hex}80)`, "important");
	}

	function unwrap(m) {
		const parent = m.parentNode;
		if (!parent) return;
		while (m.firstChild) parent.insertBefore(m.firstChild, m);
		parent.removeChild(m);
		parent.normalize();
	}

	function isolate(t) {
		const m = t.parentElement;
		if (!m || !m.classList.contains("lbhl")) return m;
		const clone = () => {
			const c = document.createElement("mark");
			c.className = "lbhl";
			paint(c, m.dataset.color, m.dataset.g);
			return c;
		};
		if (t.previousSibling) {
			const before = clone();
			while (m.firstChild !== t) before.appendChild(m.firstChild);
			m.parentNode.insertBefore(before, m);
		}
		if (t.nextSibling) {
			const after = clone();
			while (t.nextSibling) after.appendChild(t.nextSibling);
			m.parentNode.insertBefore(after, m.nextSibling);
		}
		return m;
	}

	function textNodesIn(range) {
		const root = range.commonAncestorContainer;
		if (root.nodeType === Node.TEXT_NODE) return [root];
		const nodes = [];
		const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
			acceptNode(n) {
				if (!n.nodeValue.trim() || !range.intersectsNode(n)) return NodeFilter.FILTER_REJECT;
				const p = n.parentElement;
				if (!p || bar.contains(p) || p.closest("script,style,textarea,input")) return NodeFilter.FILTER_REJECT;
				return NodeFilter.FILTER_ACCEPT;
			},
		});
		while (walker.nextNode()) nodes.push(walker.currentNode);
		return nodes;
	}

	function sliceTargets(range) {
		const sc = range.startContainer, so = range.startOffset;
		const ec = range.endContainer, eo = range.endOffset;
		const out = [];
		textNodesIn(range).forEach((node) => {
			const s = node === sc ? so : 0;
			const e = node === ec ? eo : node.nodeValue.length;
			if (s >= e) return;
			let t = node;
			if (e < node.nodeValue.length) node.splitText(e);
			if (s > 0) t = node.splitText(s);
			if (t.nodeValue.trim()) out.push(t);
		});
		return out;
	}

	function apply(hex) {
		hex = hex.toLowerCase();
		if (activeGroup) {
			const marks = [...document.querySelectorAll(`mark.lbhl[data-g="${activeGroup}"]`)];
			if (marks.every((m) => m.dataset.color === hex)) marks.forEach(unwrap);
			else marks.forEach((m) => paint(m, hex));
			return finish();
		}
		if (!savedRange) return;
		const targets = sliceTargets(savedRange);
		if (!targets.length) return finish();
		const holders = targets.map(isolate);
		if (holders.every((m) => m && m.classList.contains("lbhl") && m.dataset.color === hex)) {
			holders.forEach(unwrap);
		} else {
			const g = `g${++groupCounter}-${Date.now()}`;
			targets.forEach((t, i) => {
				const m = holders[i];
				if (m && m.classList.contains("lbhl")) return paint(m, hex, g);
				const nm = document.createElement("mark");
				nm.className = "lbhl";
				paint(nm, hex, g);
				t.parentNode.insertBefore(nm, t);
				nm.appendChild(t);
			});
		}
		finish();
	}

	function finish() {
		window.getSelection()?.removeAllRanges();
		hide();
	}

	function clearAll() {
		document.querySelectorAll("mark.lbhl").forEach(unwrap);
		finish();
	}

	function markActive() {
		let current = null;
		if (activeGroup) current = document.querySelector(`mark.lbhl[data-g="${activeGroup}"]`)?.dataset.color ?? null;
		swatches.forEach((b) => b.classList.toggle("lbhl-on", b.dataset.color === current));
	}

	function showAt(rect) {
		markActive();
		bar.classList.add("lbhl-show");
		const w = bar.offsetWidth, h = bar.offsetHeight;
		let top = rect.top - h - 8;
		if (top < 4) top = rect.bottom + 8;
		const left = Math.max(4, Math.min(rect.left + rect.width / 2 - w / 2, window.innerWidth - w - 4));
		bar.style.top = `${top}px`;
		bar.style.left = `${left}px`;
	}

	function hide() {
		bar.classList.remove("lbhl-show");
		activeGroup = null;
		savedRange = null;
	}

	function button(cls, title, onClick, html) {
		const b = document.createElement("button");
		b.className = cls;
		b.title = title;
		if (onClick) b.addEventListener("click", onClick);
		if (html) b.innerHTML = html;
		bar.appendChild(b);
		return b;
	}

	PRESETS.forEach(([hex, name]) => {
		const b = button("", name, () => apply(hex));
		b.dataset.color = hex;
		b.style.background = hex;
		swatches.push(b);
	});

	const picker = document.createElement("input");
	picker.type = "color";
	picker.value = "#ff9f43";
	picker.addEventListener("change", () => apply(picker.value));
	button("lbhl-custom", "Custom color").appendChild(picker);

	const sep = document.createElement("span");
	sep.className = "lbhl-sep";
	bar.appendChild(sep);

	button("lbhl-clear", "Clear all highlights", clearAll, ERASER);

	bar.addEventListener("mousedown", (e) => {
		if (e.target !== picker) e.preventDefault();
	});
	document.documentElement.appendChild(bar);

	document.addEventListener("mouseup", (e) => {
		if (bar.contains(e.target)) return;
		setTimeout(() => {
			const sel = window.getSelection();
			if (sel && !sel.isCollapsed && sel.rangeCount) {
				const range = sel.getRangeAt(0);
				const rect = range.getBoundingClientRect();
				if (rect.width || rect.height) {
					savedRange = range.cloneRange();
					activeGroup = null;
					return showAt(rect);
				}
			}
			const mark = e.target.closest?.("mark.lbhl");
			if (mark) {
				savedRange = null;
				activeGroup = mark.dataset.g;
				return showAt(mark.getBoundingClientRect());
			}
			hide();
		}, 0);
	});

	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape") hide();
	});

	window.addEventListener("scroll", hide, true);
})();
