import { createRoot as _, memo as e, useEffect as at, useLayoutEffect as ot, useRef as i, useState as a, jsx as o, jsxs as s } from "../../../lib/esm/react-19.js";
// \0rolldown/runtime.js
var c = /* @__PURE__ */ ((e) => typeof require < "u" ? require : typeof Proxy < "u" ? new Proxy(e, { get: (e, t) => (typeof require < "u" ? require : e)[t] }) : e)(function(e) {
	if (typeof require < "u") return require.apply(this, arguments);
	throw Error("Calling `require` for \"" + e + "\" in an environment that doesn't expose the `require` function. See https://rolldown.rs/in-depth/bundling-cjs#require-external-modules for more details.");
}), 
// node_modules/@iobroker/web-components/build/dialog.js
l = "iob-dialog-close";
function u(e) {
	return !!e.form;
}
// node_modules/@iobroker/web-components/build/manifest.js
var d = [
	"header",
	"staticText",
	"divider"
];
function f(e, t) {
	return e == null ? "" : typeof e == "object" ? e[t] || e.en || Object.values(e).find((e) => !!e) || "" : String(e);
}
// node_modules/@iobroker/web-components/build/settings.js
function p(e) {
	let t = {};
	for (let [n, r] of Object.entries(e.items || {})) r && !d.includes(r.type) && (t[n] = r.type);
	return t;
}
function m(e) {
	return typeof e == "string" ? e : typeof e == "number" || typeof e == "boolean" ? e.toString() : JSON.stringify(e);
}
function h(e, t) {
	if (t != null) switch (e) {
		case "number":
		case "slider": {
			if (typeof t == "number") return Number.isFinite(t) ? t : void 0;
			let e = m(t).trim().replace(",", ".");
			if (!e) return;
			let n = Number(e);
			return Number.isFinite(n) ? n : void 0;
		}
		case "checkbox": return t === !0 || t === "true" || t === 1 || t === "1";
		default: return m(t);
	}
}
function g(e, t) {
	let n = {};
	for (let [r, i] of Object.entries(e)) {
		let e = h(i, t[r]);
		e !== void 0 && (n[r] = e);
	}
	return n;
}
// node_modules/@iobroker/web-components/build/theme.js
var t = "\"Roboto\", \"Helvetica\", \"Arial\", sans-serif", v = Object.freeze({
	type: "light",
	primary: "#3399CC",
	primaryContrast: "#FFFFFF",
	secondary: "#164477",
	secondaryContrast: "#FFFFFF",
	background: "#FFFFFF",
	paper: "#FFFFFF",
	text: "rgba(0, 0, 0, 0.87)",
	textSecondary: "rgba(0, 0, 0, 0.6)",
	divider: "rgba(0, 0, 0, 0.12)",
	error: "#D32F2F",
	warning: "#ED6C02",
	info: "#0288D1",
	success: "#2E7D32",
	fontFamily: t,
	fontSize: 14,
	borderRadius: 4
}), y = Object.freeze({
	type: "dark",
	primary: "#4DABF5",
	primaryContrast: "rgba(0, 0, 0, 0.87)",
	secondary: "#436A93",
	secondaryContrast: "#FFFFFF",
	background: "#121212",
	paper: "#121212",
	text: "#FFFFFF",
	textSecondary: "rgba(255, 255, 255, 0.7)",
	divider: "rgba(255, 255, 255, 0.12)",
	error: "#F44336",
	warning: "#FFA726",
	info: "#29B6F6",
	success: "#66BB6A",
	fontFamily: t,
	fontSize: 14,
	borderRadius: 4
}), b = [
	"primary",
	"primaryContrast",
	"secondary",
	"secondaryContrast",
	"background",
	"paper",
	"text",
	"textSecondary",
	"divider",
	"error",
	"warning",
	"info",
	"success",
	"fontFamily"
], x = ["fontSize", "borderRadius"];
function ee(e) {
	return { ...e === "dark" ? y : v };
}
function te(e) {
	if (!e || typeof e != "object") return ee(typeof e == "string" ? e : "light");
	let t = ee(typeof e.type == "string" ? e.type : "light");
	for (let n of b) {
		let r = e[n];
		typeof r == "string" && r.trim() && (t[n] = r.trim());
	}
	for (let n of x) {
		let r = e[n], i = typeof r == "string" ? parseFloat(r) : r;
		typeof i == "number" && Number.isFinite(i) && i >= 0 && (t[n] = i);
	}
	return t;
}
function ne(e) {
	return `--iob-${e.replace(/[A-Z]/g, (e) => `-${e.toLowerCase()}`)}`;
}
function re(e) {
	let t = {};
	for (let n of b) t[ne(n)] = e[n];
	for (let n of x) t[ne(n)] = `${e[n]}px`;
	return t["color-scheme"] = e.type, t;
}
// node_modules/@iobroker/web-components/build/nativeDialog.js
var ie = {
	ok: {
		en: "OK",
		"zh-cn": "确定"
	},
	cancel: {
		en: "Cancel",
		de: "Abbrechen",
		ru: "Отмена",
		pt: "Cancelar",
		nl: "Annuleren",
		fr: "Annuler",
		it: "Annulla",
		es: "Cancelar",
		pl: "Anuluj",
		uk: "Скасувати",
		"zh-cn": "取消"
	},
	close: {
		en: "Close",
		de: "Schließen",
		ru: "Закрыть",
		pt: "Fechar",
		nl: "Sluiten",
		fr: "Fermer",
		it: "Chiudi",
		es: "Cerrar",
		pl: "Zamknij",
		uk: "Закрити",
		"zh-cn": "关闭"
	}
}, ae = "\ndialog {\n    box-sizing: border-box;\n    width: 480px;\n    max-width: calc(100vw - 32px);\n    max-height: calc(100vh - 32px);\n    padding: 0;\n    border: 0;\n    border-radius: calc(var(--iob-border-radius) * 2);\n    background: var(--iob-paper);\n    color: var(--iob-text);\n    font-family: var(--iob-font-family);\n    font-size: var(--iob-font-size);\n    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);\n}\n/* as the dialogs of MUI: a dark paper gets lighter the higher it lies */\ndialog.dark { background-image: linear-gradient(rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.16)); }\ndialog::backdrop { background: rgba(0, 0, 0, 0.5); }\ndialog:focus { outline: none; }\nform { display: flex; flex-direction: column; height: 100%; max-height: inherit; margin: 0; }\nheader { display: flex; align-items: center; gap: 8px; padding: 12px 8px 12px 16px; font-size: 1.15em; font-weight: 500; }\nheader span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.body { flex: 1; min-height: 0; padding: 0 16px 16px; overflow: auto; display: flex; flex-direction: column; gap: 12px; }\nfooter { display: flex; justify-content: flex-end; gap: 8px; padding: 0 16px 16px; }\nbutton { font: inherit; padding: 6px 16px; border-radius: var(--iob-border-radius); border: 1px solid var(--iob-primary); background: transparent; color: var(--iob-primary); cursor: pointer; }\nbutton.primary { background: var(--iob-primary); color: var(--iob-primary-contrast); }\nbutton.close { border: 0; padding: 2px 8px; font-size: 1.4em; line-height: 1; color: var(--iob-text-secondary); }\nlabel { display: flex; flex-direction: column; gap: 4px; }\nlabel.check { flex-direction: row; align-items: center; gap: 8px; }\ninput, select, textarea { font: inherit; accent-color: var(--iob-primary); }\n.help { color: var(--iob-text-secondary); font-size: 0.85em; }\nh3 { margin: 4px 0 0; font-size: 1em; }\np { margin: 0; }\nhr { width: 100%; border: 0; border-top: 1px solid var(--iob-divider); margin: 0; }\n[hidden] { display: none !important; }\n";
function oe(e) {
	if (!e) return null;
	try {
		let t = Function("data", `return (${e});`);
		return (e) => {
			try {
				return !!t(e);
			} catch {
				return !1;
			}
		};
	} catch {
		return null;
	}
}
function se(e) {
	return typeof e == "string" ? e : typeof e == "number" || typeof e == "boolean" ? String(e) : "";
}
function ce(e) {
	let { input: t, setting: n } = e;
	if (t) return t instanceof HTMLInputElement && t.type === "checkbox" ? t.checked : t instanceof HTMLSelectElement ? n.options?.[t.selectedIndex]?.value : t.value;
}
function le(e, t, n, r, i) {
	let a = {
		name: t,
		setting: n,
		box: e.createElement("div"),
		hidden: oe(n.hidden),
		disabled: oe(n.disabled)
	}, o = f(n.label, i);
	switch (n.type) {
		case "header": return a.box = e.createElement("h3"), a.box.textContent = f(n.text, i) || o, a;
		case "staticText": return a.box = e.createElement("p"), a.box.textContent = f(n.text, i) || o, a;
		case "divider": return a.box = e.createElement("hr"), a;
	}
	let s = e.createElement("label");
	a.box = s;
	let c = e.createElement("span");
	if (c.textContent = o || t, n.type === "checkbox") {
		let t = e.createElement("input");
		t.type = "checkbox", t.checked = r === !0 || r === "true", s.className = "check", s.append(t, c), a.input = t;
	} else if (n.type === "select") {
		let t = e.createElement("select");
		for (let r of n.options || []) {
			let n = e.createElement("option");
			n.textContent = f(r.label, i), t.append(n);
		}
		let o = (n.options || []).findIndex((e) => String(e.value) === se(r));
		t.selectedIndex = o === -1 ? 0 : o, s.append(c, t), a.input = t;
	} else if (n.type === "text" && (n.minRows || 1) > 1) {
		let t = e.createElement("textarea");
		t.rows = n.minRows || 2, t.value = se(r), s.append(c, t), a.input = t;
	} else {
		let t = e.createElement("input"), i = se(r);
		switch (n.type) {
			case "number":
			case "slider":
				t.type = n.type === "slider" ? "range" : "number", n.min !== void 0 && (t.min = String(n.min)), n.max !== void 0 && (t.max = String(n.max)), t.step = n.step === void 0 ? "any" : String(n.step);
				break;
			case "password":
				t.type = "password";
				break;
			case "color":
				t.type = !i || /^#[0-9a-f]{6}$/i.test(i) ? "color" : "text";
				break;
			default: t.type = "text";
		}
		if (t.value = i, t.type === "range") {
			let n = e.createElement("output");
			n.textContent = t.value, t.addEventListener("input", () => n.textContent = t.value), c.append(": ", n);
		}
		s.append(c, t), a.input = t;
	}
	if (n.help) {
		let t = e.createElement("span");
		t.className = "help", t.textContent = f(n.help, i), s.append(t);
	}
	return a;
}
function ue(e, t = {}) {
	let n = t.lang || "en", r = document, i = (e) => ie[e][n] || ie[e].en || e, a = r.createElement("div");
	a.setAttribute("data-iob-dialog", "");
	let o = a.attachShadow({ mode: "open" }), s = r.createElement("style");
	s.textContent = ae;
	let c = r.createElement("dialog"), d = te(t.theme);
	c.className = d.type === "dark" ? "dark" : "";
	for (let [e, t] of Object.entries(re(d))) c.style.setProperty(e, t);
	e.width && (c.style.width = `${e.width}px`), e.height && (c.style.height = `${e.height}px`);
	let m = r.createElement("form"), h = r.createElement("header"), _ = r.createElement("span");
	_.textContent = f(e.title, n);
	let v = r.createElement("button");
	v.type = "button", v.className = "close", v.title = i("close"), v.setAttribute("aria-label", i("close")), v.textContent = "×", h.append(_, v);
	let y = r.createElement("div");
	return y.className = "body", m.append(h, y), c.append(m), o.append(s, c), new Promise((t) => {
		let s = !1, d = (e) => {
			s || (s = !0, c.open && c.close(), a.remove(), t(e));
		};
		if (v.addEventListener("click", () => d(null)), c.addEventListener("close", () => d(null)), m.addEventListener("submit", (e) => e.preventDefault()), u(e)) {
			let t = {}, a = [];
			for (let [t, i] of Object.entries(e.form.items || {})) {
				let o = e.data?.[t] ?? i.default, s = le(r, t, i, o, n);
				a.push(s), y.append(s.box);
			}
			let o = () => {
				for (let e of a) e.input && (t[e.name] = ce(e));
				return t;
			}, s = () => {
				let e = o();
				for (let t of a) t.box.hidden = t.hidden ? t.hidden(e) : !1, t.input && (t.input.disabled = t.disabled ? t.disabled(e) : !1);
			};
			m.addEventListener("input", s), m.addEventListener("change", s), s();
			let c = a.find((e) => e.input && !e.box.hidden && !e.input.disabled);
			c?.input && (c.input.autofocus = !0);
			let l = r.createElement("footer"), u = r.createElement("button");
			u.type = "button", u.textContent = f(e.cancel, n) || i("cancel"), u.addEventListener("click", () => d(null));
			let h = r.createElement("button");
			h.type = "submit", h.className = "primary", h.textContent = f(e.ok, n) || i("ok"), l.append(u, h), m.append(l), m.addEventListener("submit", () => d(g(p(e.form), o())));
		} else y.append(e.element), c.addEventListener(l, (e) => d(e.detail ?? null));
		r.body.append(a), c.showModal(), o.activeElement && o.activeElement !== v || (c.tabIndex = -1, c.focus());
	});
}
// node_modules/@iobroker/web-components/build/element.js
function de(e) {
	return [...new Set(e.filter((e) => typeof e == "string" && !!e))];
}
var et = [
	"socket",
	"dialogs",
	"theme",
	"editMode",
	"autoHeight",
	"settings",
	"value"
], tt = class extends HTMLElement {
	states = {};
	objects = {};
	#e = null;
	#t = {};
	#n = te("light");
	#r = !1;
	#i = !1;
	#a = null;
	#o = void 0;
	#s = null;
	#c = !1;
	#l = (e, t) => {
		this.#s?.states.includes(e) && (this.states[e] = t || null, this.#y());
	};
	#u = (e, t) => {
		this.#s?.objects.includes(e) && (this.objects[e] = t || null, this.#p());
	};
	get socket() {
		return this.#e;
	}
	set socket(e) {
		this.#e = e || null, this.#p();
	}
	get settings() {
		return this.#t;
	}
	set settings(e) {
		this.#t = e || {}, this.#p();
	}
	get theme() {
		return this.#n;
	}
	set theme(e) {
		let t = te(e);
		(function(e, t) {
			return e.type === t.type && b.every((n) => e[n] === t[n]) && x.every((n) => e[n] === t[n]);
		})(t, this.#n) || (this.#n = t, this.#d(), this.#y());
	}
	get editMode() {
		return this.#r;
	}
	set editMode(e) {
		let t = !!e;
		t !== this.#r && (this.#r = t, this.#y());
	}
	get autoHeight() {
		return this.#i;
	}
	set autoHeight(e) {
		let t = !!e;
		t !== this.#i && (this.#i = t, this.#f(), this.#y());
	}
	get dialogs() {
		return this.#a;
	}
	set dialogs(e) {
		this.#a = e || null;
	}
	get value() {
		return this.#o;
	}
	set value(e) {
		e !== this.#o && (this.#o = e, this.#y());
	}
	connectedCallback() {
		for (let e of et) if (Object.prototype.hasOwnProperty.call(this, e)) {
			let t = this[e];
			delete this[e], this[e] = t;
		}
		this.#d(), this.#f(), this.#p();
	}
	disconnectedCallback() {
		this.#v();
	}
	getStateIds(e) {
		return [];
	}
	getObjectIds(e) {
		return [];
	}
	get systemLang() {
		return this.#e?.systemLang || "en";
	}
	text(e) {
		return f(e, this.systemLang);
	}
	setState(e, t) {
		return this.#e && !this.#r ? this.#e.setState(e, t) : Promise.resolve();
	}
	changeValue(e) {
		return this.#r || this.emit("iob-change", e) ? !1 : (this.value = e, !0);
	}
	emit(e, t) {
		return this.dispatchEvent(new CustomEvent(e, {
			detail: t,
			bubbles: !0,
			composed: !0,
			cancelable: !0
		}));
	}
	async openDialog(e) {
		if (this.#r) return null;
		let t = this.#a ? await this.#a.open(e) : await ue(e, {
			lang: this.systemLang,
			theme: this.#n
		});
		return u(e) ? t && typeof t == "object" ? g(p(e.form), t) : null : t ?? null;
	}
	#d() {
		for (let [e, t] of Object.entries(re(this.#n))) this.style.setProperty(e, t);
	}
	#f() {
		this.toggleAttribute("auto-height", this.#i);
	}
	#p() {
		if (!this.isConnected) return;
		let e = this.#e, t = e ? de(this.getStateIds(this.#t)) : [], n = e ? de(this.getObjectIds(this.#t)) : [];
		this.#s && this.#s.socket !== e && this.#v();
		let r = this.#s?.states || [], i = this.#s?.objects || [], a = r.filter((e) => !t.includes(e)), o = i.filter((e) => !n.includes(e)), s = t.filter((e) => !r.includes(e)), c = n.filter((e) => !i.includes(e));
		e && a.length && e.unsubscribeState(a, this.#l), e && o.length && this.#_(e, o);
		for (let e of a) delete this.states[e];
		for (let e of [...a, ...o]) !t.includes(e) && !n.includes(e) && delete this.objects[e];
		this.#s = e && (t.length || n.length) ? {
			socket: e,
			states: t,
			objects: n
		} : null, e && s.length && this.#h(e, s), e && c.length && this.#g(e, c), this.#y();
	}
	#m(e, t, n) {
		return this.#s?.socket === e && this.#s[t].includes(n);
	}
	#h(e, t) {
		e.subscribeState(t, this.#l).catch((e) => console.warn(`<${this.localName}>: cannot subscribe ${t.join(", ")}: ${e}`));
		for (let n of t) e.getState(n).then((t) => {
			this.#m(e, "states", n) && this.states[n] === void 0 && (this.states[n] = t || null, this.#y());
		}).catch(() => {}), e.getObject(n).then((t) => {
			this.#m(e, "states", n) && !this.#m(e, "objects", n) && (this.objects[n] = t || null, this.#y());
		}).catch(() => {});
	}
	#g(e, t) {
		e.subscribeObject(t, this.#u).catch((e) => console.warn(`<${this.localName}>: cannot subscribe the objects ${t.join(", ")}: ${e}`));
		for (let n of t) e.getObject(n).then((t) => {
			this.#m(e, "objects", n) && (this.objects[n] = t || null, this.#p());
		}).catch(() => {});
	}
	#_(e, t) {
		e.unsubscribeObject(t, this.#u).catch(() => {});
	}
	#v() {
		if (this.#s) {
			let { socket: e, states: t, objects: n } = this.#s;
			t.length && e.unsubscribeState(t, this.#l), n.length && this.#_(e, n), this.#s = null;
		}
		this.states = {}, this.objects = {};
	}
	#y() {
		this.#c || (this.#c = !0, queueMicrotask(() => {
			this.#c = !1, this.isConnected && this.render();
		}));
	}
}, 
// src/speech.ts
nt = "__auto_local__", rt = () => window.speechSynthesis?.getVoices() || [], it = class {
	utterance;
	activity;
	generation = 0;
	async speak(e, t, n, r = "", i) {
		let a = window.speechSynthesis;
		if (!e.trim() || !a || typeof SpeechSynthesisUtterance > "u") return "unavailable";
		this.cancel();
		let o = ++this.generation, s = t.toLowerCase(), c = s.split("-")[0], l = () => {
			let e = rt();
			if (r) return e.find((e) => e.voiceURI === r || e.name === r);
			let t = e.filter((e) => e.localService === !0);
			return t.find((e) => e.lang.toLowerCase() === s) || t.find((e) => e.lang.toLowerCase().split("-")[0] === c);
		}, u = l();
		if (!u && typeof a.addEventListener == "function" && (await new Promise((e) => {
			let t = () => {
				clearTimeout(i), a.removeEventListener("voiceschanged", n), e();
			}, n = () => {
				l() && t();
			}, i = window.setTimeout(t, r ? 5e3 : 1500);
			a.addEventListener("voiceschanged", n), n();
		}), u = l()), o !== this.generation) return "cancelled";
		if (!u) return "unavailable";
		let d = new SpeechSynthesisUtterance(e);
		d.voice = u, d.lang = u.lang;
		let f = () => {
			o === this.generation && (this.utterance = void 0, this.activity = void 0, n(!1));
		};
		d.onend = f, d.onerror = (e) => {
			o === this.generation && (f(), i?.(e.error || "unknown"));
		}, this.utterance = d, this.activity = n, n(!0);
		try {
			return a.speak(d), "spoken";
		} catch {
			return f(), "unavailable";
		}
	}
	cancel() {
		++this.generation, this.utterance && (this.utterance.onend = null, this.utterance.onerror = null, this.utterance = void 0, this.activity?.(!1), this.activity = void 0, window.speechSynthesis?.cancel());
	}
}, 
// src/i18n.ts
n = {
	widgetName: "Wake word microphone",
	description: "Local voice input through ioBroker.voice",
	common: "Common",
	parakeetInstance: "Voice instance",
	autoStart: "Start microphone when loaded",
	activationMode: "Activation mode",
	wakeword: "Wake word",
	pushToTalk: "Push to talk",
	both: "Both",
	microphoneRecognition: "Microphone and recognition",
	activationSound: "Activation sound",
	completionSound: "Completion sound",
	microphoneDevice: "Microphone device ID (optional)",
	ringBuffer: "Ring buffer (ms)",
	stripWakeword: "Exclude wake word from sent audio",
	vadThreshold: "VAD threshold (0-1)",
	minSpeech: "Minimum speech (ms)",
	trailingSilence: "Trailing silence (ms)",
	noSpeechTimeout: "No-speech timeout (ms)",
	maxRecording: "Maximum recording (ms)",
	displayChat: "Display and chat",
	showText: "Show recognized text",
	showInterim: "Show interim text",
	showChat: "Show conversation",
	chatLimit: "Chat messages to keep",
	compact: "Compact view",
	interfaceLanguage: "Interface language",
	automatic: "Automatic",
	accentColor: "Accent color",
	processingOutput: "Text processing and output",
	textProcessor: "Text processor",
	none: "None",
	processorInstance: "Processor instance",
	speechOutput: "Speech output",
	speakReplies: "Speak processor replies",
	browserVoice: "Browser voice",
	piperOnAdapter: "Voice of the adapter",
	piperVoice: "Adapter voice",
	micOff: "Microphone off",
	initializing: "Initializing…",
	listening: "Waiting for wake word",
	activated: "Activated",
	recording: "Recording",
	processing: "Processing…",
	result: "Result",
	error: "Error",
	disableMic: "Disable microphone",
	enableMic: "Enable microphone",
	speak: "Speak",
	finishRecording: "Finish recording",
	editorDisabled: "Microphone disabled in editor",
	conversation: "Conversation",
	you: "You",
	pendingReply: "Processing reply…",
	emptyChat: "No recognized text yet",
	voice: "Voice",
	chooseVoice: "Choose voice",
	automaticLocal: "Automatic (local)",
	local: "local",
	remote: "remote",
	missingVoice: "Selected voice unavailable",
	noBrowserVoices: "No browser voices available",
	microphoneLevel: "Microphone level"
}, r = {
	widgetName: "Aktivierungswort-Mikrofon",
	description: "Lokale Spracheingabe über ioBroker.voice",
	common: "Allgemein",
	parakeetInstance: "Voice-Instanz",
	autoStart: "Mikrofon beim Laden aktivieren",
	activationMode: "Aktivierungsmodus",
	wakeword: "Aktivierungswort",
	pushToTalk: "Sprechtaste",
	both: "Beide",
	microphoneRecognition: "Mikrofon und Erkennung",
	activationSound: "Aktivierungston",
	completionSound: "Abschlusston",
	microphoneDevice: "Mikrofon-Geräte-ID (optional)",
	ringBuffer: "Ringpuffer (ms)",
	stripWakeword: "Aktivierungswort nicht übertragen",
	vadThreshold: "VAD-Schwelle (0-1)",
	minSpeech: "Minimale Sprachdauer (ms)",
	trailingSilence: "Stille nach Sprache (ms)",
	noSpeechTimeout: "Wartezeit nach Aktivierung (ms)",
	maxRecording: "Maximale Aufnahme (ms)",
	displayChat: "Anzeige und Chat",
	showText: "Erkannten Text anzeigen",
	showInterim: "Zwischenresultate anzeigen",
	showChat: "Chatverlauf anzeigen",
	chatLimit: "Nachrichten im Chat behalten",
	compact: "Kompakte Darstellung",
	interfaceLanguage: "Sprache der Oberfläche",
	automatic: "Automatisch",
	accentColor: "Akzentfarbe",
	processingOutput: "Textverarbeitung und Ausgabe",
	textProcessor: "Textverarbeitung",
	none: "Keine",
	processorInstance: "Instanz für Textverarbeitung",
	speechOutput: "Sprachausgabe",
	speakReplies: "Antworten vorlesen",
	browserVoice: "Browserstimme",
	piperOnAdapter: "Stimme des Adapters",
	piperVoice: "Adapterstimme",
	micOff: "Mikrofon aus",
	initializing: "Initialisierung…",
	listening: "Warte auf Aktivierungswort",
	activated: "Aktiviert",
	recording: "Aufnahme läuft",
	processing: "Verarbeitung…",
	result: "Ergebnis",
	error: "Fehler",
	disableMic: "Mikrofon deaktivieren",
	enableMic: "Mikrofon aktivieren",
	speak: "Sprechen",
	finishRecording: "Aufnahme beenden",
	editorDisabled: "Mikrofon im Editor deaktiviert",
	conversation: "Gesprächsverlauf",
	you: "Du",
	pendingReply: "Antwort wird verarbeitet…",
	emptyChat: "Noch keine erkannten Texte",
	voice: "Stimme",
	chooseVoice: "Stimme auswählen",
	automaticLocal: "Automatisch (lokal)",
	local: "lokal",
	remote: "remote",
	missingVoice: "Gewählte Stimme nicht verfügbar",
	noBrowserVoices: "Keine Browserstimmen verfügbar",
	microphoneLevel: "Mikrofonpegel"
}, st = {
	widgetName: "Микрофон с ключевым словом",
	description: "Локальный голосовой ввод через ioBroker.voice",
	common: "Общие",
	parakeetInstance: "Экземпляр voice",
	autoStart: "Включать микрофон при загрузке",
	activationMode: "Режим активации",
	wakeword: "Ключевое слово",
	pushToTalk: "Нажать и говорить",
	both: "Оба",
	microphoneRecognition: "Микрофон и распознавание",
	activationSound: "Звук активации",
	completionSound: "Звук завершения",
	microphoneDevice: "ID микрофона (необязательно)",
	ringBuffer: "Кольцевой буфер (мс)",
	stripWakeword: "Не передавать ключевое слово",
	vadThreshold: "Порог VAD (0-1)",
	minSpeech: "Мин. длительность речи (мс)",
	trailingSilence: "Тишина после речи (мс)",
	noSpeechTimeout: "Ожидание речи (мс)",
	maxRecording: "Макс. запись (мс)",
	displayChat: "Отображение и чат",
	showText: "Показывать распознанный текст",
	showInterim: "Показывать промежуточный текст",
	showChat: "Показывать беседу",
	chatLimit: "Хранить сообщений в чате",
	compact: "Компактный вид",
	interfaceLanguage: "Язык интерфейса",
	automatic: "Автоматически",
	accentColor: "Акцентный цвет",
	processingOutput: "Обработка и вывод текста",
	textProcessor: "Обработчик текста",
	none: "Нет",
	processorInstance: "Экземпляр обработчика",
	speechOutput: "Синтез речи",
	speakReplies: "Озвучивать ответы",
	browserVoice: "Голос браузера",
	piperOnAdapter: "Голос адаптера",
	piperVoice: "Голос из адаптера",
	micOff: "Микрофон выключен",
	initializing: "Инициализация…",
	listening: "Ожидание ключевого слова",
	activated: "Активировано",
	recording: "Запись",
	processing: "Обработка…",
	result: "Результат",
	error: "Ошибка",
	disableMic: "Выключить микрофон",
	enableMic: "Включить микрофон",
	speak: "Говорить",
	finishRecording: "Завершить запись",
	editorDisabled: "Микрофон отключён в редакторе",
	conversation: "Беседа",
	you: "Вы",
	pendingReply: "Обработка ответа…",
	emptyChat: "Распознанного текста пока нет",
	voice: "Голос",
	chooseVoice: "Выбрать голос",
	automaticLocal: "Автоматически (локально)",
	local: "локально",
	remote: "удалённо",
	missingVoice: "Выбранный голос недоступен",
	noBrowserVoices: "Голоса браузера недоступны",
	microphoneLevel: "Уровень микрофона"
}, ct = {
	widgetName: "Microfone com palavra de ativação",
	description: "Entrada de voz local via ioBroker.voice",
	common: "Comum",
	parakeetInstance: "Instância voice",
	autoStart: "Ativar microfone ao carregar",
	activationMode: "Modo de ativação",
	wakeword: "Palavra de ativação",
	pushToTalk: "Premir para falar",
	both: "Ambos",
	microphoneRecognition: "Microfone e reconhecimento",
	activationSound: "Som de ativação",
	completionSound: "Som de conclusão",
	microphoneDevice: "ID do microfone (opcional)",
	ringBuffer: "Buffer circular (ms)",
	stripWakeword: "Excluir palavra de ativação do áudio",
	vadThreshold: "Limiar VAD (0-1)",
	minSpeech: "Duração mínima da fala (ms)",
	trailingSilence: "Silêncio após fala (ms)",
	noSpeechTimeout: "Espera por fala (ms)",
	maxRecording: "Gravação máxima (ms)",
	displayChat: "Visualização e chat",
	showText: "Mostrar texto reconhecido",
	showInterim: "Mostrar resultados parciais",
	showChat: "Mostrar conversa",
	chatLimit: "Mensagens a manter no chat",
	compact: "Vista compacta",
	interfaceLanguage: "Idioma da interface",
	automatic: "Automático",
	accentColor: "Cor de destaque",
	processingOutput: "Processamento e saída de texto",
	textProcessor: "Processador de texto",
	none: "Nenhum",
	processorInstance: "Instância do processador",
	speechOutput: "Saída de voz",
	speakReplies: "Ler respostas em voz alta",
	browserVoice: "Voz do navegador",
	piperOnAdapter: "Voz do adaptador",
	piperVoice: "Voz no adaptador",
	micOff: "Microfone desligado",
	initializing: "A iniciar…",
	listening: "À espera da palavra de ativação",
	activated: "Ativado",
	recording: "A gravar",
	processing: "A processar…",
	result: "Resultado",
	error: "Erro",
	disableMic: "Desativar microfone",
	enableMic: "Ativar microfone",
	speak: "Falar",
	finishRecording: "Terminar gravação",
	editorDisabled: "Microfone desativado no editor",
	conversation: "Conversa",
	you: "Você",
	pendingReply: "A processar resposta…",
	emptyChat: "Ainda não há texto reconhecido",
	voice: "Voz",
	chooseVoice: "Escolher voz",
	automaticLocal: "Automático (local)",
	local: "local",
	remote: "remoto",
	missingVoice: "Voz selecionada indisponível",
	noBrowserVoices: "Sem vozes do navegador",
	microphoneLevel: "Nível do microfone"
}, lt = {
	widgetName: "Wekwoordmicrofoon",
	description: "Lokale spraakinvoer via ioBroker.voice",
	common: "Algemeen",
	parakeetInstance: "Voice-instantie",
	autoStart: "Microfoon inschakelen bij laden",
	activationMode: "Activeringsmodus",
	wakeword: "Wekwoord",
	pushToTalk: "Druk om te spreken",
	both: "Beide",
	microphoneRecognition: "Microfoon en herkenning",
	activationSound: "Activeringsgeluid",
	completionSound: "Voltooiingsgeluid",
	microphoneDevice: "Microfoonapparaat-ID (optioneel)",
	ringBuffer: "Ringbuffer (ms)",
	stripWakeword: "Wekwoord niet meesturen",
	vadThreshold: "VAD-drempel (0-1)",
	minSpeech: "Minimale spreekduur (ms)",
	trailingSilence: "Stilte na spraak (ms)",
	noSpeechTimeout: "Wachttijd op spraak (ms)",
	maxRecording: "Maximale opname (ms)",
	displayChat: "Weergave en chat",
	showText: "Herkende tekst tonen",
	showInterim: "Tussentijdse resultaten tonen",
	showChat: "Gesprek tonen",
	chatLimit: "Chatberichten bewaren",
	compact: "Compacte weergave",
	interfaceLanguage: "Interfacetaal",
	automatic: "Automatisch",
	accentColor: "Accentkleur",
	processingOutput: "Tekstverwerking en uitvoer",
	textProcessor: "Tekstverwerker",
	none: "Geen",
	processorInstance: "Verwerkerinstantie",
	speechOutput: "Spraakuitvoer",
	speakReplies: "Antwoorden voorlezen",
	browserVoice: "Browserstem",
	piperOnAdapter: "Stem van de adapter",
	piperVoice: "Adapterstem",
	micOff: "Microfoon uit",
	initializing: "Initialiseren…",
	listening: "Wachten op wekwoord",
	activated: "Geactiveerd",
	recording: "Opnemen",
	processing: "Verwerken…",
	result: "Resultaat",
	error: "Fout",
	disableMic: "Microfoon uitschakelen",
	enableMic: "Microfoon inschakelen",
	speak: "Spreken",
	finishRecording: "Opname beëindigen",
	editorDisabled: "Microfoon uitgeschakeld in editor",
	conversation: "Gesprek",
	you: "Jij",
	pendingReply: "Antwoord wordt verwerkt…",
	emptyChat: "Nog geen herkende tekst",
	voice: "Stem",
	chooseVoice: "Stem kiezen",
	automaticLocal: "Automatisch (lokaal)",
	local: "lokaal",
	remote: "extern",
	missingVoice: "Gekozen stem niet beschikbaar",
	noBrowserVoices: "Geen browserstemmen beschikbaar",
	microphoneLevel: "Microfoonniveau"
}, ut = {
	widgetName: "Microphone à mot d’activation",
	description: "Entrée vocale locale via ioBroker.voice",
	common: "Commun",
	parakeetInstance: "Instance voice",
	autoStart: "Activer le microphone au chargement",
	activationMode: "Mode d’activation",
	wakeword: "Mot d’activation",
	pushToTalk: "Appuyer pour parler",
	both: "Les deux",
	microphoneRecognition: "Microphone et reconnaissance",
	activationSound: "Son d’activation",
	completionSound: "Son de fin",
	microphoneDevice: "ID du microphone (facultatif)",
	ringBuffer: "Tampon circulaire (ms)",
	stripWakeword: "Exclure le mot d’activation de l’audio",
	vadThreshold: "Seuil VAD (0-1)",
	minSpeech: "Durée minimale de parole (ms)",
	trailingSilence: "Silence après parole (ms)",
	noSpeechTimeout: "Délai sans parole (ms)",
	maxRecording: "Enregistrement maximal (ms)",
	displayChat: "Affichage et discussion",
	showText: "Afficher le texte reconnu",
	showInterim: "Afficher les résultats partiels",
	showChat: "Afficher la conversation",
	chatLimit: "Messages à conserver",
	compact: "Vue compacte",
	interfaceLanguage: "Langue de l’interface",
	automatic: "Automatique",
	accentColor: "Couleur d’accent",
	processingOutput: "Traitement et sortie du texte",
	textProcessor: "Processeur de texte",
	none: "Aucun",
	processorInstance: "Instance du processeur",
	speechOutput: "Synthèse vocale",
	speakReplies: "Lire les réponses à voix haute",
	browserVoice: "Voix du navigateur",
	piperOnAdapter: "Voix de l’adaptateur",
	piperVoice: "Voix sur l’adaptateur",
	micOff: "Microphone désactivé",
	initializing: "Initialisation…",
	listening: "En attente du mot d’activation",
	activated: "Activé",
	recording: "Enregistrement",
	processing: "Traitement…",
	result: "Résultat",
	error: "Erreur",
	disableMic: "Désactiver le microphone",
	enableMic: "Activer le microphone",
	speak: "Parler",
	finishRecording: "Terminer l’enregistrement",
	editorDisabled: "Microphone désactivé dans l’éditeur",
	conversation: "Conversation",
	you: "Vous",
	pendingReply: "Traitement de la réponse…",
	emptyChat: "Aucun texte reconnu pour le moment",
	voice: "Voix",
	chooseVoice: "Choisir une voix",
	automaticLocal: "Automatique (locale)",
	local: "locale",
	remote: "distante",
	missingVoice: "Voix choisie indisponible",
	noBrowserVoices: "Aucune voix du navigateur disponible",
	microphoneLevel: "Niveau du microphone"
}, dt = {
	widgetName: "Microfono con parola di attivazione",
	description: "Input vocale locale tramite ioBroker.voice",
	common: "Comune",
	parakeetInstance: "Istanza voice",
	autoStart: "Attiva microfono al caricamento",
	activationMode: "Modalità di attivazione",
	wakeword: "Parola di attivazione",
	pushToTalk: "Premi per parlare",
	both: "Entrambi",
	microphoneRecognition: "Microfono e riconoscimento",
	activationSound: "Suono di attivazione",
	completionSound: "Suono di completamento",
	microphoneDevice: "ID microfono (facoltativo)",
	ringBuffer: "Buffer circolare (ms)",
	stripWakeword: "Escludi parola di attivazione dall’audio",
	vadThreshold: "Soglia VAD (0-1)",
	minSpeech: "Durata minima del parlato (ms)",
	trailingSilence: "Silenzio dopo il parlato (ms)",
	noSpeechTimeout: "Attesa del parlato (ms)",
	maxRecording: "Registrazione massima (ms)",
	displayChat: "Visualizzazione e chat",
	showText: "Mostra testo riconosciuto",
	showInterim: "Mostra risultati parziali",
	showChat: "Mostra conversazione",
	chatLimit: "Messaggi da conservare",
	compact: "Vista compatta",
	interfaceLanguage: "Lingua dell’interfaccia",
	automatic: "Automatico",
	accentColor: "Colore di accento",
	processingOutput: "Elaborazione e uscita del testo",
	textProcessor: "Elaboratore di testo",
	none: "Nessuno",
	processorInstance: "Istanza dell’elaboratore",
	speechOutput: "Sintesi vocale",
	speakReplies: "Leggi le risposte ad alta voce",
	browserVoice: "Voce del browser",
	piperOnAdapter: "Voce dell’adattatore",
	piperVoice: "Voce nell’adattatore",
	micOff: "Microfono spento",
	initializing: "Inizializzazione…",
	listening: "In attesa della parola di attivazione",
	activated: "Attivato",
	recording: "Registrazione",
	processing: "Elaborazione…",
	result: "Risultato",
	error: "Errore",
	disableMic: "Disattiva microfono",
	enableMic: "Attiva microfono",
	speak: "Parla",
	finishRecording: "Termina registrazione",
	editorDisabled: "Microfono disattivato nell’editor",
	conversation: "Conversazione",
	you: "Tu",
	pendingReply: "Elaborazione della risposta…",
	emptyChat: "Nessun testo riconosciuto",
	voice: "Voce",
	chooseVoice: "Scegli voce",
	automaticLocal: "Automatico (locale)",
	local: "locale",
	remote: "remota",
	missingVoice: "Voce selezionata non disponibile",
	noBrowserVoices: "Nessuna voce del browser disponibile",
	microphoneLevel: "Livello del microfono"
}, en = {
	widgetName: "Micrófono con palabra de activación",
	description: "Entrada de voz local mediante ioBroker.voice",
	common: "Común",
	parakeetInstance: "Instancia voice",
	autoStart: "Activar micrófono al cargar",
	activationMode: "Modo de activación",
	wakeword: "Palabra de activación",
	pushToTalk: "Pulsar para hablar",
	both: "Ambos",
	microphoneRecognition: "Micrófono y reconocimiento",
	activationSound: "Sonido de activación",
	completionSound: "Sonido de finalización",
	microphoneDevice: "ID del micrófono (opcional)",
	ringBuffer: "Búfer circular (ms)",
	stripWakeword: "Excluir la palabra de activación del audio",
	vadThreshold: "Umbral VAD (0-1)",
	minSpeech: "Duración mínima del habla (ms)",
	trailingSilence: "Silencio tras el habla (ms)",
	noSpeechTimeout: "Espera de voz (ms)",
	maxRecording: "Grabación máxima (ms)",
	displayChat: "Pantalla y chat",
	showText: "Mostrar texto reconocido",
	showInterim: "Mostrar resultados parciales",
	showChat: "Mostrar conversación",
	chatLimit: "Mensajes que conservar",
	compact: "Vista compacta",
	interfaceLanguage: "Idioma de la interfaz",
	automatic: "Automático",
	accentColor: "Color de acento",
	processingOutput: "Procesamiento y salida de texto",
	textProcessor: "Procesador de texto",
	none: "Ninguno",
	processorInstance: "Instancia del procesador",
	speechOutput: "Salida de voz",
	speakReplies: "Leer respuestas en voz alta",
	browserVoice: "Voz del navegador",
	piperOnAdapter: "Voz del adaptador",
	piperVoice: "Voz en el adaptador",
	micOff: "Micrófono apagado",
	initializing: "Inicializando…",
	listening: "Esperando palabra de activación",
	activated: "Activado",
	recording: "Grabando",
	processing: "Procesando…",
	result: "Resultado",
	error: "Error",
	disableMic: "Desactivar micrófono",
	enableMic: "Activar micrófono",
	speak: "Hablar",
	finishRecording: "Terminar grabación",
	editorDisabled: "Micrófono desactivado en el editor",
	conversation: "Conversación",
	you: "Tú",
	pendingReply: "Procesando respuesta…",
	emptyChat: "Aún no hay texto reconocido",
	voice: "Voz",
	chooseVoice: "Elegir voz",
	automaticLocal: "Automático (local)",
	local: "local",
	remote: "remota",
	missingVoice: "Voz seleccionada no disponible",
	noBrowserVoices: "No hay voces del navegador",
	microphoneLevel: "Nivel del micrófono"
}, tn = {
	widgetName: "Mikrofon ze słowem aktywacyjnym",
	description: "Lokalne wprowadzanie głosowe przez ioBroker.voice",
	common: "Ogólne",
	parakeetInstance: "Instancja voice",
	autoStart: "Włącz mikrofon przy ładowaniu",
	activationMode: "Tryb aktywacji",
	wakeword: "Słowo aktywacyjne",
	pushToTalk: "Naciśnij i mów",
	both: "Oba",
	microphoneRecognition: "Mikrofon i rozpoznawanie",
	activationSound: "Dźwięk aktywacji",
	completionSound: "Dźwięk zakończenia",
	microphoneDevice: "ID mikrofonu (opcjonalnie)",
	ringBuffer: "Bufor pierścieniowy (ms)",
	stripWakeword: "Nie wysyłaj słowa aktywacyjnego",
	vadThreshold: "Próg VAD (0-1)",
	minSpeech: "Min. czas mowy (ms)",
	trailingSilence: "Cisza po mowie (ms)",
	noSpeechTimeout: "Oczekiwanie na mowę (ms)",
	maxRecording: "Maks. nagranie (ms)",
	displayChat: "Wyświetlanie i czat",
	showText: "Pokaż rozpoznany tekst",
	showInterim: "Pokaż wyniki częściowe",
	showChat: "Pokaż rozmowę",
	chatLimit: "Zachowaj wiadomości czatu",
	compact: "Widok kompaktowy",
	interfaceLanguage: "Język interfejsu",
	automatic: "Automatycznie",
	accentColor: "Kolor akcentu",
	processingOutput: "Przetwarzanie i wyjście tekstu",
	textProcessor: "Procesor tekstu",
	none: "Brak",
	processorInstance: "Instancja procesora",
	speechOutput: "Synteza mowy",
	speakReplies: "Odczytuj odpowiedzi",
	browserVoice: "Głos przeglądarki",
	piperOnAdapter: "Głos adaptera",
	piperVoice: "Głos w adapterze",
	micOff: "Mikrofon wyłączony",
	initializing: "Inicjalizacja…",
	listening: "Oczekiwanie na słowo aktywacyjne",
	activated: "Aktywowano",
	recording: "Nagrywanie",
	processing: "Przetwarzanie…",
	result: "Wynik",
	error: "Błąd",
	disableMic: "Wyłącz mikrofon",
	enableMic: "Włącz mikrofon",
	speak: "Mów",
	finishRecording: "Zakończ nagrywanie",
	editorDisabled: "Mikrofon wyłączony w edytorze",
	conversation: "Rozmowa",
	you: "Ty",
	pendingReply: "Przetwarzanie odpowiedzi…",
	emptyChat: "Brak rozpoznanego tekstu",
	voice: "Głos",
	chooseVoice: "Wybierz głos",
	automaticLocal: "Automatycznie (lokalnie)",
	local: "lokalnie",
	remote: "zdalnie",
	missingVoice: "Wybrany głos niedostępny",
	noBrowserVoices: "Brak głosów przeglądarki",
	microphoneLevel: "Poziom mikrofonu"
}, nn = {
	widgetName: "Мікрофон із ключовим словом",
	description: "Локальне голосове введення через ioBroker.voice",
	common: "Загальні",
	parakeetInstance: "Екземпляр voice",
	autoStart: "Вмикати мікрофон під час завантаження",
	activationMode: "Режим активації",
	wakeword: "Ключове слово",
	pushToTalk: "Натиснути й говорити",
	both: "Обидва",
	microphoneRecognition: "Мікрофон і розпізнавання",
	activationSound: "Звук активації",
	completionSound: "Звук завершення",
	microphoneDevice: "ID мікрофона (необов’язково)",
	ringBuffer: "Кільцевий буфер (мс)",
	stripWakeword: "Не передавати ключове слово",
	vadThreshold: "Поріг VAD (0-1)",
	minSpeech: "Мін. тривалість мовлення (мс)",
	trailingSilence: "Тиша після мовлення (мс)",
	noSpeechTimeout: "Очікування мовлення (мс)",
	maxRecording: "Макс. запис (мс)",
	displayChat: "Відображення та чат",
	showText: "Показувати розпізнаний текст",
	showInterim: "Показувати проміжний текст",
	showChat: "Показувати розмову",
	chatLimit: "Зберігати повідомлень у чаті",
	compact: "Компактний вигляд",
	interfaceLanguage: "Мова інтерфейсу",
	automatic: "Автоматично",
	accentColor: "Колір акценту",
	processingOutput: "Обробка та виведення тексту",
	textProcessor: "Обробник тексту",
	none: "Немає",
	processorInstance: "Екземпляр обробника",
	speechOutput: "Синтез мовлення",
	speakReplies: "Озвучувати відповіді",
	browserVoice: "Голос браузера",
	piperOnAdapter: "Голос адаптера",
	piperVoice: "Голос з адаптера",
	micOff: "Мікрофон вимкнено",
	initializing: "Ініціалізація…",
	listening: "Очікування ключового слова",
	activated: "Активовано",
	recording: "Запис",
	processing: "Обробка…",
	result: "Результат",
	error: "Помилка",
	disableMic: "Вимкнути мікрофон",
	enableMic: "Увімкнути мікрофон",
	speak: "Говорити",
	finishRecording: "Завершити запис",
	editorDisabled: "Мікрофон вимкнено в редакторі",
	conversation: "Розмова",
	you: "Ви",
	pendingReply: "Обробка відповіді…",
	emptyChat: "Розпізнаного тексту ще немає",
	voice: "Голос",
	chooseVoice: "Вибрати голос",
	automaticLocal: "Автоматично (локально)",
	local: "локально",
	remote: "віддалено",
	missingVoice: "Обраний голос недоступний",
	noBrowserVoices: "Голоси браузера недоступні",
	microphoneLevel: "Рівень мікрофона"
}, rn = {
	widgetName: "唤醒词麦克风",
	description: "通过 ioBroker.voice 进行本地语音输入",
	common: "通用",
	parakeetInstance: "Voice 实例",
	autoStart: "加载时启用麦克风",
	activationMode: "激活模式",
	wakeword: "唤醒词",
	pushToTalk: "按住说话",
	both: "两者",
	microphoneRecognition: "麦克风与识别",
	activationSound: "激活提示音",
	completionSound: "完成提示音",
	microphoneDevice: "麦克风设备 ID（可选）",
	ringBuffer: "环形缓冲区（毫秒）",
	stripWakeword: "发送音频时去除唤醒词",
	vadThreshold: "VAD 阈值（0-1）",
	minSpeech: "最短语音时长（毫秒）",
	trailingSilence: "语音后静音（毫秒）",
	noSpeechTimeout: "等待语音超时（毫秒）",
	maxRecording: "最长录音（毫秒）",
	displayChat: "显示与聊天",
	showText: "显示识别文本",
	showInterim: "显示中间结果",
	showChat: "显示对话",
	chatLimit: "保留聊天消息数",
	compact: "紧凑视图",
	interfaceLanguage: "界面语言",
	automatic: "自动",
	accentColor: "强调色",
	processingOutput: "文本处理与输出",
	textProcessor: "文本处理器",
	none: "无",
	processorInstance: "处理器实例",
	speechOutput: "语音输出",
	speakReplies: "朗读回复",
	browserVoice: "浏览器语音",
	piperOnAdapter: "适配器语音",
	piperVoice: "适配器的声音",
	micOff: "麦克风已关闭",
	initializing: "正在初始化…",
	listening: "等待唤醒词",
	activated: "已激活",
	recording: "正在录音",
	processing: "正在处理…",
	result: "结果",
	error: "错误",
	disableMic: "关闭麦克风",
	enableMic: "启用麦克风",
	speak: "说话",
	finishRecording: "结束录音",
	editorDisabled: "编辑器中已禁用麦克风",
	conversation: "对话",
	you: "你",
	pendingReply: "正在处理回复…",
	emptyChat: "暂无识别文本",
	voice: "语音",
	chooseVoice: "选择语音",
	automaticLocal: "自动（本地）",
	local: "本地",
	remote: "远程",
	missingVoice: "所选语音不可用",
	noBrowserVoices: "没有可用的浏览器语音",
	microphoneLevel: "麦克风音量"
}, an = {
	en: "English",
	de: "Deutsch",
	ru: "Русский",
	pt: "Português",
	nl: "Nederlands",
	fr: "Français",
	it: "Italiano",
	es: "Español",
	pl: "Polski",
	uk: "Українська",
	"zh-cn": "简体中文"
}, on = {
	en: n,
	de: r,
	ru: st,
	pt: ct,
	nl: lt,
	fr: ut,
	it: dt,
	es: en,
	pl: tn,
	uk: nn,
	"zh-cn": rn
};
function sn(e, t) {
	return on[t][e];
}
// src/WakewordView.tsx
var cn = "M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3m5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72z", ln = "M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.61-.22l-2.39.96a7.2 7.2 0 0 0-1.63-.94l-.36-2.54a.49.49 0 0 0-.49-.42h-3.84a.49.49 0 0 0-.49.42l-.36 2.54c-.59.23-1.13.54-1.63.94l-2.39-.96a.5.5 0 0 0-.61.22L2.74 8.84a.5.5 0 0 0 .12.64l2.03 1.58a6.8 6.8 0 0 0 0 1.88l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.12.21.37.3.61.22l2.39-.96c.5.39 1.04.7 1.63.94l.36 2.54c.04.24.25.42.49.42h3.84c.24 0 .45-.18.49-.42l.36-2.54c.59-.23 1.13-.54 1.63-.94l2.39.96c.24.09.49 0 .61-.22l1.92-3.32a.5.5 0 0 0-.12-.64L19.14 12.94zM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z", un = {
	disabled: "micOff",
	initializing: "initializing",
	listening: "listening",
	activated: "activated",
	recording: "recording",
	processing: "processing",
	result: "result",
	error: "error"
}, dn = e(function({ language: e, voiceURI: t, onChange: n }) {
	let [r, i] = a(rt);
	at(() => {
		let e = window.speechSynthesis;
		if (!e) return;
		let t = () => i(rt());
		return t(), e.addEventListener("voiceschanged", t), () => e.removeEventListener("voiceschanged", t);
	}, []);
	let c = (t) => sn(t, e), l = r.some((e) => e.voiceURI === t);
	return /* @__PURE__ */ s("label", {
		part: "voice-picker",
		className: "voice-picker",
		children: [
			c("voice"),
			/* @__PURE__ */ s("select", {
				"aria-label": c("voice"),
				value: t,
				onChange: (e) => n(e.target.value),
				children: [
					/* @__PURE__ */ o("option", {
						value: nt,
						children: c("automaticLocal")
					}),
					t !== "__auto_local__" && !l ? /* @__PURE__ */ o("option", {
						value: t,
						disabled: !0,
						children: c("missingVoice")
					}) : null,
					r.map((e) => /* @__PURE__ */ s("option", {
						value: e.voiceURI,
						children: [
							e.name,
							" (",
							e.localService === !0 ? c("local") : c("remote"),
							") — ",
							e.lang
						]
					}, e.voiceURI))
				]
			}),
			r.length ? null : /* @__PURE__ */ o("small", { children: c("noBrowserVoices") })
		]
	});
}), er = e(function({ messages: e, language: t, maxMessages: n }) {
	let r = i(null), a = i(null), c = () => {
		r.current && (r.current.scrollTop = r.current.scrollHeight);
	};
	ot(c, [e, n]), ot(() => {
		if (!r.current || !a.current || typeof ResizeObserver > "u") return;
		let e = new ResizeObserver(c);
		e.observe(r.current), e.observe(a.current);
		let t = r.current.getRootNode(), n = t instanceof ShadowRoot ? t.host.closest(".vis-widget") : null, i = n ? new MutationObserver(c) : null;
		return n && i && i.observe(n, {
			attributes: !0,
			attributeFilter: ["style", "class"]
		}), () => {
			e.disconnect(), i?.disconnect();
		};
	}, []);
	let l = (e) => sn(e, t);
	return /* @__PURE__ */ o("section", {
		part: "chat",
		className: "chat",
		"aria-label": l("conversation"),
		role: "log",
		ref: r,
		children: /* @__PURE__ */ o("div", {
			className: "chat-content",
			ref: a,
			children: e.length ? e.slice(-n).map((e) => /* @__PURE__ */ s("div", {
				part: e.role === "user" ? "chat-user" : "chat-reply",
				className: `chat-entry ${e.role} ${e.status || ""}`,
				children: [/* @__PURE__ */ o("span", {
					className: "chat-source",
					children: e.role === "user" ? l("you") : e.source || ""
				}), /* @__PURE__ */ o("p", { children: e.status === "pending" ? l("pendingReply") : e.text })]
			}, e.id)) : /* @__PURE__ */ o("p", {
				className: "chat-empty",
				children: l("emptyChat")
			})
		})
	});
});
function tr(e) {
	let { snapshot: t } = e, n = (t) => sn(t, e.language), r = t.enabled;
	return /* @__PURE__ */ s("div", {
		part: "content",
		className: `wakeword ${e.compact ? "compact" : ""} ${e.showChat ? "with-chat" : ""}`,
		style: { ...e.accentColor ? { "--wake-accent": e.accentColor } : {} },
		children: [
			/* @__PURE__ */ s("div", {
				className: "top",
				children: [
					/* @__PURE__ */ o("button", {
						type: "button",
						part: "microphone",
						className: `mic ${r ? "on" : ""}`,
						"aria-pressed": r,
						"aria-label": n(r ? "disableMic" : "enableMic"),
						title: n(r ? "disableMic" : "enableMic"),
						disabled: e.editMode || t.phase === "initializing",
						onClick: e.onToggle,
						children: /* @__PURE__ */ o("svg", {
							viewBox: "0 0 24 24",
							"aria-hidden": "true",
							children: /* @__PURE__ */ o("path", { d: cn })
						})
					}),
					/* @__PURE__ */ s("div", {
						part: "status",
						className: "status",
						children: [/* @__PURE__ */ o("strong", { children: e.editMode ? n("editorDisabled") : n(un[t.phase]) }), t.wakeword && !e.compact ? /* @__PURE__ */ o("small", { children: t.wakeword }) : null]
					}),
					!e.editMode && e.speechEnabled ? /* @__PURE__ */ s("details", {
						className: "voice-settings",
						children: [/* @__PURE__ */ o("summary", {
							part: "settings-button",
							"aria-label": n("chooseVoice"),
							title: n("chooseVoice"),
							children: /* @__PURE__ */ o("svg", {
								viewBox: "0 0 24 24",
								"aria-hidden": "true",
								children: /* @__PURE__ */ o("path", { d: ln })
							})
						}), /* @__PURE__ */ o("div", {
							part: "settings-panel",
							className: "voice-panel",
							children: /* @__PURE__ */ o(dn, {
								language: e.language,
								voiceURI: e.voiceURI,
								onChange: e.onVoiceChange
							})
						})]
					}) : null
				]
			}),
			/* @__PURE__ */ o("div", {
				part: "meter",
				className: "meter",
				role: "meter",
				"aria-label": n("microphoneLevel"),
				"aria-valuenow": Math.round(t.level * 100),
				"aria-valuemin": 0,
				"aria-valuemax": 100,
				children: /* @__PURE__ */ o("span", { style: { width: `${Math.round(t.level * 100)}%` } })
			}),
			e.showText && t.text && !e.compact && (!e.showChat || t.phase !== "result") ? /* @__PURE__ */ o("p", {
				part: "transcript",
				className: "text",
				children: t.text
			}) : null,
			t.error && !e.compact ? /* @__PURE__ */ o("p", {
				className: "error",
				role: "alert",
				children: t.error
			}) : null,
			e.showChat ? /* @__PURE__ */ o(er, {
				messages: t.chat,
				language: e.language,
				maxMessages: e.maxChatMessages
			}) : null,
			(e.mode === "ptt" || e.mode === "combined") && !e.editMode ? /* @__PURE__ */ s("div", {
				className: "actions",
				children: [/* @__PURE__ */ o("button", {
					type: "button",
					onClick: e.onPtt,
					disabled: t.phase === "initializing" || t.phase === "processing" || t.phase === "recording",
					children: n("speak")
				}), t.phase === "recording" ? /* @__PURE__ */ o("button", {
					type: "button",
					onClick: e.onStop,
					children: n("finishRecording")
				}) : null]
			}) : null
		]
	});
}
// src/audio.ts
var nr = 16e3, rr = class {
	maxSamples;
	chunks = [];
	count = 0;
	constructor(e) {
		this.maxSamples = e;
	}
	push(e) {
		for (this.chunks.push(e.slice()), this.count += e.length; this.count > this.maxSamples && this.chunks.length;) {
			let e = this.count - this.maxSamples, t = this.chunks[0];
			t.length <= e ? (this.chunks.shift(), this.count -= t.length) : (this.chunks[0] = t.slice(e), this.count -= e);
		}
	}
	snapshot() {
		let e = new Float32Array(this.count), t = 0;
		for (let n of this.chunks) e.set(n, t), t += n.length;
		return e;
	}
	clear() {
		this.chunks = [], this.count = 0;
	}
}, ir = class {
	options;
	elapsed = 0;
	speechMs = 0;
	silence = 0;
	constructor(e) {
		this.options = e;
	}
	push(e) {
		let t = e.length / nr * 1e3;
		return this.elapsed += t, function(e) {
			if (!e.length) return 0;
			let t = 0;
			for (let n of e) t += n * n;
			return Math.sqrt(t / e.length);
		}(e) >= this.options.threshold ? (this.speechMs += t, this.silence = 0) : this.speechMs >= this.options.minSpeechMs && (this.silence += t), this.elapsed >= this.options.maxRecordMs || this.speechMs >= this.options.minSpeechMs && this.silence >= this.options.silenceMs ? "done" : this.speechMs < this.options.minSpeechMs && this.elapsed >= this.options.noSpeechMs ? "no-speech" : "continue";
	}
}, 
// src/parakeet.ts
ar = class {
	call;
	onEvent;
	onFailure;
	id = "";
	seq = 0;
	queue = [];
	queuedSamples = 0;
	timer;
	busy = !1;
	stopping = !1;
	stopSent = !1;
	finished = !1;
	lastCall = 0;
	constructor(e, t, n) {
		this.call = e, this.onEvent = t, this.onFailure = n;
	}
	get sessionId() {
		return this.id;
	}
	async start() {
		let e = await this.request({ action: "start" });
		if (!e.id || e.sampleRate !== 16e3) throw Error("Invalid Parakeet live start response");
		this.id = e.id, this.timer = window.setInterval(() => void this.tick(), 200);
	}
	push(e) {
		!this.id || this.stopping || this.finished || (this.queue.push(e.slice()), this.queuedSamples += e.length, this.queuedSamples > 128e3 && this.fail(/* @__PURE__ */ Error("Audio connection is too slow")));
	}
	stop() {
		this.stopping = !0, this.tick();
	}
	async cancel() {
		this.finished = !0, this.timer && window.clearInterval(this.timer), this.queue = [], this.id && await this.request({
			action: "cancel",
			id: this.id
		}).catch(() => {});
	}
	async request(e) {
		let t;
		try {
			let n = await Promise.race([this.call(e), new Promise((e, n) => {
				t = setTimeout(() => n(/* @__PURE__ */ Error("Parakeet timeout")), 15e3);
			})]);
			if (!n || n.error) throw Error(n?.error || "Empty Parakeet response");
			return n;
		} finally {
			t && clearTimeout(t);
		}
	}
	async tick() {
		if (!this.id || this.busy || this.finished) return;
		let e;
		if (this.queue.length) {
			let t = new Float32Array(this.queuedSamples), n = 0;
			for (let e of this.queue) t.set(e, n), n += e.length;
			this.queue = [], this.queuedSamples = 0, e = {
				action: "audio",
				id: this.id,
				seq: ++this.seq,
				pcm: function(e) {
					let t = new Uint8Array(e.length * 2), n = new DataView(t.buffer);
					for (let t = 0; t < e.length; t++) {
						let r = Math.max(-1, Math.min(1, e[t]));
						n.setInt16(t * 2, Math.round(r < 0 ? r * 32768 : r * 32767), !0);
					}
					let r = "";
					for (let e = 0; e < t.length; e += 32768) r += String.fromCharCode(...t.subarray(e, e + 32768));
					return btoa(r);
				}(t)
			};
		} else this.stopping && !this.stopSent ? (this.stopSent = !0, e = {
			action: "stop",
			id: this.id,
			seq: ++this.seq
		}) : Date.now() - this.lastCall >= 400 && (e = {
			action: "poll",
			id: this.id
		});
		if (e) {
			this.busy = !0;
			try {
				let t = await this.request(e);
				this.lastCall = Date.now();
				for (let e of t.events || []) if (this.onEvent(e), e.type === "done" && (this.finished = !0, this.timer && clearInterval(this.timer)), e.type === "error") throw Error(e.message || "Parakeet error");
			} catch (e) {
				this.fail(e);
			} finally {
				this.busy = !1;
			}
		}
	}
	fail(e) {
		this.finished || (this.finished = !0, this.timer && clearInterval(this.timer), this.onFailure(e), this.id && this.request({
			action: "cancel",
			id: this.id
		}).catch(() => {}));
	}
}, 
// node_modules/onnxruntime-web/dist/ort.wasm.min.mjs
or = Object.defineProperty, sr = Object.getOwnPropertyDescriptor, cr = Object.getOwnPropertyNames, lr = Object.prototype.hasOwnProperty, ur = ((e) => typeof c < "u" ? c : typeof Proxy < "u" ? new Proxy(e, { get: (e, t) => (typeof c < "u" ? c : e)[t] }) : e)(function(e) {
	if (typeof c < "u") return c.apply(this, arguments);
	throw Error("Dynamic require of \"" + e + "\" is not supported");
}), S = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (e) {
		throw n = [e], e;
	}
}, dr = (e, t) => {
	for (var n in t) or(e, n, {
		get: t[n],
		enumerable: !0
	});
}, ei = (e, t, n, r) => {
	if (t && typeof t == "object" || typeof t == "function") for (let i of cr(t)) !lr.call(e, i) && i !== n && or(e, i, {
		get: () => t[i],
		enumerable: !(r = sr(t, i)) || r.enumerable
	});
	return e;
}, ti = (e) => ei(or({}, "__esModule", { value: !0 }), e), C, w, ni, ri, ii, ai, oi, si = S(() => {
	C = /* @__PURE__ */ new Map(), w = [], ni = /* @__PURE__ */ new WeakMap(), ri = (e, t, n) => {
		if (t && typeof t.init == "function" && typeof t.createInferenceSessionHandler == "function") {
			let r = C.get(e);
			if (r === void 0) C.set(e, {
				backend: t,
				priority: n
			});
			else {
				if (r.priority > n) return;
				if (r.priority === n && r.backend !== t) throw Error(`cannot register backend "${e}" using priority ${n}`);
			}
			if (n >= 0) {
				let t = w.indexOf(e);
				t !== -1 && w.splice(t, 1);
				for (let t = 0; t < w.length; t++) if (C.get(w[t]).priority <= n) {
					w.splice(t, 0, e);
					return;
				}
				w.push(e);
			}
		} else throw TypeError("not a valid backend");
	}, ii = async (e) => {
		let t = C.get(e);
		if (!t) return "backend not found.";
		if (t.initialized) return t.backend;
		if (t.aborted) return t.error;
		{
			let n = !!t.initPromise;
			try {
				if (!n) {
					let n = t.backend, r = ni.get(n);
					t.initPromise = r ? r.then(async () => n.init(e), async () => n.init(e)) : n.init(e), ni.set(n, t.initPromise);
				}
				return await t.initPromise, t.initialized = !0, t.backend;
			} catch (e) {
				return n || (t.error = `${e}`, t.aborted = !0), t.error;
			} finally {
				delete t.initPromise;
			}
		}
	}, ai = async (e) => {
		let t = e.executionProviders || [], n = t.map((e) => typeof e == "string" ? e : e.name), r = n.length === 0 ? w : n, i, a = [], o = /* @__PURE__ */ new Set();
		for (let e of r) {
			let t = await ii(e);
			typeof t == "string" ? a.push({
				name: e,
				err: t
			}) : (i ||= t) === t && o.add(e);
		}
		if (!i) throw Error(`no available backend found. ERR: ${a.map((e) => `[${e.name}] ${e.err}`).join(", ")}`);
		for (let { name: e, err: t } of a) n.includes(e) && console.warn(`removing requested execution provider "${e}" from session options because it is not available: ${t}`);
		let s = t.filter((e) => o.has(typeof e == "string" ? e : e.name));
		return [i, new Proxy(e, { get: (e, t) => t === "executionProviders" ? s : Reflect.get(e, t) })];
	}, oi = async () => {
		let e = [];
		for (let t of w) {
			if (typeof C.get(t).backend.createLoraAdapterHandler != "function") continue;
			let n = await ii(t);
			if (typeof n != "string") return n;
			e.push({
				name: t,
				err: n
			});
		}
		let t = e.length === 0 ? "" : ` ERR: ${e.map((e) => `[${e.name}] ${e.err}`).join(", ")}`;
		throw Error(`no available backend supports LoRA adapters.${t}`);
	};
}), ci = S(() => {
	si();
}), li, ui = S(() => {
	li = "1.31.1";
}), di, T, ea = S(() => {
	ui(), di = "warning", T = {
		wasm: {},
		webgl: {},
		webgpu: {},
		versions: { common: li },
		set logLevel(e) {
			if (e !== void 0) {
				if (typeof e != "string" || [
					"verbose",
					"info",
					"warning",
					"error",
					"fatal"
				].indexOf(e) === -1) throw Error(`Unsupported logging level: ${e}`);
				di = e;
			}
		},
		get logLevel() {
			return di;
		}
	}, Object.defineProperty(T, "logLevel", { enumerable: !0 });
}), E, ta = S(() => {
	ea(), E = T;
}), na, ra, D, O, k, A, ia = S(() => {
	ea(), na = (e, t) => {
		(typeof T.trace > "u" ? !T.wasm.trace : !T.trace) || console.timeStamp(`${e}::ORT::${t}`);
	}, ra = (e, t) => {
		let n = (/* @__PURE__ */ Error()).stack?.split(/\r\n|\r|\n/g) || [], r = !1;
		for (let i = 0; i < n.length; i++) {
			if (r && !n[i].includes("TRACE_FUNC")) {
				let r = `FUNC_${e}::${n[i].trim().split(" ")[1]}`;
				t && (r += `::${t}`), na("CPU", r);
				return;
			}
			n[i].includes("TRACE_FUNC") && (r = !0);
		}
	}, D = (e) => {
		(typeof T.trace > "u" ? !T.wasm.trace : !T.trace) || ra("BEGIN", e);
	}, O = (e) => {
		(typeof T.trace > "u" ? !T.wasm.trace : !T.trace) || ra("END", e);
	}, k = (e) => {
		(typeof T.trace > "u" ? !T.wasm.trace : !T.trace) || console.time(`ORT::${e}`);
	}, A = (e) => {
		(typeof T.trace > "u" ? !T.wasm.trace : !T.trace) || console.timeEnd(`ORT::${e}`);
	};
}), aa, oa = S(() => {
	si(), ia(), aa = class e {
		constructor(e, t) {
			this.backend = e, this.handler = t;
		}
		static async create(t) {
			if (D(), typeof t != "string" && !(t instanceof Uint8Array)) throw TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");
			let n = await oi(), r = await n.createLoraAdapterHandler(t);
			return O(), new e(n, r);
		}
		async release() {
			return this.handler.dispose();
		}
	};
}), sa, ca, la = S(() => {
	sa = (e, t) => {
		let n = typeof document < "u" ? document.createElement("canvas") : new OffscreenCanvas(1, 1);
		n.width = e.dims[3], n.height = e.dims[2];
		let r = n.getContext("2d");
		if (r != null) {
			let i, a;
			t?.tensorLayout !== void 0 && t.tensorLayout === "NHWC" ? (i = e.dims[2], a = e.dims[3]) : (i = e.dims[3], a = e.dims[2]);
			let o = t?.format === void 0 ? "RGB" : t.format, s = t?.norm, c, l;
			s === void 0 || s.mean === void 0 ? c = [
				255,
				255,
				255,
				255
			] : typeof s.mean == "number" ? c = [
				s.mean,
				s.mean,
				s.mean,
				s.mean
			] : (c = [
				s.mean[0],
				s.mean[1],
				s.mean[2],
				0
			], s.mean[3] !== void 0 && (c[3] = s.mean[3])), s === void 0 || s.bias === void 0 ? l = [
				0,
				0,
				0,
				0
			] : typeof s.bias == "number" ? l = [
				s.bias,
				s.bias,
				s.bias,
				s.bias
			] : (l = [
				s.bias[0],
				s.bias[1],
				s.bias[2],
				0
			], s.bias[3] !== void 0 && (l[3] = s.bias[3]));
			let u = a * i, d = 0, f = u, p = u * 2, m = -1;
			o === "RGBA" ? (d = 0, f = u, p = u * 2, m = u * 3) : o === "RGB" ? (d = 0, f = u, p = u * 2) : o === "RBG" && (d = 0, p = u, f = u * 2);
			for (let t = 0; t < a; t++) for (let n = 0; n < i; n++) {
				let i = (e.data[d++] - l[0]) * c[0], a = (e.data[f++] - l[1]) * c[1], o = (e.data[p++] - l[2]) * c[2], s = m === -1 ? 255 : (e.data[m++] - l[3]) * c[3];
				r.fillStyle = "rgba(" + i + "," + a + "," + o + "," + s + ")", r.fillRect(n, t, 1, 1);
			}
			if ("toDataURL" in n) return n.toDataURL();
			throw Error("toDataURL is not supported");
		}
		throw Error("Can not access image data");
	}, ca = (e, t) => {
		let n = typeof document < "u" ? document.createElement("canvas").getContext("2d") : new OffscreenCanvas(1, 1).getContext("2d"), r;
		if (n != null) {
			let i, a, o;
			t?.tensorLayout !== void 0 && t.tensorLayout === "NHWC" ? (i = e.dims[2], a = e.dims[1], o = e.dims[3]) : (i = e.dims[3], a = e.dims[2], o = e.dims[1]);
			let s = t !== void 0 && t.format !== void 0 ? t.format : "RGB", c = t?.norm, l, u;
			c === void 0 || c.mean === void 0 ? l = [
				255,
				255,
				255,
				255
			] : typeof c.mean == "number" ? l = [
				c.mean,
				c.mean,
				c.mean,
				c.mean
			] : (l = [
				c.mean[0],
				c.mean[1],
				c.mean[2],
				255
			], c.mean[3] !== void 0 && (l[3] = c.mean[3])), c === void 0 || c.bias === void 0 ? u = [
				0,
				0,
				0,
				0
			] : typeof c.bias == "number" ? u = [
				c.bias,
				c.bias,
				c.bias,
				c.bias
			] : (u = [
				c.bias[0],
				c.bias[1],
				c.bias[2],
				0
			], c.bias[3] !== void 0 && (u[3] = c.bias[3]));
			let d = a * i;
			if (t !== void 0 && (t.format !== void 0 && o === 4 && t.format !== "RGBA" || o === 3 && t.format !== "RGB" && t.format !== "BGR")) throw Error("Tensor format doesn't match input tensor dims");
			let f = 0, p = 1, m = 2, h = 3, g = 0, _ = d, v = d * 2, y = -1;
			s === "RGBA" ? (g = 0, _ = d, v = d * 2, y = d * 3) : s === "RGB" ? (g = 0, _ = d, v = d * 2) : s === "RBG" && (g = 0, v = d, _ = d * 2), r = n.createImageData(i, a);
			for (let t = 0; t < a * i; f += 4, p += 4, m += 4, h += 4, t++) r.data[f] = (e.data[g++] - u[0]) * l[0], r.data[p] = (e.data[_++] - u[1]) * l[1], r.data[m] = (e.data[v++] - u[2]) * l[2], r.data[h] = y === -1 ? 255 : (e.data[y++] - u[3]) * l[3];
		} else throw Error("Can not access image data");
		return r;
	};
}), ua, da, eo, to, no, ro, io = S(() => {
	ts(), ua = (e, t) => {
		if (e === void 0) throw Error("Image buffer must be defined");
		if (t.height === void 0 || t.width === void 0) throw Error("Image height and width must be defined");
		if (t.tensorLayout === "NHWC") throw Error("NHWC Tensor layout is not supported yet");
		let { height: n, width: r } = t, i = t.norm ?? {
			mean: 255,
			bias: 0
		}, a, o;
		a = typeof i.mean == "number" ? [
			i.mean,
			i.mean,
			i.mean,
			i.mean
		] : [
			i.mean[0],
			i.mean[1],
			i.mean[2],
			i.mean[3] ?? 255
		], o = typeof i.bias == "number" ? [
			i.bias,
			i.bias,
			i.bias,
			i.bias
		] : [
			i.bias[0],
			i.bias[1],
			i.bias[2],
			i.bias[3] ?? 0
		];
		let s = t.format === void 0 ? "RGBA" : t.format, c = t.tensorFormat !== void 0 && t.tensorFormat !== void 0 ? t.tensorFormat : "RGB", l = n * r, u = new Float32Array(c === "RGBA" ? l * 4 : l * 3), d = 4, f = 0, p = 1, m = 2, h = 3, g = 0, _ = l, v = l * 2, y = -1;
		s === "RGB" && (d = 3, f = 0, p = 1, m = 2, h = -1), c === "RGBA" ? y = l * 3 : c === "RBG" ? (g = 0, v = l, _ = l * 2) : c === "BGR" && (v = 0, _ = l, g = l * 2);
		for (let t = 0; t < l; t++, f += d, m += d, p += d, h += d) u[g++] = (e[f] + o[0]) / a[0], u[_++] = (e[p] + o[1]) / a[1], u[v++] = (e[m] + o[2]) / a[2], y !== -1 && h !== -1 && (u[y++] = (e[h] + o[3]) / a[3]);
		return c === "RGBA" ? new M("float32", u, [
			1,
			4,
			n,
			r
		]) : new M("float32", u, [
			1,
			3,
			n,
			r
		]);
	}, da = async (e, t) => {
		let n = typeof HTMLImageElement < "u" && e instanceof HTMLImageElement, r = typeof ImageData < "u" && e instanceof ImageData, i = typeof ImageBitmap < "u" && e instanceof ImageBitmap, a = typeof e == "string", o, s = t ?? {}, c = () => {
			if (typeof document < "u") return document.createElement("canvas");
			if (typeof OffscreenCanvas < "u") return new OffscreenCanvas(1, 1);
			throw Error("Canvas is not supported");
		}, l = (e) => typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || e instanceof OffscreenCanvas ? e.getContext("2d") : null;
		if (n) {
			let n = c();
			n.width = e.width, n.height = e.height;
			let r = l(n);
			if (r != null) {
				let n = e.height, i = e.width;
				if (t !== void 0 && t.resizedHeight !== void 0 && t.resizedWidth !== void 0 && (n = t.resizedHeight, i = t.resizedWidth), t !== void 0) {
					if (s = t, t.tensorFormat !== void 0) throw Error("Image input config format must be RGBA for HTMLImageElement");
					s.tensorFormat = "RGBA", s.height = n, s.width = i;
				} else s.tensorFormat = "RGBA", s.height = n, s.width = i;
				r.drawImage(e, 0, 0), o = r.getImageData(0, 0, i, n).data;
			} else throw Error("Can not access image data");
		} else if (r) {
			let n, r;
			if (t !== void 0 && t.resizedWidth !== void 0 && t.resizedHeight !== void 0 ? (n = t.resizedHeight, r = t.resizedWidth) : (n = e.height, r = e.width), t !== void 0 && (s = t), s.format = "RGBA", s.height = n, s.width = r, t !== void 0) {
				let t = c();
				t.width = r, t.height = n;
				let i = l(t);
				if (i != null) i.putImageData(e, 0, 0), o = i.getImageData(0, 0, r, n).data;
				else throw Error("Can not access image data");
			} else o = e.data;
		} else if (i) {
			if (t === void 0) throw Error("Please provide image config with format for Imagebitmap");
			let n = c();
			n.width = e.width, n.height = e.height;
			let r = l(n);
			if (r != null) {
				let t = e.height, n = e.width;
				return r.drawImage(e, 0, 0, n, t), o = r.getImageData(0, 0, n, t).data, s.height = t, s.width = n, ua(o, s);
			}
			throw Error("Can not access image data");
		} else {
			if (a) return new Promise((t, n) => {
				let r = c(), i = l(r);
				if (!e || !i) return n();
				let a = new Image();
				a.crossOrigin = "Anonymous", a.src = e, a.onload = () => {
					r.width = a.width, r.height = a.height, i.drawImage(a, 0, 0, r.width, r.height);
					let e = i.getImageData(0, 0, r.width, r.height);
					s.height = r.height, s.width = r.width, t(ua(e.data, s));
				};
			});
			throw Error("Input data provided is not supported - aborted tensor creation");
		}
		if (o !== void 0) return ua(o, s);
		throw Error("Input data provided is not supported - aborted tensor creation");
	}, eo = (e, t) => {
		let { width: n, height: r, download: i, dispose: a } = t;
		return new M({
			location: "texture",
			type: "float32",
			texture: e,
			dims: [
				1,
				r,
				n,
				4
			],
			download: i,
			dispose: a
		});
	}, to = (e, t) => {
		let { dataType: n, dims: r, download: i, dispose: a } = t;
		return new M({
			location: "gpu-buffer",
			type: n ?? "float32",
			gpuBuffer: e,
			dims: r,
			download: i,
			dispose: a
		});
	}, no = (e, t) => {
		let { dataType: n, dims: r, download: i, dispose: a } = t;
		return new M({
			location: "ml-tensor",
			type: n ?? "float32",
			mlTensor: e,
			dims: r,
			download: i,
			dispose: a
		});
	}, ro = (e, t, n) => new M({
		location: "cpu-pinned",
		type: e,
		data: t,
		dims: n ?? [t.length]
	});
}), j, ao, oo, so, co = S(() => {
	j = /* @__PURE__ */ new Map([
		["float32", Float32Array],
		["uint8", Uint8Array],
		["int8", Int8Array],
		["uint16", Uint16Array],
		["int16", Int16Array],
		["int32", Int32Array],
		["bool", Uint8Array],
		["float64", Float64Array],
		["uint32", Uint32Array],
		["int4", Uint8Array],
		["uint4", Uint8Array]
	]), ao = /* @__PURE__ */ new Map([
		[Float32Array, "float32"],
		[Uint8Array, "uint8"],
		[Int8Array, "int8"],
		[Uint16Array, "uint16"],
		[Int16Array, "int16"],
		[Int32Array, "int32"],
		[Float64Array, "float64"],
		[Uint32Array, "uint32"]
	]), oo = !1, so = () => {
		if (!oo) {
			oo = !0;
			let e = typeof BigInt64Array < "u" && BigInt64Array.from, t = typeof BigUint64Array < "u" && BigUint64Array.from, n = globalThis.Float16Array, r = typeof n < "u" && n.from;
			e && (j.set("int64", BigInt64Array), ao.set(BigInt64Array, "int64")), t && (j.set("uint64", BigUint64Array), ao.set(BigUint64Array, "uint64")), r ? (j.set("float16", n), ao.set(n, "float16")) : j.set("float16", Uint16Array);
		}
	};
}), lo, uo, es = S(() => {
	ts(), lo = (e) => {
		let t = 1;
		for (let n = 0; n < e.length; n++) {
			let r = e[n];
			if (typeof r != "number" || !Number.isSafeInteger(r)) throw TypeError(`dims[${n}] must be an integer, got: ${r}`);
			if (r < 0) throw RangeError(`dims[${n}] must be a non-negative integer, got: ${r}`);
			t *= r;
		}
		return t;
	}, uo = (e, t) => {
		switch (e.location) {
			case "cpu": return new M(e.type, e.data, t);
			case "cpu-pinned": return new M({
				location: "cpu-pinned",
				data: e.data,
				type: e.type,
				dims: t
			});
			case "texture": return new M({
				location: "texture",
				texture: e.texture,
				type: e.type,
				dims: t
			});
			case "gpu-buffer": return new M({
				location: "gpu-buffer",
				gpuBuffer: e.gpuBuffer,
				type: e.type,
				dims: t
			});
			case "ml-tensor": return new M({
				location: "ml-tensor",
				mlTensor: e.mlTensor,
				type: e.type,
				dims: t
			});
			default: throw Error(`tensorReshape: tensor location ${e.location} is not supported`);
		}
	};
}), M, ts = S(() => {
	la(), io(), co(), es(), M = class {
		constructor(e, t, n) {
			so();
			let r, i;
			if (typeof e == "object" && "location" in e) switch (this.dataLocation = e.location, r = e.type, i = e.dims, e.location) {
				case "cpu-pinned": {
					let t = j.get(r);
					if (!t) throw TypeError(`unsupported type "${r}" to create tensor from pinned buffer`);
					if (!(e.data instanceof t)) throw TypeError(`buffer should be of type ${t.name}`);
					this.cpuData = e.data;
					break;
				}
				case "texture":
					if (r !== "float32") throw TypeError(`unsupported type "${r}" to create tensor from texture`);
					this.gpuTextureData = e.texture, this.downloader = e.download, this.disposer = e.dispose;
					break;
				case "gpu-buffer":
					if (r !== "float32" && r !== "float16" && r !== "int32" && r !== "int64" && r !== "uint32" && r !== "uint8" && r !== "bool" && r !== "uint4" && r !== "int4") throw TypeError(`unsupported type "${r}" to create tensor from gpu buffer`);
					this.gpuBufferData = e.gpuBuffer, this.downloader = e.download, this.disposer = e.dispose;
					break;
				case "ml-tensor":
					if (r !== "float32" && r !== "float16" && r !== "int32" && r !== "int64" && r !== "uint32" && r !== "uint64" && r !== "int8" && r !== "uint8" && r !== "bool" && r !== "uint4" && r !== "int4") throw TypeError(`unsupported type "${r}" to create tensor from MLTensor`);
					this.mlTensorData = e.mlTensor, this.downloader = e.download, this.disposer = e.dispose;
					break;
				default: throw Error(`Tensor constructor: unsupported location '${this.dataLocation}'`);
			}
			else {
				let a, o;
				if (typeof e == "string") {
					if (r = e, o = n, e === "string") {
						if (!Array.isArray(t)) throw TypeError("A string tensor's data must be a string array.");
						a = t;
					} else {
						let n = j.get(e);
						if (n === void 0) throw TypeError(`Unsupported tensor type: ${e}.`);
						if (Array.isArray(t)) {
							if (e === "float16" && n === Uint16Array || e === "uint4" || e === "int4") throw TypeError(`Creating a ${e} tensor from number array is not supported. Please use ${n.name} as data.`);
							a = e === "uint64" || e === "int64" ? n.from(t, BigInt) : n.from(t);
						} else if (t instanceof n) a = t;
						else if (t instanceof Uint8ClampedArray) {
							if (e === "uint8") a = Uint8Array.from(t);
							else throw TypeError("A Uint8ClampedArray tensor's data must be type of uint8");
						} else if (e === "float16" && t instanceof Uint16Array && n !== Uint16Array) a = new globalThis.Float16Array(t.buffer, t.byteOffset, t.length);
						else throw TypeError(`A ${r} tensor's data must be type of ${n}`);
					}
				} else if (o = t, Array.isArray(e)) {
					if (e.length === 0) throw TypeError("Tensor type cannot be inferred from an empty array.");
					let t = typeof e[0];
					if (t === "string") r = "string", a = e;
					else if (t === "boolean") r = "bool", a = Uint8Array.from(e);
					else throw TypeError(`Invalid element type of data array: ${t}.`);
				} else if (e instanceof Uint8ClampedArray) r = "uint8", a = Uint8Array.from(e);
				else {
					let t = ao.get(e.constructor);
					if (t === void 0) throw TypeError(`Unsupported type for tensor data: ${e.constructor}.`);
					r = t, a = e;
				}
				if (o === void 0) o = [a.length];
				else if (!Array.isArray(o)) throw TypeError("A tensor's dims must be a number array");
				i = o, this.cpuData = a, this.dataLocation = "cpu";
			}
			let a = lo(i);
			if (this.cpuData && a !== this.cpuData.length && (r !== "uint4" && r !== "int4" || Math.ceil(a / 2) !== this.cpuData.length)) throw Error(`Tensor's size(${a}) does not match data length(${this.cpuData.length}).`);
			this.type = r, this.dims = i, this.size = a;
		}
		static async fromImage(e, t) {
			return da(e, t);
		}
		static fromTexture(e, t) {
			return eo(e, t);
		}
		static fromGpuBuffer(e, t) {
			return to(e, t);
		}
		static fromMLTensor(e, t) {
			return no(e, t);
		}
		static fromPinnedBuffer(e, t, n) {
			return ro(e, t, n);
		}
		toDataURL(e) {
			return sa(this, e);
		}
		toImageData(e) {
			return ca(this, e);
		}
		get data() {
			if (this.ensureValid(), !this.cpuData) throw Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");
			return this.cpuData;
		}
		get location() {
			return this.dataLocation;
		}
		get texture() {
			if (this.ensureValid(), !this.gpuTextureData) throw Error("The data is not stored as a WebGL texture.");
			return this.gpuTextureData;
		}
		get gpuBuffer() {
			if (this.ensureValid(), !this.gpuBufferData) throw Error("The data is not stored as a WebGPU buffer.");
			return this.gpuBufferData;
		}
		get mlTensor() {
			if (this.ensureValid(), !this.mlTensorData) throw Error("The data is not stored as a WebNN MLTensor.");
			return this.mlTensorData;
		}
		async getData(e) {
			switch (this.ensureValid(), this.dataLocation) {
				case "cpu":
				case "cpu-pinned": return this.data;
				case "texture":
				case "gpu-buffer":
				case "ml-tensor":
					if (!this.downloader) throw Error("The current tensor is not created with a specified data downloader.");
					if (this.isDownloading) throw Error("The current tensor is being downloaded.");
					try {
						this.isDownloading = !0;
						let t = await this.downloader();
						return this.downloader = void 0, this.dataLocation = "cpu", this.cpuData = t, e && this.disposer && (this.disposer(), this.disposer = void 0), t;
					} finally {
						this.isDownloading = !1;
					}
				default: throw Error(`cannot get data from location: ${this.dataLocation}`);
			}
		}
		dispose() {
			if (this.isDownloading) throw Error("The current tensor is being downloaded.");
			this.disposer &&= (this.disposer(), void 0), this.cpuData = void 0, this.gpuTextureData = void 0, this.gpuBufferData = void 0, this.mlTensorData = void 0, this.downloader = void 0, this.isDownloading = void 0, this.dataLocation = "none";
		}
		ensureValid() {
			if (this.dataLocation === "none") throw Error("The tensor is disposed.");
		}
		reshape(e) {
			if (this.ensureValid(), this.downloader || this.disposer) throw Error("Cannot reshape a tensor that owns GPU resource.");
			return uo(this, e);
		}
	};
}), N, ns = S(() => {
	ts(), N = M;
}), rs, is = S(() => {
	si(), oa(), ns(), ia(), rs = class e {
		constructor(e, t) {
			this.handler = e, this.backend = t;
		}
		async run(e, t, n) {
			D(), k("InferenceSession.run");
			let r = {}, i = {};
			if (typeof e != "object" || !e || e instanceof N || Array.isArray(e)) throw TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");
			let a = !0, o;
			if (typeof t == "object") {
				if (t === null) throw TypeError("Unexpected argument[1]: cannot be null.");
				if (t instanceof N) throw TypeError("'fetches' cannot be a Tensor");
				if (Array.isArray(t)) {
					if (t.length === 0) throw TypeError("'fetches' cannot be an empty array.");
					a = !1;
					for (let e of t) {
						if (typeof e != "string") throw TypeError("'fetches' must be a string array or an object.");
						if (this.outputNames.indexOf(e) === -1) throw RangeError(`'fetches' contains invalid output name: ${e}.`);
						r[e] = null;
					}
					if (typeof n == "object" && n) i = n;
					else if (typeof n < "u") throw TypeError("'options' must be an object.");
				} else {
					let e = !1, o = Object.getOwnPropertyNames(t);
					for (let n of this.outputNames) if (o.indexOf(n) !== -1) {
						let i = t[n];
						(i === null || i instanceof N) && (e = !0, a = !1, r[n] = i);
					}
					if (e) {
						if (typeof n == "object" && n) i = n;
						else if (typeof n < "u") throw TypeError("'options' must be an object.");
					} else i = t;
				}
			} else if (typeof t < "u") throw TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");
			for (let t of this.inputNames) if (typeof e[t] > "u") throw Error(`input '${t}' is missing in 'feeds'.`);
			if (a) for (let e of this.outputNames) r[e] = null;
			if (i.activeLoraAdapters !== void 0) {
				if (!Array.isArray(i.activeLoraAdapters)) throw TypeError("'activeLoraAdapters' must be an array.");
				o = i.activeLoraAdapters.map((e) => {
					if (!(e instanceof aa)) throw TypeError("'activeLoraAdapters' must be an array of LoraAdapter objects.");
					if (e.backend !== this.backend) throw Error("LoRA adapter was created by a different backend than the session.");
					return e.handler;
				});
			}
			let s = await this.handler.run(e, r, i, o), c = {};
			for (let e in s) if (Object.hasOwnProperty.call(s, e)) {
				let t = s[e];
				c[e] = t instanceof N ? t : new N(t.type, t.data, t.dims);
			}
			return A("InferenceSession.run"), O(), c;
		}
		async release() {
			return this.handler.dispose();
		}
		static async create(t, n, r, i) {
			D(), k("InferenceSession.create");
			let a, o = {};
			if (typeof t == "string") {
				if (a = t, typeof n == "object" && n) o = n;
				else if (typeof n < "u") throw TypeError("'options' must be an object.");
			} else if (t instanceof Uint8Array) {
				if (a = t, typeof n == "object" && n) o = n;
				else if (typeof n < "u") throw TypeError("'options' must be an object.");
			} else if (t instanceof ArrayBuffer || typeof SharedArrayBuffer < "u" && t instanceof SharedArrayBuffer) {
				let e = 0, s = t.byteLength;
				if (typeof n == "object" && n) o = n;
				else if (typeof n == "number") {
					if (e = n, !Number.isSafeInteger(e)) throw RangeError("'byteOffset' must be an integer.");
					if (e < 0 || e >= t.byteLength) throw RangeError(`'byteOffset' is out of range [0, ${t.byteLength}).`);
					if (s = t.byteLength - e, typeof r == "number") {
						if (s = r, !Number.isSafeInteger(s)) throw RangeError("'byteLength' must be an integer.");
						if (s <= 0 || e + s > t.byteLength) throw RangeError(`'byteLength' is out of range (0, ${t.byteLength - e}].`);
						if (typeof i == "object" && i) o = i;
						else if (typeof i < "u") throw TypeError("'options' must be an object.");
					} else if (typeof r < "u") throw TypeError("'byteLength' must be a number.");
				} else if (typeof n < "u") throw TypeError("'options' must be an object.");
				a = new Uint8Array(t, e, s);
			} else throw TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");
			let [s, c] = await ai(o), l = await s.createInferenceSessionHandler(a, c);
			return A("InferenceSession.create"), O(), new e(l, s);
		}
		startProfiling() {
			this.handler.startProfiling();
		}
		endProfiling() {
			this.handler.endProfiling();
		}
		get inputNames() {
			return this.handler.inputNames;
		}
		get outputNames() {
			return this.handler.outputNames;
		}
		get inputMetadata() {
			return this.handler.inputMetadata;
		}
		get outputMetadata() {
			return this.handler.outputMetadata;
		}
	};
}), P, as = S(() => {
	is(), P = rs;
}), os, ss = S(() => {
	oa(), os = aa;
}), cs = S(() => {}), ls = S(() => {}), us = S(() => {}), ds = S(() => {});
dr({}, {
	InferenceSession: () => P,
	LoraAdapter: () => os,
	TRACE: () => na,
	TRACE_EVENT_BEGIN: () => k,
	TRACE_EVENT_END: () => A,
	TRACE_FUNC_BEGIN: () => D,
	TRACE_FUNC_END: () => O,
	Tensor: () => N,
	env: () => E,
	registerBackend: () => ri
});
var F = S(() => {
	ci(), ta(), as(), ss(), ns(), cs(), ls(), ia(), us(), ds();
}), ec = S(() => {}), tc = {};
dr(tc, { default: () => ic });
var nc, rc, ic, ac = S(() => {
	ip(), R(), sl(), nc = "ort-wasm-proxy-worker", (rc = globalThis.self?.name === nc) && (self.onmessage = (e) => {
		let { type: t, in: n } = e.data;
		try {
			switch (t) {
				case "init-wasm":
					ru(n.wasm).then(() => {
						ef(n).then(() => {
							postMessage({ type: t });
						}, (e) => {
							postMessage({
								type: t,
								err: e
							});
						});
					}, (e) => {
						postMessage({
							type: t,
							err: e
						});
					});
					break;
				case "init-ep": {
					let { epName: e, env: r } = n;
					tf(r, e).then(() => {
						postMessage({ type: t });
					}, (e) => {
						postMessage({
							type: t,
							err: e
						});
					});
					break;
				}
				case "copy-from": {
					let { buffer: e } = n, r = af(e);
					postMessage({
						type: t,
						out: r
					});
					break;
				}
				case "create": {
					let { model: e, options: r } = n;
					of(e, r).then((e) => {
						postMessage({
							type: t,
							out: e
						});
					}, (e) => {
						postMessage({
							type: t,
							err: e
						});
					});
					break;
				}
				case "release":
					sf(n), postMessage({ type: t });
					break;
				case "run": {
					let { sessionId: e, inputIndices: r, inputs: i, outputIndices: a, options: o } = n;
					tp(e, r, i, a, Array(a.length).fill(null), o).then((e) => {
						e.some((e) => e[3] !== "cpu") ? postMessage({
							type: t,
							err: "Proxy does not support non-cpu tensor location."
						}) : postMessage({
							type: t,
							out: e
						}, rp([...i, ...e]));
					}, (e) => {
						postMessage({
							type: t,
							err: e
						});
					});
					break;
				}
				case "end-profiling": np(n), postMessage({ type: t });
			}
		} catch (e) {
			postMessage({
				type: t,
				err: e
			});
		}
	}), ic = rc ? null : (e) => new Worker(e ?? I, {
		type: "module",
		name: nc
	});
}), oc, sc, cc, I, lc, uc, dc, el, tl, nl, rl, il, al, ol, sl = S(() => {
	ec(), oc = typeof location > "u" ? void 0 : location.origin, sc = import.meta.url > "file:" && import.meta.url < "file;", cc = () => sc ? new URL(new URL("ort.wasm.min.mjs", import.meta.url).href, oc).href : import.meta.url, I = cc(), lc = () => {
		if (I && !I.startsWith("blob:")) return I.substring(0, I.lastIndexOf("/") + 1);
	}, uc = (e, t) => {
		try {
			let n = t ?? I;
			return (n ? new URL(e, n) : new URL(e)).origin === oc;
		} catch {
			return !1;
		}
	}, dc = (e, t) => {
		let n = t ?? I;
		try {
			return (n ? new URL(e, n) : new URL(e)).href;
		} catch {}
	}, el = (e, t) => `${t ?? "./"}${e}`, tl = async (e) => {
		let t = await (await fetch(e, { credentials: "same-origin" })).blob();
		return URL.createObjectURL(t);
	}, nl = async (e) => (await import(
		/*webpackIgnore:true*/
		/*@vite-ignore*/
		e
)).default, rl = (ac(), ti(tc)).default, il = async () => {
		if (!I) throw Error("Failed to load proxy worker: cannot determine the script source URL.");
		if (uc(I)) return [void 0, rl()];
		let e = await tl(I);
		return [e, rl(e)];
	}, al = void 0, ol = async (e, t, n, r) => {
		let i = al && !(e || t);
		if (i) {
			if (I) i = uc(I) || r && !n;
			else if (r && !n) i = !0;
			else throw Error("cannot determine the script source URL.");
		}
		if (i) return [void 0, al];
		{
			let r = "ort-wasm-simd-threaded.mjs", i = e ?? dc(r, t), a = n && i && !uc(i, t), o = a ? await tl(i) : i ?? el(r, t);
			return [a ? o : void 0, await nl(o)];
		}
	};
}), cl, ll, ul, dl, eu, tu, nu, ru, L, R = S(() => {
	sl(), dl = ul = ll = !1, eu = () => {
		if (typeof SharedArrayBuffer > "u") return !1;
		try {
			return typeof MessageChannel < "u" && new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)), WebAssembly.validate(new Uint8Array([
				0,
				97,
				115,
				109,
				1,
				0,
				0,
				0,
				1,
				4,
				1,
				96,
				0,
				0,
				3,
				2,
				1,
				0,
				5,
				4,
				1,
				3,
				1,
				1,
				10,
				11,
				1,
				9,
				0,
				65,
				0,
				254,
				16,
				2,
				0,
				26,
				11
			]));
		} catch {
			return !1;
		}
	}, tu = () => {
		try {
			return WebAssembly.validate(new Uint8Array([
				0,
				97,
				115,
				109,
				1,
				0,
				0,
				0,
				1,
				4,
				1,
				96,
				0,
				0,
				3,
				2,
				1,
				0,
				10,
				30,
				1,
				28,
				0,
				65,
				0,
				253,
				15,
				253,
				12,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				253,
				186,
				1,
				26,
				11
			]));
		} catch {
			return !1;
		}
	}, nu = () => {
		try {
			return WebAssembly.validate(new Uint8Array([
				0,
				97,
				115,
				109,
				1,
				0,
				0,
				0,
				1,
				5,
				1,
				96,
				0,
				1,
				123,
				3,
				2,
				1,
				0,
				10,
				19,
				1,
				17,
				0,
				65,
				1,
				253,
				15,
				65,
				2,
				253,
				15,
				65,
				3,
				253,
				15,
				253,
				147,
				2,
				11
			]));
		} catch {
			return !1;
		}
	}, ru = async (e) => {
		if (ll) return Promise.resolve();
		if (ul) throw Error("multiple calls to 'initializeWebAssembly()' detected.");
		if (dl) throw Error("previous call to 'initializeWebAssembly()' failed.");
		ul = !0;
		let t = e.initTimeout, n = e.numThreads;
		if (e.simd !== !1) {
			if (e.simd === "relaxed") {
				if (!nu()) throw Error("Relaxed WebAssembly SIMD is not supported in the current environment.");
			} else if (!tu()) throw Error("WebAssembly SIMD is not supported in the current environment.");
		}
		let r = eu();
		n > 1 && !r && (typeof self < "u" && !self.crossOriginIsolated && console.warn("env.wasm.numThreads is set to " + n + ", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."), console.warn("WebAssembly multi-threading is not supported in the current environment. Falling back to single-threading."), e.numThreads = n = 1);
		let i = e.wasmPaths, a = typeof i == "string" ? i : void 0, o = i?.mjs, s = o?.href ?? o, c = i?.wasm, l = c?.href ?? c, u = e.wasmBinary, [d, f] = await ol(s, a, n > 1, !!u || !!l), p = !1, m = [];
		if (t > 0 && m.push(new Promise((e) => {
			setTimeout(() => {
				p = !0, e();
			}, t);
		})), m.push(new Promise((e, t) => {
			let r = { numThreads: n };
			if (u) r.wasmBinary = u, r.locateFile = (e) => e;
			else if (l || a) r.locateFile = (e) => l ?? a + e;
			else if (s && s.indexOf("blob:") !== 0) r.locateFile = (e) => new URL(e, s).href;
			else if (d) {
				let e = lc();
				e && (r.locateFile = (t) => e + t);
			}
			f(r).then((t) => {
				ul = !1, ll = !0, cl = t, e(), d && URL.revokeObjectURL(d);
			}, (e) => {
				ul = !1, dl = !0, t(e);
			});
		})), await Promise.race(m), p) throw Error(`WebAssembly backend initializing failed due to timeout: ${t}ms`);
	}, L = () => {
		if (ll && cl) return cl;
		throw Error("WebAssembly is not initialized yet.");
	};
}), z, iu, B, au = S(() => {
	R(), z = (e, t) => {
		let n = L(), r = n.lengthBytesUTF8(e) + 1, i = n._malloc(r);
		return n.stringToUTF8(e, i, r), t.push(i), i;
	}, iu = (e, t, n, r) => {
		if (typeof e == "object" && e) {
			if (n.has(e)) throw Error("Circular reference in options");
			n.add(e);
		}
		Object.entries(e).forEach(([e, i]) => {
			let a = t ? t + e : e;
			if (typeof i == "object") iu(i, a + ".", n, r);
			else if (typeof i == "string" || typeof i == "number") r(a, i.toString());
			else if (typeof i == "boolean") r(a, i ? "1" : "0");
			else throw Error(`Can't handle extra config type: ${typeof i}`);
		});
	}, B = (e) => {
		let t = L(), n = t.stackSave();
		try {
			let n = t.PTR_SIZE, r = t.stackAlloc(2 * n);
			t._OrtGetLastError(r, r + n);
			let i = Number(t.getValue(r, n === 4 ? "i32" : "i64")), a = t.getValue(r + n, "*"), o = a ? t.UTF8ToString(a) : "";
			throw Error(`${e} ERROR_CODE: ${i}, ERROR_MESSAGE: ${o}`);
		} finally {
			t.stackRestore(n);
		}
	};
}), ou, su = S(() => {
	R(), au(), ou = (e, t) => {
		let n = L(), r = 0, i = [], a = e || {};
		try {
			if (e?.logSeverityLevel === void 0) a.logSeverityLevel = 2;
			else if (typeof e.logSeverityLevel != "number" || !Number.isInteger(e.logSeverityLevel) || e.logSeverityLevel < 0 || e.logSeverityLevel > 4) throw Error(`log severity level is not valid: ${e.logSeverityLevel}`);
			if (e?.logVerbosityLevel === void 0) a.logVerbosityLevel = 0;
			else if (typeof e.logVerbosityLevel != "number" || !Number.isInteger(e.logVerbosityLevel)) throw Error(`log verbosity level is not valid: ${e.logVerbosityLevel}`);
			e?.terminate === void 0 && (a.terminate = !1);
			let o = 0;
			e?.tag !== void 0 && (o = z(e.tag, i)), (r = n._OrtCreateRunOptions(a.logSeverityLevel, a.logVerbosityLevel, !!a.terminate, o)) === 0 && B("Can't create run options."), e?.extra !== void 0 && iu(e.extra, "", /* @__PURE__ */ new WeakSet(), (e, t) => {
				let a = z(e, i), o = z(t, i);
				n._OrtAddRunConfigEntry(r, a, o) !== 0 && B(`Can't set a run config entry: ${e} - ${t}.`);
			});
			for (let e of t) n._OrtRunOptionsAddActiveLoraAdapter(r, e) !== 0 && B("Can't add an active LoRA adapter.");
			return [r, i];
		} catch (e) {
			throw r !== 0 && n._OrtReleaseRunOptions(r), i.forEach((e) => n._free(e)), e;
		}
	};
}), cu, lu, uu, V, du, ed, td = S(() => {
	R(), au(), cu = (e) => {
		switch (e) {
			case "disabled": return 0;
			case "basic": return 1;
			case "extended": return 2;
			case "layout": return 3;
			case "all": return 99;
			default: throw Error(`unsupported graph optimization level: ${e}`);
		}
	}, lu = (e) => {
		switch (e) {
			case "sequential": return 0;
			case "parallel": return 1;
			default: throw Error(`unsupported execution mode: ${e}`);
		}
	}, uu = (e) => {
		e.extra ||= {}, e.extra.session || (e.extra.session = {});
		let t = e.extra.session;
		t.use_ort_model_bytes_directly ||= "1", e.executionProviders && e.executionProviders.some((e) => (typeof e == "string" ? e : e.name) === "webgpu") && (e.enableMemPattern = !1);
	}, V = (e, t, n, r) => {
		let i = z(t, r), a = z(n, r);
		L()._OrtAddSessionConfigEntry(e, i, a) !== 0 && B(`Can't set a session config entry: ${t} - ${n}.`);
	}, du = async (e, t, n) => {
		let r = t.executionProviders;
		for (let t of r) {
			let r = typeof t == "string" ? t : t.name, i = [];
			switch (r) {
				case "webnn":
					if (r = "WEBNN", V(e, "session.disable_quant_qdq", "1", n), V(e, "session.disable_qdq_constant_folding", "1", n), typeof t != "string") {
						let r = t?.deviceType;
						r && V(e, "deviceType", r, n);
					}
					break;
				case "webgpu":
					if (r = "JS", typeof t != "string") {
						let r = t;
						if (r?.preferredLayout) {
							if (r.preferredLayout !== "NCHW" && r.preferredLayout !== "NHWC") throw Error(`preferredLayout must be either 'NCHW' or 'NHWC': ${r.preferredLayout}`);
							V(e, "preferredLayout", r.preferredLayout, n);
						}
					}
					break;
				case "wasm":
				case "cpu": continue;
				default: throw Error(`not supported execution provider: ${r}`);
			}
			let a = i.length, o = 0, s = 0, c;
			if (a > 0) {
				o = L()._malloc(a * L().PTR_SIZE), n.push(o), s = L()._malloc(a * L().PTR_SIZE), n.push(s);
				for (let e = 0; e < a; e++) L().setValue(o + e * L().PTR_SIZE, i[e][0], "*"), L().setValue(s + e * L().PTR_SIZE, i[e][1], "*");
			}
			{
				let t = z(r, n);
				c = await L()._OrtAppendExecutionProvider(e, t, o, s, a);
			}
			c !== 0 && B(`Can't append execution provider: ${r}.`);
		}
	}, ed = async (e) => {
		let t = L(), n = 0, r = [], i = e || {};
		uu(i);
		try {
			let e = cu(i.graphOptimizationLevel ?? "all"), a = lu(i.executionMode ?? "sequential"), o = typeof i.logId == "string" ? z(i.logId, r) : 0, s = i.logSeverityLevel ?? 2;
			if (!Number.isInteger(s) || s < 0 || s > 4) throw Error(`log severity level is not valid: ${s}`);
			let c = i.logVerbosityLevel ?? 0;
			if (!Number.isInteger(c) || c < 0 || c > 4) throw Error(`log verbosity level is not valid: ${c}`);
			let l = typeof i.optimizedModelFilePath == "string" ? z(i.optimizedModelFilePath, r) : 0;
			if ((n = t._OrtCreateSessionOptions(e, !!i.enableCpuMemArena, !!i.enableMemPattern, a, !!i.enableProfiling, 0, o, s, c, l)) === 0 && B("Can't create session options."), i.executionProviders && await du(n, i, r), i.enableGraphCapture !== void 0) {
				if (typeof i.enableGraphCapture != "boolean") throw Error(`enableGraphCapture must be a boolean value: ${i.enableGraphCapture}`);
				V(n, "enableGraphCapture", i.enableGraphCapture.toString(), r);
			}
			if (i.freeDimensionOverrides) for (let [e, a] of Object.entries(i.freeDimensionOverrides)) {
				if (typeof e != "string") throw Error(`free dimension override name must be a string: ${e}`);
				if (typeof a != "number" || !Number.isInteger(a) || a < 0) throw Error(`free dimension override value must be a non-negative integer: ${a}`);
				let i = z(e, r);
				t._OrtAddFreeDimensionOverride(n, i, a) !== 0 && B(`Can't set a free dimension override: ${e} - ${a}.`);
			}
			return i.extra !== void 0 && iu(i.extra, "", /* @__PURE__ */ new WeakSet(), (e, t) => {
				V(n, e, t, r);
			}), [n, r];
		} catch (e) {
			throw n !== 0 && t._OrtReleaseSessionOptions(n) !== 0 && B("Can't release session options."), r.forEach((e) => t._free(e)), e;
		}
	};
}), H, nd, U, rd, id, ad, od, sd, cd = S(() => {
	H = (e) => {
		switch (e) {
			case "int8": return 3;
			case "uint8": return 2;
			case "bool": return 9;
			case "int16": return 5;
			case "uint16": return 4;
			case "int32": return 6;
			case "uint32": return 12;
			case "float16": return 10;
			case "float32": return 1;
			case "float64": return 11;
			case "string": return 8;
			case "int64": return 7;
			case "uint64": return 13;
			case "int4": return 22;
			case "uint4": return 21;
			default: throw Error(`unsupported data type: ${e}`);
		}
	}, nd = (e) => {
		switch (e) {
			case 3: return "int8";
			case 2: return "uint8";
			case 9: return "bool";
			case 5: return "int16";
			case 4: return "uint16";
			case 6: return "int32";
			case 12: return "uint32";
			case 10: return "float16";
			case 1: return "float32";
			case 11: return "float64";
			case 8: return "string";
			case 7: return "int64";
			case 13: return "uint64";
			case 22: return "int4";
			case 21: return "uint4";
			default: throw Error(`unsupported data type: ${e}`);
		}
	}, U = (e, t) => {
		let n = [
			-1,
			4,
			1,
			1,
			2,
			2,
			4,
			8,
			-1,
			1,
			2,
			8,
			4,
			8,
			-1,
			-1,
			-1,
			-1,
			-1,
			-1,
			-1,
			.5,
			.5
		][e], r = typeof t == "number" ? t : t.reduce((e, t) => e * t, 1);
		return n > 0 ? Math.ceil(r * n) : void 0;
	}, rd = (e) => {
		switch (e) {
			case "float16": return typeof Float16Array < "u" ? Float16Array : Uint16Array;
			case "float32": return Float32Array;
			case "uint8": return Uint8Array;
			case "int8": return Int8Array;
			case "uint16": return Uint16Array;
			case "int16": return Int16Array;
			case "int32": return Int32Array;
			case "bool": return Uint8Array;
			case "float64": return Float64Array;
			case "uint32": return Uint32Array;
			case "int64": return BigInt64Array;
			case "uint64": return BigUint64Array;
			default: throw Error(`unsupported type: ${e}`);
		}
	}, id = (e) => {
		switch (e) {
			case "verbose": return 0;
			case "info": return 1;
			case "warning": return 2;
			case "error": return 3;
			case "fatal": return 4;
			default: throw Error(`unsupported logging level: ${e}`);
		}
	}, ad = (e) => e === "float32" || e === "float16" || e === "int32" || e === "int64" || e === "uint32" || e === "uint8" || e === "bool" || e === "uint4" || e === "int4", od = (e) => e === "float32" || e === "float16" || e === "int32" || e === "int64" || e === "uint32" || e === "uint64" || e === "int8" || e === "uint8" || e === "bool" || e === "uint4" || e === "int4", sd = (e) => {
		switch (e) {
			case "none": return 0;
			case "cpu": return 1;
			case "cpu-pinned": return 2;
			case "texture": return 3;
			case "gpu-buffer": return 4;
			case "ml-tensor": return 5;
			default: throw Error(`unsupported data location: ${e}`);
		}
	};
}), ld, ud = S(() => {
	ec(), ld = async (e) => {
		if (typeof e == "string") {
			let t = await fetch(e);
			if (!t.ok) throw Error(`failed to load external data file: ${e}`);
			let n = t.headers.get("Content-Length"), r = n ? parseInt(n, 10) : 0;
			if (r < 0x40000000) return new Uint8Array(await t.arrayBuffer());
			{
				if (!t.body) throw Error(`failed to load external data file: ${e}, no response body.`);
				let n = t.body.getReader(), i;
				try {
					i = new ArrayBuffer(r);
				} catch (e) {
					if (e instanceof RangeError) {
						let e = Math.ceil(r / 65536);
						i = new WebAssembly.Memory({
							initial: e,
							maximum: e
						}).buffer;
					} else throw e;
				}
				let a = 0;
				for (;;) {
					let { done: e, value: t } = await n.read();
					if (e) break;
					let r = t.byteLength;
					new Uint8Array(i, a, r).set(t), a += r;
				}
				return new Uint8Array(i, 0, r);
			}
		}
		return e instanceof Blob ? new Uint8Array(await e.arrayBuffer()) : e instanceof Uint8Array ? e : new Uint8Array(e);
	};
}), dd, ef, tf, W, nf, rf, af, of, sf, cf, lf, G, uf, df, ep, tp, np, rp, ip = S(() => {
	F(), su(), td(), cd(), R(), au(), ud(), dd = (e, t) => {
		L()._OrtInit(e, t) !== 0 && B("Can't initialize onnxruntime.");
	}, ef = async (e) => {
		dd(e.wasm.numThreads, id(e.logLevel));
	}, tf = async (e, t) => {
		L().asyncInit?.();
		let n = e.webgpu.adapter;
		if (t === "webgpu") {
			if (typeof navigator > "u" || !navigator.gpu) throw Error("WebGPU is not supported in current environment");
			if (n) {
				if (typeof n.limits != "object" || typeof n.features != "object" || typeof n.requestDevice != "function") throw Error("Invalid GPU adapter set in `env.webgpu.adapter`. It must be a GPUAdapter object.");
			} else {
				let t = e.webgpu.powerPreference;
				if (t !== void 0 && t !== "low-power" && t !== "high-performance") throw Error(`Invalid powerPreference setting: "${t}"`);
				let r = e.webgpu.forceFallbackAdapter;
				if (r !== void 0 && typeof r != "boolean") throw Error(`Invalid forceFallbackAdapter setting: "${r}"`);
				if (!(n = await navigator.gpu.requestAdapter({
					powerPreference: t,
					forceFallbackAdapter: r
				}))) throw Error("Failed to get GPU adapter. You may need to enable flag \"--enable-unsafe-webgpu\" if you are using Chrome.");
			}
		}
		if (t === "webnn" && (typeof navigator > "u" || !navigator.ml)) throw Error("WebNN is not supported in current environment");
	}, W = /* @__PURE__ */ new Map(), nf = (e) => {
		let t = L(), n = t.stackSave();
		try {
			let n = t.PTR_SIZE, r = t.stackAlloc(2 * n);
			t._OrtGetInputOutputCount(e, r, r + n) !== 0 && B("Can't get session input/output count.");
			let i = n === 4 ? "i32" : "i64";
			return [Number(t.getValue(r, i)), Number(t.getValue(r + n, i))];
		} finally {
			t.stackRestore(n);
		}
	}, rf = (e, t) => {
		let n = L(), r = n.stackSave(), i = 0;
		try {
			let r = n.PTR_SIZE, a = n.stackAlloc(2 * r);
			n._OrtGetInputOutputMetadata(e, t, a, a + r) !== 0 && B("Can't get session input/output metadata.");
			let o = Number(n.getValue(a, "*"));
			i = Number(n.getValue(a + r, "*"));
			let s = n.HEAP32[i / 4];
			if (s === 0) return [o, 0];
			let c = n.HEAPU32[i / 4 + 1], l = [];
			for (let e = 0; e < c; e++) {
				let t = Number(n.getValue(i + 8 + e * r, "*"));
				l.push(t === 0 ? Number(n.getValue(i + 8 + (e + c) * r, "*")) : n.UTF8ToString(t));
			}
			return [
				o,
				s,
				l
			];
		} finally {
			n.stackRestore(r), i !== 0 && n._OrtFree(i);
		}
	}, af = (e) => {
		let t = L(), n = t._malloc(e.byteLength);
		if (n === 0) throw Error(`Can't create a session. failed to allocate a buffer of size ${e.byteLength}.`);
		return t.HEAPU8.set(e, n), [n, e.byteLength];
	}, of = async (e, t) => {
		let n, r, i = L();
		Array.isArray(e) ? [n, r] = e : e.buffer === i.HEAPU8.buffer ? [n, r] = [e.byteOffset, e.byteLength] : [n, r] = af(e);
		let a = 0, o = 0, s = [], c = [], l = [];
		try {
			if ([o, s] = await ed(t), t?.externalData && i.mountExternalData) {
				let e = [];
				for (let n of t.externalData) {
					let t = typeof n == "string" ? n : n.path, r = typeof n == "string" ? n : n.data;
					e.push(ld(r).then((e) => {
						i.mountExternalData(t, e);
					}));
				}
				await Promise.all(e);
			}
			for (let e of t?.executionProviders ?? []) if ((typeof e == "string" ? e : e.name) === "webnn") {
				if (i.shouldTransferToMLTensor = !1, typeof e != "string") {
					let t = e, n = t?.context, r = t?.gpuDevice, a = t?.deviceType, o = t?.powerPreference;
					i.currentContext = n || (r ? await i.webnnCreateMLContext(r) : await i.webnnCreateMLContext({
						deviceType: a,
						powerPreference: o
					}));
				} else i.currentContext = await i.webnnCreateMLContext();
				break;
			}
			a = await i._OrtCreateSession(n, r, o), i.webgpuOnCreateSession?.(a), a === 0 && B("Can't create a session."), i.jsepOnCreateSession?.(), i.currentContext && (i.webnnRegisterMLContext(a, i.currentContext), i.currentContext = void 0, i.shouldTransferToMLTensor = !0);
			let [e, u] = nf(a), d = !!t?.enableGraphCapture, f = [], p = [], m = [], h = [];
			for (let t = 0; t < e; t++) {
				let [e, n, r] = rf(a, t);
				e === 0 && B("Can't get an input name."), c.push(e);
				let o = i.UTF8ToString(e);
				f.push(o), m.push(n === 0 ? {
					name: o,
					isTensor: !1
				} : {
					name: o,
					isTensor: !0,
					type: nd(n),
					shape: r
				});
			}
			for (let t = 0; t < u; t++) {
				let [n, r, o] = rf(a, t + e);
				n === 0 && B("Can't get an output name."), l.push(n);
				let s = i.UTF8ToString(n);
				p.push(s), h.push(r === 0 ? {
					name: s,
					isTensor: !1
				} : {
					name: s,
					isTensor: !0,
					type: nd(r),
					shape: o
				});
			}
			return W.set(a, [
				a,
				c,
				l,
				null,
				d,
				!1
			]), [
				a,
				f,
				p,
				m,
				h
			];
		} catch (e) {
			throw c.forEach((e) => i._OrtFree(e)), l.forEach((e) => i._OrtFree(e)), a !== 0 && i._OrtReleaseSession(a) !== 0 && B("Can't release session."), e;
		} finally {
			i._free(n), o !== 0 && i._OrtReleaseSessionOptions(o) !== 0 && B("Can't release session options."), s.forEach((e) => i._free(e)), i.unmountExternalData?.();
		}
	}, sf = (e) => {
		let t = L(), n = W.get(e);
		if (!n) throw Error(`cannot release session. invalid session id: ${e}`);
		let [r, i, a, o, s] = n;
		o && (s && t._OrtClearBoundOutputs(o.handle) !== 0 && B("Can't clear bound outputs."), t._OrtReleaseBinding(o.handle) !== 0 && B("Can't release IO binding.")), t.jsepOnReleaseSession?.(e), t.webnnOnReleaseSession?.(e), t.webgpuOnReleaseSession?.(e), i.forEach((e) => t._OrtFree(e)), a.forEach((e) => t._OrtFree(e)), t._OrtReleaseSession(r) !== 0 && B("Can't release session."), W.delete(e);
	}, cf = /* @__PURE__ */ new Map(), lf = 1, G = /* @__PURE__ */ new Map(), uf = (e) => {
		let t = L(), n = t._malloc(e.byteLength);
		if (n === 0) throw Error(`Can't create a LoRA adapter. failed to allocate a buffer of size ${e.byteLength}.`);
		try {
			t.HEAPU8.set(e, n);
			let r = t._OrtCreateLoraAdapter(n, e.byteLength);
			r === 0 && B("Can't create a LoRA adapter.");
			let i = lf++;
			return cf.set(i, r), i;
		} finally {
			t._free(n);
		}
	}, df = (e) => {
		let t = L(), n = cf.get(e);
		if (n === void 0) throw Error(`cannot release LoRA adapter. invalid adapter id: ${e}`);
		if (G.has(e)) throw Error(`cannot release LoRA adapter. the adapter is used by a run in progress. adapter id: ${e}`);
		t._OrtReleaseLoraAdapter(n) !== 0 && B("Can't release LoRA adapter."), cf.delete(e);
	}, ep = async (e, t, n, r, i, a, o = !1) => {
		if (!e) {
			t.push(0);
			return;
		}
		let s = L(), c = s.PTR_SIZE, l = e[0], u = e[1], d = e[3], f = d, p, m;
		if (l === "string" && (d === "gpu-buffer" || d === "ml-tensor")) throw Error("String tensor is not supported on GPU.");
		if (o && d !== "gpu-buffer") throw Error(`External buffer must be provided for input/output index ${a} when enableGraphCapture is true.`);
		if (d === "gpu-buffer") {
			let t = e[2].gpuBuffer;
			m = U(H(l), u);
			{
				let e = s.jsepRegisterBuffer;
				if (!e) throw Error("Tensor location \"gpu-buffer\" is not supported without using WebGPU.");
				p = e(r, a, t, m);
			}
		} else if (d === "ml-tensor") {
			let t = e[2].mlTensor;
			m = U(H(l), u);
			let n = s.webnnRegisterMLTensor;
			if (!n) throw Error("Tensor location \"ml-tensor\" is not supported without using WebNN.");
			p = n(r, t, H(l), u);
		} else {
			let t = e[2];
			if (Array.isArray(t)) {
				m = c * t.length, p = s._malloc(m), n.push(p);
				for (let e = 0; e < t.length; e++) {
					if (typeof t[e] != "string") throw TypeError(`tensor data at index ${e} is not a string`);
					s.setValue(p + e * c, z(t[e], n), "*");
				}
			} else {
				let e = s.webnnIsGraphInput, a = s.webnnIsGraphOutput;
				if (l !== "string" && e && a) {
					let o = s.UTF8ToString(i);
					if (e(r, o) || a(r, o)) {
						let e = H(l);
						m = U(e, u), f = "ml-tensor";
						let n = s.webnnCreateTemporaryTensor, i = s.webnnUploadTensor;
						if (!n || !i) throw Error("Tensor location \"ml-tensor\" is not supported without using WebNN.");
						let a = await n(r, e, u);
						i(a, new Uint8Array(t.buffer, t.byteOffset, t.byteLength)), p = a;
					} else m = t.byteLength, p = s._malloc(m), n.push(p), s.HEAPU8.set(new Uint8Array(t.buffer, t.byteOffset, m), p);
				} else m = t.byteLength, p = s._malloc(m), n.push(p), s.HEAPU8.set(new Uint8Array(t.buffer, t.byteOffset, m), p);
			}
		}
		let h = s.stackSave(), g = s.stackAlloc(4 * u.length);
		try {
			u.forEach((e, t) => s.setValue(g + t * c, e, c === 4 ? "i32" : "i64"));
			let e = s._OrtCreateTensor(H(l), p, m, g, u.length, sd(f));
			e === 0 && B(`Can't create tensor for input/output. session=${r}, index=${a}.`), t.push(e);
		} finally {
			s.stackRestore(h);
		}
	}, tp = async (e, t, n, r, i, a, o = []) => {
		let s = L(), c = s.PTR_SIZE, l = W.get(e);
		if (!l) throw Error(`cannot run inference. invalid session id: ${e}`);
		let u = l[0], d = l[1], f = l[2], p = l[3], m = l[4];
		l[5];
		let h = [];
		if (o.length > 0) {
			if (p) throw Error("LoRA adapters are not supported for a session that uses IO binding, e.g. when an output is preferred to be on GPU, or when the WebNN execution provider produces an output.");
			for (let e of o) {
				let t = cf.get(e);
				if (t === void 0) throw Error(`cannot run inference. invalid LoRA adapter id: ${e}`);
				h.push(t);
			}
		}
		let g = t.length, _ = r.length, v = 0, y = [], b = [], x = [], ee = [], te = [], ne = s.stackSave(), re = s.stackAlloc(g * c), ie = s.stackAlloc(g * c), ae = s.stackAlloc(_ * c), oe = s.stackAlloc(_ * c);
		try {
			for (let e of o) G.set(e, (G.get(e) ?? 0) + 1);
			[v, y] = ou(a, h), k("wasm prepareInputOutputTensor");
			for (let r = 0; r < g; r++) await ep(n[r], b, ee, e, d[t[r]], t[r], m);
			for (let t = 0; t < _; t++) await ep(i[t], x, ee, e, f[r[t]], g + r[t], m);
			A("wasm prepareInputOutputTensor");
			for (let e = 0; e < g; e++) s.setValue(re + e * c, b[e], "*"), s.setValue(ie + e * c, d[t[e]], "*");
			for (let e = 0; e < _; e++) s.setValue(ae + e * c, x[e], "*"), s.setValue(oe + e * c, f[r[e]], "*");
			s.jsepOnRunStart?.(u), s.webnnOnRunStart?.(u), await s._OrtRun(u, ie, re, g, oe, _, ae, v) !== 0 && B("failed to call OrtRun().");
			let l = [], ne = [];
			k("wasm ProcessOutputTensor");
			for (let t = 0; t < _; t++) {
				let n = Number(s.getValue(ae + t * c, "*"));
				if (n === x[t] || te.includes(x[t])) {
					l.push(i[t]), n !== x[t] && s._OrtReleaseTensor(n) !== 0 && B("Can't release tensor.");
					continue;
				}
				let a = s.stackSave(), o = s.stackAlloc(4 * c), u = !1, d, f = 0;
				try {
					s._OrtGetTensorData(n, o, o + c, o + 2 * c, o + 3 * c) !== 0 && B(`Can't access output tensor data on index ${t}.`);
					let i = c === 4 ? "i32" : "i64", a = Number(s.getValue(o, i));
					f = s.getValue(o + c, "*");
					let m = s.getValue(o + c * 2, "*"), h = Number(s.getValue(o + c * 3, i)), g = [];
					for (let e = 0; e < h; e++) g.push(Number(s.getValue(m + e * c, i)));
					s._OrtFree(m) !== 0 && B("Can't free memory for tensor dims.");
					let _ = g.reduce((e, t) => e * t, 1);
					d = nd(a);
					let v = p?.outputPreferredLocations[r[t]];
					if (d === "string") {
						if (v === "gpu-buffer" || v === "ml-tensor") throw Error("String tensor is not supported on GPU.");
						let e = [];
						for (let t = 0; t < _; t++) {
							let n = s.getValue(f + t * c, "*"), r = s.getValue(f + (t + 1) * c, "*"), i = t === _ - 1 ? void 0 : r - n;
							e.push(s.UTF8ToString(n, i));
						}
						l.push([
							d,
							g,
							e,
							"cpu"
						]);
					} else if (v === "gpu-buffer" && _ > 0) {
						let e = s.jsepGetBuffer;
						if (!e) throw Error("preferredLocation \"gpu-buffer\" is not supported without using WebGPU.");
						let t = e(f), r = U(a, _);
						if (r === void 0 || !ad(d)) throw Error(`Unsupported data type: ${d}`);
						u = !0, l.push([
							d,
							g,
							{
								gpuBuffer: t,
								download: s.jsepCreateDownloader(t, r, d),
								dispose: () => {
									s._OrtReleaseTensor(n) !== 0 && B("Can't release tensor.");
								}
							},
							"gpu-buffer"
						]);
					} else if (v === "ml-tensor" && _ > 0) {
						let t = s.webnnEnsureTensor, r = s.webnnIsGraphInputOutputTypeSupported;
						if (!t || !r) throw Error("preferredLocation \"ml-tensor\" is not supported without using WebNN.");
						if (U(a, _) === void 0 || !od(d)) throw Error(`Unsupported data type: ${d}`);
						if (!r(e, d, !1)) throw Error(`preferredLocation "ml-tensor" for ${d} output is not supported by current WebNN Context.`);
						let i = await t(e, f, a, g, !1);
						u = !0, l.push([
							d,
							g,
							{
								mlTensor: i,
								download: s.webnnCreateMLTensorDownloader(f, d),
								dispose: () => {
									s.webnnReleaseTensorId(f), s._OrtReleaseTensor(n);
								}
							},
							"ml-tensor"
						]);
					} else if (v === "ml-tensor-cpu-output" && _ > 0) {
						let e = s.webnnCreateMLTensorDownloader(f, d)(), t = l.length;
						u = !0, ne.push((async () => {
							let r = [t, await e];
							return s.webnnReleaseTensorId(f), s._OrtReleaseTensor(n), r;
						})()), l.push([
							d,
							g,
							[],
							"cpu"
						]);
					} else {
						let e = new (rd(d))(_);
						new Uint8Array(e.buffer, e.byteOffset, e.byteLength).set(s.HEAPU8.subarray(f, f + e.byteLength)), l.push([
							d,
							g,
							e,
							"cpu"
						]);
					}
				} finally {
					s.stackRestore(a), d === "string" && f && s._free(f), u || s._OrtReleaseTensor(n);
				}
			}
			p && !m && (s._OrtClearBoundOutputs(p.handle) !== 0 && B("Can't clear bound outputs."), W.set(e, [
				u,
				d,
				f,
				p,
				m,
				!1
			]));
			for (let [e, t] of await Promise.all(ne)) l[e][2] = t;
			return A("wasm ProcessOutputTensor"), l;
		} finally {
			s.webnnOnRunEnd?.(u), s.stackRestore(ne), b.forEach((e) => s._OrtReleaseTensor(e)), x.forEach((e) => s._OrtReleaseTensor(e)), ee.forEach((e) => s._free(e)), v !== 0 && s._OrtReleaseRunOptions(v), y.forEach((e) => s._free(e));
			for (let e of o) {
				let t = G.get(e) - 1;
				t === 0 ? G.delete(e) : G.set(e, t);
			}
		}
	}, np = (e) => {
		let t = L(), n = W.get(e);
		if (!n) throw Error("invalid session id");
		let r = n[0], i = t._OrtEndProfiling(r);
		i === 0 && B("Can't get an profile file name."), t._OrtFree(i);
	}, rp = (e) => {
		let t = [];
		for (let n of e) {
			let e = n[2];
			!Array.isArray(e) && "buffer" in e && t.push(e.buffer);
		}
		return t;
	};
}), K, q, J, ap, op, sp, cp, lp, Y, X, up, dp, em, tm, nm, rm, im, am, om, sm, cm = S(() => {
	F(), ip(), R(), sl(), ud(), K = () => !!E.wasm.proxy && typeof document < "u", op = ap = J = !1, lp = /* @__PURE__ */ new Map(), Y = (e, t) => {
		let n = lp.get(e);
		n ? n.push(t) : lp.set(e, [t]);
	}, X = () => {
		if (J || !ap || op || !q) throw Error("worker not ready");
	}, up = (e) => {
		switch (e.data.type) {
			case "init-wasm":
				J = !1, e.data.err ? (op = !0, cp[1](e.data.err)) : (ap = !0, cp[0]()), sp &&= (URL.revokeObjectURL(sp), void 0);
				break;
			case "init-ep":
			case "copy-from":
			case "create":
			case "release":
			case "run":
			case "end-profiling": {
				let t = lp.get(e.data.type);
				e.data.err ? t.shift()[1](e.data.err) : t.shift()[0](e.data.out);
			}
		}
	}, dp = async () => {
		if (!ap) {
			if (J) throw Error("multiple calls to 'initWasm()' detected.");
			if (op) throw Error("previous call to 'initWasm()' failed.");
			if (J = !0, K()) return new Promise((e, t) => {
				q?.terminate(), il().then(([n, r]) => {
					try {
						q = r, q.onerror = (e) => t(e), q.onmessage = up, cp = [e, t];
						let i = {
							type: "init-wasm",
							in: E
						};
						if (!i.in.wasm.wasmPaths && n) {
							let e = lc();
							e && (i.in.wasm.wasmPaths = e);
						}
						q.postMessage(i), sp = n;
					} catch (e) {
						t(e);
					}
				}, t);
			});
			try {
				await ru(E.wasm), await ef(E), ap = !0;
			} catch (e) {
				throw op = !0, e;
			} finally {
				J = !1;
			}
		}
	}, em = async (e) => {
		if (K()) return X(), new Promise((t, n) => {
			Y("init-ep", [t, n]);
			let r = {
				type: "init-ep",
				in: {
					epName: e,
					env: E
				}
			};
			q.postMessage(r);
		});
		await tf(E, e);
	}, tm = async (e) => K() ? (X(), new Promise((t, n) => {
		Y("copy-from", [t, n]);
		let r = {
			type: "copy-from",
			in: { buffer: e }
		};
		q.postMessage(r, [e.buffer]);
	})) : af(e), nm = async (e, t) => {
		if (K()) {
			if (t?.preferredOutputLocation) throw Error("session option \"preferredOutputLocation\" is not supported for proxy.");
			return X(), new Promise((n, r) => {
				Y("create", [n, r]);
				let i = {
					type: "create",
					in: {
						model: e,
						options: { ...t }
					}
				}, a = [];
				e instanceof Uint8Array && a.push(e.buffer), q.postMessage(i, a);
			});
		}
		return of(e, t);
	}, rm = async (e) => {
		if (K()) return X(), new Promise((t, n) => {
			Y("release", [t, n]);
			let r = {
				type: "release",
				in: e
			};
			q.postMessage(r);
		});
		sf(e);
	}, im = async (e) => {
		if (K()) throw Error("LoRA adapter is not supported for proxy.");
		let t = typeof e == "string" ? await ld(e) : e;
		return uf(t);
	}, am = async (e) => {
		if (K()) throw Error("LoRA adapter is not supported for proxy.");
		df(e);
	}, om = async (e, t, n, r, i, a, o) => {
		if (K()) {
			if (o.length > 0) throw Error("LoRA adapter is not supported for proxy.");
			if (n.some((e) => e[3] !== "cpu")) throw Error("input tensor on GPU is not supported for proxy.");
			if (i.some((e) => e)) throw Error("pre-allocated output tensor is not supported for proxy.");
			return X(), new Promise((i, o) => {
				Y("run", [i, o]);
				let s = n, c = {
					type: "run",
					in: {
						sessionId: e,
						inputIndices: t,
						inputs: s,
						outputIndices: r,
						options: a
					}
				};
				q.postMessage(c, rp(s));
			});
		}
		return tp(e, t, n, r, i, a, o);
	}, sm = async (e) => {
		if (K()) return X(), new Promise((t, n) => {
			Y("end-profiling", [t, n]);
			let r = {
				type: "end-profiling",
				in: e
			};
			q.postMessage(r);
		});
		np(e);
	};
}), lm, um = S(() => {
	F(), cm(), lm = class {
		async loadAdapter(e) {
			D(), this.adapterId = await im(e), O();
		}
		async dispose() {
			return am(this.adapterId);
		}
	};
}), dm, eh, th, nh = S(() => {
	F(), um(), cm(), cd(), ec(), ud(), dm = (e, t) => {
		switch (e.location) {
			case "cpu": return [
				e.type,
				e.dims,
				e.data,
				"cpu"
			];
			case "gpu-buffer": return [
				e.type,
				e.dims,
				{ gpuBuffer: e.gpuBuffer },
				"gpu-buffer"
			];
			case "ml-tensor": return [
				e.type,
				e.dims,
				{ mlTensor: e.mlTensor },
				"ml-tensor"
			];
			default: throw Error(`invalid data location: ${e.location} for ${t()}`);
		}
	}, eh = (e) => {
		switch (e[3]) {
			case "cpu": return new N(e[0], e[2], e[1]);
			case "gpu-buffer": {
				let t = e[0];
				if (!ad(t)) throw Error(`not supported data type: ${t} for deserializing GPU tensor`);
				let { gpuBuffer: n, download: r, dispose: i } = e[2];
				return N.fromGpuBuffer(n, {
					dataType: t,
					dims: e[1],
					download: r,
					dispose: i
				});
			}
			case "ml-tensor": {
				let t = e[0];
				if (!od(t)) throw Error(`not supported data type: ${t} for deserializing MLTensor tensor`);
				let { mlTensor: n, download: r, dispose: i } = e[2];
				return N.fromMLTensor(n, {
					dataType: t,
					dims: e[1],
					download: r,
					dispose: i
				});
			}
			default: throw Error(`invalid data location: ${e[3]}`);
		}
	}, th = class {
		async fetchModelAndCopyToWasmMemory(e) {
			return tm(await ld(e));
		}
		async loadModel(e, t) {
			D();
			let n;
			n = typeof e == "string" ? await this.fetchModelAndCopyToWasmMemory(e) : e, [this.sessionId, this.inputNames, this.outputNames, this.inputMetadata, this.outputMetadata] = await nm(n, t), O();
		}
		async dispose() {
			return rm(this.sessionId);
		}
		async run(e, t, n, r = []) {
			D();
			let i = r.map((e) => {
				if (!(e instanceof lm)) throw Error("LoRA adapter was not created by the WebAssembly backend.");
				return e.adapterId;
			}), a = [], o = [];
			Object.entries(e).forEach((e) => {
				let t = e[0], n = e[1], r = this.inputNames.indexOf(t);
				if (r === -1) throw Error(`invalid input '${t}'`);
				a.push(n), o.push(r);
			});
			let s = [], c = [];
			Object.entries(t).forEach((e) => {
				let t = e[0], n = e[1], r = this.outputNames.indexOf(t);
				if (r === -1) throw Error(`invalid output '${t}'`);
				s.push(n), c.push(r);
			});
			let l = a.map((e, t) => dm(e, () => `input "${this.inputNames[o[t]]}"`)), u = s.map((e, t) => e ? dm(e, () => `output "${this.outputNames[c[t]]}"`) : null), d = await om(this.sessionId, o, l, c, u, n, i), f = {};
			for (let e = 0; e < d.length; e++) f[this.outputNames[c[e]]] = s[e] ?? eh(d[e]);
			return O(), f;
		}
		startProfiling() {}
		endProfiling() {
			sm(this.sessionId);
		}
	};
}), rh, ih = S(() => {
	rh = (e) => {
		if (e?.epContextDataRead) throw Error("session option \"epContextDataRead\" is not supported by ONNX Runtime Web");
	};
}), ah = {};
dr(ah, {
	OnnxruntimeWebAssemblyBackend: () => sh,
	initializeFlags: () => oh,
	wasmBackend: () => ch
});
var oh, sh, ch, lh = S(() => {
	F(), um(), cm(), nh(), ih(), oh = () => {
		(typeof E.wasm.initTimeout != "number" || E.wasm.initTimeout < 0) && (E.wasm.initTimeout = 0);
		let e = E.wasm.simd;
		if (typeof e != "boolean" && e !== void 0 && e !== "fixed" && e !== "relaxed" && (console.warn(`Property "env.wasm.simd" is set to unknown value "${e}". Reset it to \`false\` and ignore SIMD feature checking.`), E.wasm.simd = !1), typeof E.wasm.proxy != "boolean" && (E.wasm.proxy = !1), typeof E.wasm.trace != "boolean" && (E.wasm.trace = !1), typeof E.wasm.numThreads != "number" || !Number.isInteger(E.wasm.numThreads) || E.wasm.numThreads <= 0) {
			if (typeof self < "u" && !self.crossOriginIsolated) E.wasm.numThreads = 1;
			else {
				let e = typeof navigator > "u" ? ur("node:os").cpus().length : navigator.hardwareConcurrency;
				E.wasm.numThreads = Math.min(4, Math.ceil((e || 1) / 2));
			}
		}
	}, sh = class {
		async init(e) {
			oh(), await dp(), await em(e);
		}
		async createInferenceSessionHandler(e, t) {
			rh(t);
			let n = new th();
			return await n.loadModel(e, t), n;
		}
		async createLoraAdapterHandler(e) {
			let t = new lm();
			return await t.loadAdapter(e), t;
		}
	}, ch = new sh();
});
F(), F(), F();
{
	let e = (lh(), ti(ah)).wasmBackend;
	ri("cpu", e, 10), ri("wasm", e, 10);
}
Object.defineProperty(E.versions, "web", {
	value: "1.31.1",
	enumerable: !0
});
// src/wakeword.ts
var uh = {
	io_broker: "io_broker.onnx",
	hey_jarvis: "hey_jarvis_v0.1.onnx",
	alexa: "alexa_v0.1.onnx",
	hey_mycroft: "hey_mycroft_v0.1.onnx",
	hey_rhasspy: "hey_rhasspy_v0.1.onnx"
}, Z = 32, dh = 76, eg = 8, tg = 96, ng = 16, rg = class {
	mel;
	embedding;
	classifiers = [];
	melRows = [];
	melProcessed = 0;
	embeddings = [];
	threshold = .5;
	async initialize(e) {
		await this.dispose(), E.wasm.numThreads = 1, E.wasm.proxy = !1, E.wasm.wasmPaths = {
			mjs: new URL("wasm/ort-wasm-simd-threaded.mjs", e.assetBase).href,
			wasm: new URL("wasm/ort-wasm-simd-threaded.wasm", e.assetBase).href
		}, this.threshold = Math.max(.01, Math.min(1, e.threshold));
		let t = e.loadAsset || (async (t) => {
			let n = await fetch(new URL(`models/${t}`, e.assetBase));
			if (!n.ok) throw Error(`Could not load model ${t}: HTTP ${n.status}`);
			return new Uint8Array(await n.arrayBuffer());
		});
		try {
			this.mel = await P.create(await t("melspectrogram.onnx")), this.embedding = await P.create(await t("embedding_model.onnx"));
			for (let n of e.names) {
				let r = uh[n], i = r ? await P.create(await t(r)) : await P.create(await e.getUploadedModel(n));
				this.classifiers.push({
					name: n,
					session: i
				});
			}
			if (!this.classifiers.length) throw Error("No wake word model selected");
		} catch (e) {
			throw await this.dispose(), e;
		}
	}
	async processAudio(e) {
		if (!this.mel || !this.embedding || !this.classifiers.length) throw Error("Wake word engine not initialized");
		let t = Float32Array.from(e, (e) => Math.round(Math.max(-1, Math.min(1, e)) * 32767)), n = (await this.mel.run({ [this.mel.inputNames[0]]: new N("float32", t, [1, t.length]) }))[this.mel.outputNames[0]], r = n.data, i = Number(n.dims[2]);
		if (!Number.isInteger(i) || r.length < i * Z) throw Error("Unexpected mel model output");
		for (let e = 0; e < i; e++) {
			let t = new Float32Array(Z);
			for (let n = 0; n < Z; n++) t[n] = r[e * Z + n] / 10 + 2;
			this.melRows.push(t);
		}
		for (; this.melProcessed + dh <= this.melRows.length;) {
			let e = /* @__PURE__ */ new Float32Array(2432);
			for (let t = 0; t < dh; t++) e.set(this.melRows[this.melProcessed + t], t * Z);
			let t = (await this.embedding.run({ [this.embedding.inputNames[0]]: new N("float32", e, [
				1,
				dh,
				Z,
				1
			]) }))[this.embedding.outputNames[0]].data;
			if (t.length < tg) throw Error("Unexpected embedding model output");
			this.embeddings.push(t.slice(0, tg)), this.melProcessed += eg;
		}
		if (this.melProcessed > dh) {
			let e = this.melProcessed - dh;
			this.melRows.splice(0, e), this.melProcessed -= e;
		}
		if (this.embeddings.length > 64 && this.embeddings.splice(0, this.embeddings.length - 64), this.embeddings.length < ng) return {
			detected: !1,
			confidence: 0,
			timestamp: Date.now()
		};
		let a = /* @__PURE__ */ new Float32Array(1536);
		for (let e = 0; e < ng; e++) a.set(this.embeddings[this.embeddings.length - ng + e], e * tg);
		let o = {
			name: "",
			confidence: 0
		};
		for (let { name: e, session: t } of this.classifiers) {
			let n = await t.run({ [t.inputNames[0]]: new N("float32", a, [
				1,
				ng,
				tg
			]) }), r = Number(n[t.outputNames[0]].data[0]);
			r > o.confidence && (o = {
				name: e,
				confidence: r
			});
		}
		return {
			detected: o.confidence >= this.threshold,
			confidence: o.confidence,
			timestamp: Date.now(),
			name: o.name
		};
	}
	reset() {
		this.melRows = [], this.melProcessed = 0, this.embeddings = [];
	}
	async dispose() {
		let e = [
			this.mel,
			this.embedding,
			...this.classifiers.map((e) => e.session)
		];
		this.mel = void 0, this.embedding = void 0, this.classifiers = [], this.reset(), await Promise.all(e.filter((e) => !!e).map((e) => e.release()));
	}
}, 
// src/processors.ts
ig = /* @__PURE__ */ new Set([
	"success",
	"clarification",
	"cancelled",
	"rejected",
	"error"
]);
function ag(e) {
	if (!e || typeof e != "object") throw Error("No response from smart-text2command");
	return !("status" in e) && "message" in e && e.message && typeof e.message == "object" ? e.message : e;
}
var og = class {
	transport;
	instance;
	mode;
	sessionId = crypto.randomUUID();
	clarificationId = "";
	pending = Promise.resolve();
	constructor(e, t, n) {
		if (this.transport = e, this.instance = t, this.mode = n, !/^smart-text2command\.\d+$/.test(t)) throw Error("Invalid smart-text2command instance");
	}
	process(e) {
		let t = this.pending.then(() => this.processOne(e));
		return this.pending = t.then(() => void 0, () => void 0), t;
	}
	async processOne(e) {
		let t = e.trim();
		if (!t || t.length > 1e3) throw Error("Recognized text must contain 1 to 1000 characters");
		let n = {
			requestId: crypto.randomUUID(),
			sessionId: this.sessionId,
			text: t,
			mode: this.mode
		};
		this.clarificationId && (n.clarificationId = this.clarificationId);
		let r, i, a;
		try {
			i = await Promise.race([this.transport.sendTo(this.instance, "processText", n), new Promise((e, t) => {
				r = setTimeout(() => t(/* @__PURE__ */ Error("smart-text2command timed out")), 3e4);
			})]);
		} catch (e) {
			throw this.clarificationId = "", e;
		} finally {
			r && clearTimeout(r);
		}
		try {
			a = ag(i);
		} catch (e) {
			throw this.clarificationId = "", e;
		}
		if (typeof a.error == "string") throw this.clarificationId = "", Error(`smart-text2command: ${a.error}`);
		if (!ig.has(a.status) || typeof a.response != "string") throw this.clarificationId = "", Error("Invalid smart-text2command response");
		let o = a.status;
		if (o === "clarification" && typeof a.clarification?.id != "string") throw this.clarificationId = "", Error("Invalid smart-text2command clarification");
		return this.clarificationId = o === "clarification" && typeof a.clarification?.id == "string" ? a.clarification.id : "", {
			text: a.response,
			status: o
		};
	}
}, sg = "vis-wakeword", cg = class {
	transport;
	instance;
	spoken;
	pending = Promise.resolve();
	constructor(e, t, n) {
		if (this.transport = e, this.instance = t, this.spoken = n, !/^assistant\.\d+$/.test(t)) throw Error("Invalid assistant instance");
	}
	process(e) {
		let t = this.pending.then(() => this.processOne(e));
		return this.pending = t.then(() => void 0, () => void 0), t;
	}
	async processOne(e) {
		let t = e.trim();
		if (!t || t.length > 1e3) throw Error("Recognized text must contain 1 to 1000 characters");
		let n, r;
		try {
			r = await Promise.race([this.transport.sendTo(this.instance, "ask", {
				text: t,
				source: sg,
				spoken: this.spoken
			}), new Promise((e, t) => {
				n = setTimeout(() => t(/* @__PURE__ */ Error("assistant timed out")), 12e4);
			})]);
		} finally {
			n && clearTimeout(n);
		}
		if (!r || typeof r != "object") throw Error("No response from assistant");
		let i = r;
		if (!("answer" in i) && !("error" in i) && i.message && typeof i.message == "object" && (i = i.message), typeof i.error == "string") throw Error(`assistant: ${i.error}`);
		if (typeof i.answer != "string") throw Error("Invalid assistant response");
		return {
			text: i.answer,
			status: "success"
		};
	}
};
function lg(e, t, n, r, i = !1) {
	if (e === "smart-text2command") return new og(t, n, r);
	if (e === "assistant") return new cg(t, n, i);
}
// src/serverSpeech.ts
var ug = class {
	audio;
	url;
	activity;
	generation = 0;
	async speak(e, t, n, r, i, a) {
		if (!n.trim()) return "unavailable";
		this.cancel();
		let o = ++this.generation;
		this.activity = i, i(!0);
		try {
			let s = await e.sendTo(t, "synthesize", {
				text: n,
				...r ? { voice: r } : {}
			});
			if (o !== this.generation) return "cancelled";
			if (s?.error) throw Error(s.error);
			if (!s?.audio || s.mimeType !== "audio/wav") throw Error("The adapter returned no WAV audio");
			let c = Uint8Array.from(atob(s.audio), (e) => e.charCodeAt(0));
			if (!c.length || c.length > 8388608) throw Error("The WAV size is invalid");
			this.url = URL.createObjectURL(new Blob([c.buffer], { type: "audio/wav" }));
			let l = new Audio(this.url);
			this.audio = l;
			let u = () => {
				o === this.generation && (this.audio = void 0, this.activity = void 0, this.url && URL.revokeObjectURL(this.url), this.url = void 0, i(!1));
			};
			return l.onended = u, l.onerror = () => {
				o === this.generation && (u(), a("Audio playback failed"));
			}, await l.play(), o === this.generation ? "spoken" : "cancelled";
		} catch (e) {
			return o === this.generation ? (this.cancel(), a(e.message), "unavailable") : "cancelled";
		}
	}
	cancel() {
		++this.generation, this.audio &&= (this.audio.pause(), this.audio.onended = null, this.audio.onerror = null, void 0), this.url && URL.revokeObjectURL(this.url), this.url = void 0, this.activity?.(!1), this.activity = void 0;
	}
}, 
// src/service.ts
dg = (e) => {
	let t = Number(e);
	return Number.isFinite(t) ? Math.max(1, Math.min(200, Math.floor(t))) : 50;
}, Q = new class {
	createEngine;
	speech;
	listeners = /* @__PURE__ */ new Set();
	snapshot = {
		phase: "disabled",
		enabled: !1,
		level: 0,
		text: "",
		error: "",
		wakeword: "",
		chat: []
	};
	socket;
	options;
	context;
	stream;
	source;
	node;
	engine;
	ring;
	vad;
	client;
	wakeQueue = [];
	pumping = !1;
	afterWake = [];
	generation = 0;
	segments = /* @__PURE__ */ new Map();
	lastLevelAt = 0;
	activeAt = 0;
	processor;
	processorKey = "";
	speechActive = !1;
	serverSpeech = new ug();
	constructor(e = () => new rg(), t = new it()) {
		this.createEngine = e, this.speech = t;
	}
	subscribe(e) {
		return this.listeners.add(e), e(this.snapshot), () => {
			this.listeners.delete(e), this.listeners.size || this.disable();
		};
	}
	get state() {
		return this.snapshot;
	}
	updateDeliveryOptions(e) {
		this.options && this.snapshot.enabled && (this.options.speechEnabled && (!e.speechEnabled || this.options.speechEngine !== e.speechEngine) && (this.speech.cancel(), this.serverSpeech.cancel(), this.speechActive = !1, this.wakeQueue = [], this.ring?.clear(), this.engine?.reset()), this.options = {
			...this.options,
			processorType: e.processorType,
			processorInstance: e.processorInstance,
			maxChatMessages: e.maxChatMessages,
			speechEnabled: e.speechEnabled,
			speechLanguage: e.speechLanguage,
			speechVoiceURI: e.speechVoiceURI,
			speechEngine: e.speechEngine,
			speechServerVoice: e.speechServerVoice
		}, this.trimChat());
	}
	setChatLimit(e) {
		this.chatRetentionLimit = dg(e), this.trimChat();
	}
	chatRetentionLimit = 50;
	trimChat() {
		this.snapshot.chat.length > this.chatRetentionLimit && this.publish({ chat: this.snapshot.chat.slice(-this.chatRetentionLimit) });
	}
	publish(e) {
		this.snapshot = {
			...this.snapshot,
			...e
		};
		for (let e of this.listeners) e(this.snapshot);
	}
	async enable(e, t) {
		if (this.snapshot.enabled || this.snapshot.phase === "initializing") return;
		let n = ++this.generation;
		e !== this.socket && (this.processor = void 0, this.processorKey = ""), this.socket = e, this.options = t, this.setChatLimit(t.maxChatMessages), this.publish({
			phase: "initializing",
			error: "",
			text: "",
			enabled: !1
		});
		try {
			if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) throw Error("A secure browser context with microphone and AudioWorklet is required");
			if (t.mode !== "ptt") {
				let r = await e.sendTo(t.parakeet, "getWakewordConfig", {});
				if (!r || r.error) throw Error(r?.error || "Parakeet adapter unavailable");
				let i = this.engine = this.createEngine(), a = import.meta.url.slice(0, import.meta.url.lastIndexOf("/") + 1);
				if (await i.initialize({
					names: r.names?.length ? r.names : ["io_broker"],
					threshold: r.threshold || .5,
					assetBase: a,
					getUploadedModel: async (n) => {
						let r = await e.sendTo(t.parakeet, "getWakewordModel", { name: n });
						if (!r?.base64) throw Error(r?.error || `Could not load ${n}`);
						let i = atob(r.base64);
						return Uint8Array.from(i, (e) => e.charCodeAt(0));
					}
				}), n !== this.generation) {
					await i.dispose();
					return;
				}
			}
			if (n !== this.generation) return;
			let r = new AudioContext({ sampleRate: nr });
			this.context = r, await r.resume();
			let i = await navigator.mediaDevices.getUserMedia({ audio: {
				deviceId: t.microphone ? { ideal: t.microphone } : void 0,
				channelCount: 1,
				echoCancellation: !0,
				noiseSuppression: !0,
				autoGainControl: !0
			} }), a;
			if (this.stream = i, n !== this.generation) {
				i.getTracks().forEach((e) => e.stop()), await r.close();
				return;
			}
			try {
				a = r.createMediaStreamSource(i);
			} catch {
				await r.close(), r = new AudioContext(), this.context = r, await r.resume(), a = r.createMediaStreamSource(i);
			}
			if (r.sampleRate < 16e3) throw Error("Microphone sample rate below 16 kHz is unsupported");
			let o = import.meta.url.slice(0, import.meta.url.lastIndexOf("/") + 1);
			if (await r.audioWorklet.addModule(new URL("wakeword-capture.js", o).href), n !== this.generation) {
				i.getTracks().forEach((e) => e.stop()), await r.close();
				return;
			}
			let s = new AudioWorkletNode(r, "wakeword-capture");
			s.port.onmessage = ({ data: e }) => {
				e.pcm && n === this.generation && this.onAudio(new Float32Array(e.pcm));
			}, a.connect(s), s.connect(r.destination), i.getAudioTracks().forEach((e) => {
				e.onended = () => void this.disable();
			}), this.context = r, this.stream = i, this.source = a, this.node = s, this.ring = new rr(Math.round(nr * t.ringBufferMs / 1e3)), this.publish({
				enabled: !0,
				phase: "listening"
			});
		} catch (e) {
			n === this.generation && (await this.release(), this.publish({
				enabled: !1,
				phase: "error",
				error: e.message
			}));
		}
	}
	async disable() {
		++this.generation, await this.release(), this.publish({
			enabled: !1,
			phase: "disabled",
			level: 0,
			wakeword: ""
		});
	}
	connectionLost(e) {
		(this.snapshot.enabled || this.snapshot.phase === "initializing") && this.fail(Error(e));
	}
	async release() {
		this.speech.cancel(), this.serverSpeech.cancel(), this.speechActive = !1, this.wakeQueue = [], this.afterWake = [];
		let e = this.client;
		this.client = void 0;
		let t = e?.cancel();
		this.stream?.getTracks().forEach((e) => e.stop()), this.stream = void 0, this.node?.port.postMessage("stop"), this.node?.disconnect(), this.node = void 0, this.source?.disconnect(), this.source = void 0;
		let n = this.context;
		this.context = void 0, n && n.state !== "closed" && await n.close().catch(() => {});
		let r = this.engine;
		this.engine = void 0, r && await r.dispose(), this.ring?.clear(), this.ring = void 0, this.vad = void 0, await t;
	}
	async pushToTalk(e, t) {
		this.snapshot.enabled || await this.enable(e, t), this.snapshot.phase === "listening" && this.activate("push-to-talk");
	}
	onAudio(e) {
		this.ring?.push(e);
		let t = Date.now();
		t - this.lastLevelAt >= 100 && (this.lastLevelAt = t, this.publish({ level: Math.min(1, Math.sqrt(Math.sqrt(e.reduce((e, t) => e + t * t, 0) / e.length)) * 2.5) }));
		let n = this.snapshot.phase;
		n === "listening" && this.speechActive ? this.ring?.clear() : n === "listening" && this.engine ? (this.wakeQueue.push(e), this.wakeQueue.length > 12 && this.wakeQueue.shift(), this.pumpWake()) : n === "activated" ? (this.afterWake.push(e), this.afterWake.length > 100 && this.fail(/* @__PURE__ */ Error("Audio start is too slow"))) : n === "recording" && this.record(e);
	}
	async pumpWake() {
		if (!this.pumping && this.engine) {
			this.pumping = !0;
			try {
				for (; this.wakeQueue.length && this.snapshot.phase === "listening";) {
					let e = await this.engine.processAudio(this.wakeQueue.shift());
					if (e.detected) {
						this.wakeQueue = [], this.activate(e.name || "wakeword");
						break;
					}
				}
			} catch (e) {
				this.fail(e);
			} finally {
				this.pumping = !1;
			}
		}
	}
	async activate(e) {
		let t = this.socket, n = this.options;
		if (!t || !n || this.snapshot.phase !== "listening") return;
		this.publish({
			phase: "activated",
			wakeword: e,
			text: ""
		}), n.activationTone && this.tone(880), this.activeAt = Date.now(), this.segments.clear();
		let r = this.generation, i = n.stripWakeword ? /* @__PURE__ */ new Float32Array() : this.ring?.snapshot() || /* @__PURE__ */ new Float32Array(), a = this.client = new ar((e) => t.sendTo(n.parakeet, "live", e), (e) => this.onEvent(e), (e) => this.fail(e));
		try {
			if (await a.start(), r !== this.generation || this.client !== a) {
				await a.cancel();
				return;
			}
			this.vad = new ir(n), this.publish({ phase: "recording" }), i.length && a.push(i);
			let e = this.afterWake.splice(0);
			for (let t of e) this.record(t);
		} catch (e) {
			this.fail(e);
		}
	}
	record(e) {
		this.client?.push(e);
		let t = this.vad?.push(e);
		(t === "done" || t === "no-speech") && this.finishRecording();
	}
	finishRecording() {
		this.snapshot.phase === "recording" && (this.publish({ phase: "processing" }), this.options?.completionTone && this.tone(660), this.client?.stop());
	}
	tone(e) {
		let t = this.context;
		if (!t || t.state !== "running") return;
		let n = t.createOscillator(), r = t.createGain();
		n.type = "sine", n.frequency.value = e, r.gain.setValueAtTime(1e-4, t.currentTime), r.gain.exponentialRampToValueAtTime(.08, t.currentTime + .015), r.gain.exponentialRampToValueAtTime(1e-4, t.currentTime + .12), n.connect(r), r.connect(t.destination), n.onended = () => {
			n.disconnect(), r.disconnect();
		}, n.start(), n.stop(t.currentTime + .13);
	}
	onEvent(e) {
		if (e.type === "transcript" && typeof e.segment == "number") this.segments.get(e.segment)?.final || this.segments.set(e.segment, {
			text: e.correctedText || e.text || "",
			final: !!e.final
		}), (this.options?.showInterim || e.final) && this.publish({ text: this.joinText() });
		else if (e.type === "done") {
			let e = this.joinText();
			this.publish({
				phase: "result",
				text: e
			}), e && this.deliver(e), this.client = void 0, this.vad = void 0, this.ring?.clear(), this.engine?.reset(), window.setTimeout(() => {
				this.snapshot.phase === "result" && this.publish({
					phase: "listening",
					wakeword: ""
				});
			}, 1200);
		} else e.type === "error" && this.fail(Error(e.message || "Parakeet error"));
	}
	joinText() {
		return [...this.segments].sort(([e], [t]) => e - t).map(([, e]) => e.text).filter(Boolean).join(" ").trim();
	}
	async deliver(e) {
		let t = this.socket, n = this.options;
		if (t && n && (this.appendChat({
			role: "user",
			text: e,
			timestamp: this.activeAt
		}), n.processorType !== "none")) {
			let r = this.appendChat({
				role: "processor",
				text: "",
				timestamp: Date.now(),
				status: "pending",
				source: n.processorInstance || n.processorType
			});
			try {
				let i = `${n.processorType}/${n.processorInstance}/execute/${n.speechEnabled}`;
				this.processorKey === i && this.processor || (this.processor = lg(n.processorType, t, n.processorInstance, "execute", n.speechEnabled), this.processorKey = i);
				let a = await this.processor.process(e);
				this.updateChat(r, {
					text: a.text,
					status: a.status
				});
				let o = this.options;
				if (o?.speechEnabled && this.snapshot.enabled && a.text.trim()) {
					let e = (e) => {
						this.speechActive = e, this.wakeQueue = [], this.ring?.clear(), this.engine?.reset();
					}, n = (e) => {
						this.snapshot.enabled && this.publish({ error: `Speech synthesis failed (${e})` });
					};
					(o.speechEngine === "server" ? await this.serverSpeech.speak(t, o.parakeet, a.text, o.speechServerVoice || "", e, n) : await this.speech.speak(a.text, o.speechLanguage, e, o.speechVoiceURI, n)) === "unavailable" && this.snapshot.enabled && o.speechEngine !== "server" && this.publish({ error: `Speech voice unavailable for ${o.speechVoiceURI || o.speechLanguage}` });
				}
			} catch (e) {
				this.updateChat(r, {
					text: e.message,
					status: "error"
				}), this.publish({ error: e.message });
			}
		}
	}
	appendChat(e) {
		let t = crypto.randomUUID();
		return this.publish({ chat: [...this.snapshot.chat, {
			id: t,
			...e
		}].slice(-this.chatRetentionLimit) }), t;
	}
	updateChat(e, t) {
		this.publish({ chat: this.snapshot.chat.map((n) => n.id === e ? {
			...n,
			...t
		} : n) });
	}
	fail(e) {
		this.publish({
			phase: "error",
			error: e.message
		}), this.disableAfterError();
	}
	async disableAfterError() {
		++this.generation, await this.release(), this.publish({
			enabled: !1,
			level: 0
		});
	}
}(), 
// src/styles.ts
e_ = "\n:host { display:block; width:100%; height:100%; color:inherit; font:inherit; }\n* { box-sizing:border-box; }\n.wakeword { width:100%; height:100%; min-height:0; display:flex; flex-direction:column; padding:var(--wakeword-padding, 16px); background:transparent; color:inherit; font:inherit; text-align:inherit; overflow:auto; }\n.wakeword.with-chat { overflow:hidden; }\n.top { position:relative; display:flex; align-items:center; gap:16px; }\n.mic { width:64px; height:64px; border:0; border-radius:50%; background:color-mix(in srgb, currentColor 12%, transparent); color:inherit; font:inherit; cursor:pointer; display:grid; place-items:center; flex:none; }\n.mic.on { background:var(--wake-accent, var(--iob-primary, #2563eb)); color:var(--iob-primary-contrast, #fff); box-shadow:0 0 0 5px color-mix(in srgb, var(--wake-accent, var(--iob-primary, #2563eb)) 18%, transparent); }\n.mic:disabled { opacity:.55; cursor:default; }\n.mic svg { width:34px; height:34px; fill:currentColor; }\n.status { display:flex; flex-direction:column; gap:4px; min-width:0; }\n.status strong { font-weight:inherit; }\n.status small { opacity:.7; }\n.meter { height:5px; background:color-mix(in srgb,currentColor 15%,transparent); border-radius:99px; margin-top:16px; overflow:hidden; }\n.meter span { display:block; height:100%; background:var(--wake-accent, var(--iob-primary, #2563eb)); transition:width .1s linear; }\n.voice-settings { margin-left:auto; flex:none; }\n.voice-settings summary { display:grid; place-items:center; width:34px; height:34px; list-style:none; border:1px solid var(--iob-divider, rgba(128,128,128,.25)); border-radius:var(--iob-border-radius, 6px); cursor:pointer; }\n.voice-settings summary::-webkit-details-marker { display:none; }\n.voice-settings summary:focus-visible { outline:2px solid var(--wake-accent, var(--iob-primary, #2563eb)); outline-offset:2px; }\n.voice-settings summary svg { width:21px; height:21px; fill:currentColor; }\n.voice-panel { position:absolute; z-index:10; top:100%; right:0; width:min(290px, 100%); padding:10px; background:var(--iob-paper, var(--iob-background, #fff)); border:1px solid var(--iob-divider, rgba(128,128,128,.25)); border-radius:var(--iob-border-radius, 6px); box-shadow:0 4px 16px rgba(0,0,0,.2); }\n.voice-picker { display:flex; flex-direction:column; align-items:stretch; gap:6px; min-width:0; }\n.voice-picker select { width:100%; min-width:0; padding:4px; color:inherit; background:var(--iob-paper, var(--iob-background, #fff)); border:1px solid var(--iob-divider, rgba(128,128,128,.25)); border-radius:var(--iob-border-radius, 6px); font:inherit; }\n.voice-picker small { font-size:.8em; }\n.text { margin:14px 0 0; overflow-wrap:anywhere; }\n.with-chat .text { max-height:3em; overflow-y:auto; }\n.error { color:var(--iob-error, #dc2626); margin:12px 0 0; }\n.chat { flex:1 1 0; min-height:0; margin-top:12px; padding:8px; overflow-y:auto; overscroll-behavior:contain; border:1px solid var(--iob-divider, rgba(128,128,128,.25)); border-radius:var(--iob-border-radius, 6px); }\n.chat-content { min-height:100%; }\n.chat-entry { max-width:90%; margin:0 0 10px; padding:6px 9px; border-radius:var(--iob-border-radius, 6px); background:var(--iob-paper, rgba(128,128,128,.08)); overflow-wrap:anywhere; }\n.chat-entry.user { margin-left:auto; background:color-mix(in srgb, var(--wake-accent, var(--iob-primary, #2563eb)) 14%, transparent); }\n.chat-entry.error { color:var(--iob-error, #dc2626); }\n.chat-entry p { margin:3px 0 0; white-space:pre-wrap; }\n.chat-source { font-size:.8em; opacity:.7; }\n.chat-empty { margin:0; opacity:.65; }\n.actions { display:flex; gap:8px; margin-top:14px; }\n.actions button { border:1px solid var(--wake-accent, var(--iob-primary, #2563eb)); color:var(--wake-accent, var(--iob-primary, #2563eb)); background:transparent; border-radius:var(--iob-border-radius, 6px); padding:6px 12px; cursor:pointer; font:inherit; }\n.actions button:disabled { opacity:.5; }\n.compact { padding:var(--wakeword-padding, 8px); }\n.compact .mic { width:42px; height:42px; }\n.compact .mic svg { width:25px; height:25px; }\n.compact .meter { margin-top:8px; }\n@media (prefers-reduced-motion:reduce) { .meter span { transition:none; } }\n", 
// src/WakewordElement.tsx
t_ = (e, t) => {
	let n = (e || `${t}.0`).replace(/^system\.adapter\./, "");
	return RegExp(`^${t.replaceAll("-", "\\-")}\\.\\d+$`).test(n) ? n : `${t}.0`;
}, $ = (e, t) => Number.isFinite(Number(e)) ? Number(e) : t, n_ = (e) => {
	let t = e.processorType === "smart-text2command" || e.processorType === "assistant" ? e.processorType : "none";
	if (t === "none") return {
		processorType: t,
		processorInstance: ""
	};
	let n = ((t === "assistant" ? e.assistantInstance : e.processorInstance) || "").replace(/^system\.adapter\./, "");
	return {
		processorType: t,
		processorInstance: RegExp(`^${t.replaceAll("-", "\\-")}\\.\\d+$`).test(n) ? n : ""
	};
};
(function(e, t) {
	let n = e;
	customElements.get(n) || customElements.define(n, t);
})("iob-wakeword", class extends tt {
	#e;
	#t;
	#n = !1;
	#r = null;
	#i = Q.state;
	#a = nt;
	#o = "";
	#s = !1;
	constructor() {
		super();
		let e = this.attachShadow({ mode: "open" }), t = document.createElement("style");
		t.textContent = e_;
		let n = document.createElement("div");
		n.style.height = "100%", e.append(t, n), this.#e = _(n);
	}
	disconnectedCallback() {
		this.#t?.(), this.#t = void 0, this.#n = !1, this.#r = null, this.#s = !1, this.#o = "", this.#a = nt, super.disconnectedCallback();
	}
	getStateIds(e) {
		return [`system.adapter.${t_(e.parakeet, "voice")}.alive`];
	}
	render() {
		if (!this.#s) {
			this.#s = !0;
			let e = this.closest(".vis-widget")?.id || this.id;
			if (e) {
				this.#o = `iob-wakeword:voice:${location.pathname}:${e}`;
				try {
					let e = localStorage.getItem(this.#o);
					this.#a = e && e !== "__widget_default__" ? e : nt;
				} catch {}
			}
		}
		this.#t ||= Q.subscribe((e) => {
			this.#i = e, this.#u();
		}), Q.setChatLimit(this.settings.maxChatMessages ?? 50), this.editMode && Q.state.enabled && Q.disable(), !this.editMode && this.socket && Q.updateDeliveryOptions(this.#c());
		let e = t_(this.settings.parakeet, "voice");
		if (this.states[`system.adapter.${e}.alive`]?.val === !1 && Q.connectionLost("Adapter is not running"), this.socket !== this.#r) {
			let e = this.#r;
			if (this.#r = this.socket, this.#n = !1, e && Q.state.enabled) {
				Q.disable().then(() => {
					this.isConnected && !this.editMode && this.settings.autoStart && this.socket && (this.#n = !0, Q.enable(this.socket, this.#c()));
				}), this.#u();
				return;
			}
		}
		!this.editMode && this.settings.autoStart && !this.#n && this.socket && (this.#n = !0, Q.enable(this.socket, this.#c())), this.#u();
	}
	#c() {
		let e = this.settings;
		return {
			parakeet: t_(e.parakeet, "voice"),
			mode: e.mode || "wakeword",
			microphone: e.microphone || "",
			ringBufferMs: $(e.ringBufferMs, 1e3),
			stripWakeword: !!e.stripWakeword,
			threshold: $(e.threshold, .015),
			minSpeechMs: $(e.minSpeechMs, 250),
			silenceMs: $(e.silenceMs, 1200),
			noSpeechMs: $(e.noSpeechMs, 5e3),
			maxRecordMs: $(e.maxRecordMs, 15e3),
			showInterim: e.showInterim !== !1,
			activationTone: e.activationTone !== !1,
			completionTone: e.completionTone !== !1,
			...n_(e),
			maxChatMessages: dg(e.maxChatMessages),
			speechEnabled: !!e.speechEnabled,
			speechEngine: e.speechEngine === "server" ? "server" : "browser",
			speechServerVoice: e.speechServerVoice || "",
			speechLanguage: this.#l(),
			speechVoiceURI: this.#a === "__auto_local__" ? "" : this.#a
		};
	}
	#l() {
		return function(e) {
			let t = (e || "").toLowerCase().replace("_", "-");
			if (t.startsWith("zh")) return "zh-cn";
			let n = t.split("-")[0];
			return n in an ? n : "en";
		}(this.settings.language && this.settings.language !== "auto" ? this.settings.language : this.systemLang || navigator.language);
	}
	#u() {
		let e = this.settings.accentColor === "#2563eb" ? void 0 : this.settings.accentColor;
		this.#e.render(/* @__PURE__ */ o(tr, {
			snapshot: this.#i,
			mode: this.settings.mode || "wakeword",
			language: this.#l(),
			compact: !!this.settings.compact,
			showText: this.settings.showText !== !1,
			showChat: !!this.settings.showChat,
			maxChatMessages: dg(this.settings.maxChatMessages),
			speechEnabled: !!this.settings.speechEnabled && this.settings.speechEngine !== "server",
			voiceURI: this.#a,
			onVoiceChange: (e) => {
				if (this.#a = e, this.#o) try {
					e === "__auto_local__" ? localStorage.removeItem(this.#o) : localStorage.setItem(this.#o, this.#a);
				} catch {}
				this.socket && Q.state.enabled && Q.updateDeliveryOptions(this.#c()), this.#u();
			},
			accentColor: e,
			editMode: this.editMode,
			onToggle: () => {
				Q.state.enabled ? Q.disable() : this.socket && Q.enable(this.socket, this.#c());
			},
			onPtt: () => {
				this.socket && Q.pushToTalk(this.socket, this.#c());
			},
			onStop: () => Q.finishRecording()
		}));
	}
});
