// src/motion/spring.ts
var { PI: e, abs: t, cos: n, exp: r, max: i, min: a, sign: o, sin: s, sqrt: c, tanh: l } = Math, u = class {
	value;
	target;
	velocity = 0;
	timing;
	constructor(e, t) {
		this.value = this.target = e, this.timing = t;
	}
	to(t, n = this.timing, r = 0) {
		this.timing = n, this.velocity += (t - this.target) * (2 * e / n[0]) ** 2 * r, this.target = t;
	}
	jump(e) {
		this.value = this.target = e, this.velocity = 0;
	}
	step(i, a = .001) {
		let [o, l] = this.timing, u = 2 * e / o, d = l * u, f = this.value - this.target, p = this.velocity + d * f, m = r(-d * i);
		if (l < 1) {
			let e = u * c(1 - l * l), [t, r] = [n(e * i), s(e * i)], a = f * t + p / e * r;
			this.value = this.target + m * a, this.velocity = m * (p * t - e * f * r - d * a);
		} else {
			let e = f + p * i;
			this.value = this.target + m * e, this.velocity = m * (p - d * e);
		}
		return t(this.value - this.target) > a || t(this.velocity) > a * 10 || (this.jump(this.target), !1);
	}
}, d = (e, t = 0, n = 1) => a(n, i(t, e)), f = (e, t, n) => e + (t - e) * n, p = (e, n = 1) => o(e) * 12 * n * (1 - 1 / (.55 * t(e) / 12 + 1));
function m(e, t, n) {
	let r = (n - t) / 3;
	return e < t ? t + r * l(.55 * (e - t) / r) : e > n ? n + r * l(.55 * (e - n) / r) : e;
}
var h = () => matchMedia("(prefers-reduced-motion: reduce)").matches, { abs: g, hypot: _, max: v, min: y, sign: b } = Math, x = .5;
function S(e, t) {
	let n = d((y(e, t) - 44) / 116), r = d((v(e, t) - 44) / 116), i = v(e, t) < 120;
	return {
		lift: i ? 16 : f(16, 4, n),
		stiffness: i ? 2e3 : f(6e3, 24e3, n),
		inside: .25,
		held: [f(.262, .314, r), .625],
		free: [f(.4, .36, r), f(.375, .6, r)],
		glow: i ? 1 : f(1, 0, n),
		glowAround: i ? 1 : f(.3, .2, n)
	};
}
var C = class {
	scaleX = new u(1, [.3, 1]);
	scaleY = new u(1, [.3, 1]);
	x = new u(0, [.3, 1]);
	y = new u(0, [.3, 1]);
	to([e, t, n, r], i) {
		this.scaleX.to(e, i), this.scaleY.to(t, i), this.x.to(n, i), this.y.to(r, i);
	}
	step(e) {
		return [
			this.scaleX.step(e, 1e-5),
			this.scaleY.step(e, 1e-5),
			this.x.step(e, .01),
			this.y.step(e, .01)
		].includes(!0);
	}
}, w = (e, t) => ({
	lift: 0,
	stiffness: 6e3,
	inside: 40 / v(e, t),
	held: [.15, .5],
	free: [.6, .5],
	glow: 0,
	glowAround: .5
}), T = class extends C {
	#e = new u(0, [.1, 1]);
	#t = new u(0, [.1, 1]);
	#n = new u(1, [.5, 1]);
	#r = new u(0, [.15, 1]);
	#i = new u(0, [.15, 1]);
	#a = S(44, 44);
	#o = [44, 44];
	#s;
	#c = 1;
	#l = 0;
	get held() {
		return this.#s !== void 0;
	}
	press(e, t, n, r, i = S(t, n)) {
		this.#a = i, this.#c = r ? x : 1, this.#l = i.lift * (r ? x * y(1, y(t, n) / 44) : 1), this.#o = [t, n], this.#s = e, this.#t.value < .01 && (this.#r.jump(e.x), this.#i.jump(e.y)), this.#n.jump(1), this.#e.to(1, [.1, 1]), this.#t.to(1, [.1, 1]), this.move(e);
	}
	move(e) {
		if (!this.#s) return;
		let [t, n] = this.#o, { stiffness: r, held: i, inside: a } = this.#a, o = {
			x: d(e.x, 0, t),
			y: d(e.y, 0, n)
		}, s = e.x - this.#s.x, c = e.y - this.#s.y;
		if (this.#r.to(o.x), this.#i.to(o.y), _(s, c) > 50 && (this.#t.to(.5, [.5, 1]), this.#n.to(2)), h()) return;
		let l = (e, t) => this.#c * (g(e) - (1 - a) * g(t)) / r, u = l(s, o.x - this.#s.x), f = l(c, o.y - this.#s.y), p = 1 + this.#l / v(t, n);
		this.to([
			p + u - f,
			p + f - u,
			t * b(s) * u,
			n * b(c) * f
		], i);
	}
	release() {
		this.#s = void 0, this.to([
			1,
			1,
			0,
			0
		], this.#a.free), this.#e.to(0, [.5, 1]), this.#t.to(0, [.5, 1]), this.#n.to(4);
	}
	get light() {
		if (this.#e.value < .002 && this.#t.value < .002) return;
		let [e, t] = this.#o;
		return {
			amount: this.#a.glowAround * this.#t.value,
			fill: this.#a.glow * this.#e.value,
			x: this.#r.value,
			y: this.#i.value,
			radius: y(160, 1.5 * y(e, t)) / 2 * this.#n.value
		};
	}
	step(e) {
		let t = [
			this.#e,
			this.#t,
			this.#n,
			this.#r,
			this.#i
		].map((t) => t.step(e, .002));
		return [super.step(e), ...t].includes(!0);
	}
}, E = class extends C {
	#e;
	#t;
	#n = {
		x: 0,
		y: 0
	};
	#r = 0;
	follow(e, t, n, r, i) {
		if (h() || (this.#r += i, this.#r < .0033)) return;
		this.#i(e, this.#r), this.#r = 0;
		let a = d((y(t, n) - 37) / 33), o = f(2e3, 2500, a), s = f(10, 100, a), [c, l] = [f(.9, .75, a), f(1.1, 1.15, a)], u = (e) => [v(c, 1 - s / e), y(l, 1 + s / e)], [p, g] = u(t), [_, b] = u(n), x = this.#n.x / o, S = this.#n.y / o, C = m(1 + x * (g - 1), p, g), w = m(1 + x * (_ - 1), _, b), T = m(1 + S * (b - 1), _, b), E = m(1 + S * (p - 1), p, g), D = this.#t ?? {
			x: 0,
			y: 0
		}, O = (e) => e < 0 ? -1 : 1;
		this.to([
			C + E - 1,
			w + T - 1,
			(1 - C) * t * O(D.x) / 2,
			(1 - T) * n * O(D.y) / 2
		], [f(.444, .5, a), r ? f(.56, .9, a) : f(.56, 1, a)]);
	}
	#i(e, t) {
		if (t > .05 || !this.#e) {
			this.#e = e, this.#t = void 0, this.#n = {
				x: 0,
				y: 0
			};
			return;
		}
		let n = this.#e;
		this.#e = {
			x: f(n.x, e.x, .3),
			y: f(n.y, e.y, .3)
		};
		let r = {
			x: (this.#e.x - n.x) / t,
			y: (this.#e.y - n.y) / t
		}, i = this.#t;
		this.#t = i ? {
			x: f(i.x, r.x, .3),
			y: f(i.y, r.y, .3)
		} : r;
		let a = (e, n) => (g(e) - g(n)) / t, o = {
			x: a(this.#t.x, i?.x ?? 0),
			y: a(this.#t.y, i?.y ?? 0)
		};
		this.#n = i ? {
			x: f(this.#n.x, o.x, .3),
			y: f(this.#n.y, o.y, .3)
		} : o;
	}
}, D = (e) => e.pointerType === "mouse", O = (e) => D(e) ? x : 1, k = (e) => getComputedStyle(e).direction === "rtl", ee = 150;
function te(e, t) {
	let n, r, i = 0, { signal: a, abort: o } = function() {
		let e = new AbortController();
		return {
			signal: e.signal,
			abort: () => e.abort()
		};
	}();
	e.addEventListener("pointerdown", (a) => {
		if (n !== void 0 || a.button !== 0) return;
		let o = e.getBoundingClientRect(), s = o.width / e.offsetWidth || 1;
		r = ({ clientX: e, clientY: t }) => ({
			x: (e - o.x) / s,
			y: (t - o.y) / s
		}), t.down(r(a), a) !== !1 && (n = a.pointerId, i = a.timeStamp, a.pointerType === "touch" && j(!0));
	}, { signal: a }), e.addEventListener("touchmove", (e) => {
		n !== void 0 && e.cancelable && e.timeStamp - i > ee && e.preventDefault();
	}, {
		signal: a,
		passive: !1
	}), window.addEventListener("pointermove", (e) => {
		e.pointerId === n && t.move?.(r(e), e);
	}, {
		signal: a,
		passive: !0
	});
	for (let e of ["pointerup", "pointercancel"]) window.addEventListener(e, (i) => {
		i.pointerId === n && (n = void 0, j(!1), t.up(r(i), e === "pointercancel"));
	}, { signal: a });
	return () => {
		o(), n !== void 0 && j(!1);
	};
}
var A;
function j(e) {
	let t = document.documentElement;
	clearTimeout(A), e ? t.setAttribute("data-lg-held", "") : t.hasAttribute("data-lg-held") && (A = setTimeout(() => t.removeAttribute("data-lg-held"), 300));
}
// src/controls/press.ts
var M = class {
	#e;
	#t;
	constructor(e) {
		this.#e = e;
	}
	apply({ scaleX: e, scaleY: t, x: n, y: r }) {
		let { style: i } = this.#e;
		if (e.value === 1 && t.value === 1 && n.value === 0 && r.value === 0) {
			this.#t && (i.scale = i.translate = ""), this.#t = void 0;
			return;
		}
		if (!this.#t) {
			let [e = "0px", t = "0px"] = getComputedStyle(this.#e).translate.replace("none", "0px").split(" ");
			this.#t = [e, t];
		}
		let [a, o] = this.#t;
		i.scale = `${e.value} ${t.value}`, i.translate = `calc(${a} + ${n.value * e.value}px) calc(${o} + ${r.value * t.value}px)`;
	}
};
function ne(e, t, n) {
	let r = new T(), i = new M(t), a, o = (e) => {
		let t = r.step(e);
		return i.apply(r), n(r.light), !t && !r.held && (a?.(), a = void 0), t;
	}, s = te(t, {
		down(n, i) {
			if (t.matches(":disabled, [aria-disabled=true]")) return !1;
			a ??= e.drive(t), t.setAttribute("data-lg-pressed", ""), r.press(n, t.offsetWidth, t.offsetHeight, D(i)), e.animate(o);
		},
		move(t) {
			r.move(t), e.animate(o);
		},
		up() {
			t.removeAttribute("data-lg-pressed"), r.release(), e.animate(o);
		}
	});
	return () => {
		s(), a?.();
	};
}
// src/capture/live.ts
var re = 0, ie = () => ++re, ae = (e) => e instanceof HTMLVideoElement ? e.currentSrc : "", oe = (e) => e instanceof HTMLCanvasElement && !e.closest("[data-lg-still]"), se = /* @__PURE__ */ new WeakMap(), ce = (e) => se.get(e) !== ae(e), le = class {
	#e;
	#t;
	#n = /* @__PURE__ */ new Map();
	constructor(e, t) {
		this.#e = e, this.#t = t;
	}
	get restless() {
		return [...this.#n.keys()].some(oe);
	}
	idOf(e) {
		return this.#n.get(e).id;
	}
	watch(e) {
		let t = new Set(this.#n.keys());
		for (let n of e) {
			if (t.delete(n) || this.#n.has(n)) continue;
			let e = {
				id: ie(),
				fresh: !0,
				callback: 0
			};
			this.#n.set(n, e), n instanceof HTMLVideoElement && (e.fresh = n.readyState >= n.HAVE_CURRENT_DATA, this.#i(n, e));
		}
		for (let e of t) this.#r(e);
	}
	reset() {
		this.watch([]);
	}
	drawn(e) {
		let t = this.#n.get(e);
		return t && (t.fresh = !0), t !== void 0;
	}
	send() {
		for (let [e, t] of this.#n) {
			if (!t.fresh) continue;
			t.fresh = oe(e);
			let { width: n, height: r } = ue(e);
			if (n !== 0 && r !== 0) try {
				this.#e.setImage(t.id, e, n, r);
			} catch (t) {
				if (!(t instanceof DOMException && t.name === "SecurityError")) throw t;
				se.set(e, ae(e)), this.#r(e), console.warn("[liquid-glass] This can't be shown under glass, because it shows something of another site that doesn't allow it (CORS). Set `crossorigin` where that is loaded:", e);
			}
		}
	}
	#r(e) {
		let { id: t, callback: n } = this.#n.get(e);
		e instanceof HTMLVideoElement && e.cancelVideoFrameCallback(n), this.#e.dropImage(t), this.#n.delete(e);
	}
	#i(e, t) {
		t.callback = e.requestVideoFrameCallback(() => {
			t.fresh = !0, this.#i(e, t), this.#t();
		});
	}
}, ue = (e) => e instanceof HTMLVideoElement ? {
	width: e.videoWidth,
	height: e.videoHeight
} : {
	width: e.width,
	height: e.height
}, N = (e) => Number.parseFloat(e) || 0, P = (e, t) => e.x < t.x + t.width && t.x < e.x + e.width && e.y < t.y + t.height && t.y < e.y + e.height, F = (e, [t, n, r, i]) => ({
	x: e.x + i,
	y: e.y + t,
	width: Math.max(0, e.width - i - n),
	height: Math.max(0, e.height - t - r)
}), I = (e, t) => [
	"Top",
	"Right",
	"Bottom",
	"Left"
].map((n) => N(t === "border" ? e[`border${n}Width`] : e[`padding${n}`]));
function L(e, t) {
	let n = [], r = 0, i = "", a = "";
	for (let o of e) i ? i = o === i ? "" : i : o === "\"" || o === "'" ? i = o : o === "(" ? r++ : o === ")" && r--, o === t && r === 0 && !i ? (a.trim() && n.push(a.trim()), a = "") : a += o;
	return a.trim() && n.push(a.trim()), n;
}
var de = {
	left: "0%",
	top: "0%",
	center: "50%",
	right: "100%",
	bottom: "100%"
};
function R(e, t) {
	let n = 0, r = 1;
	for (let [i, a, o] of (de[e] ?? e).matchAll(/(-?[\d.]+(?:e-?\d+)?)(px|%)?|\s[+-]\s/g)) a === void 0 ? r = i.includes("-") ? -1 : 1 : n += r * Number(a) * (o === "%" ? t / 100 : 1);
	return n;
}
function et(e, { width: t, height: n }, r) {
	let i = [
		e.borderTopLeftRadius,
		e.borderTopRightRadius,
		e.borderBottomRightRadius,
		e.borderBottomLeftRadius
	];
	if (i.every((e) => e === "0px")) return [];
	let a = i.map((e) => {
		let [i = "0", a = i] = e.split(" "), o = (e) => e.endsWith("%") ? 1 : r;
		return [R(i, t) * o(i), R(a, n) * o(a)];
	}), [o, s, c, l] = a, u = Math.min(1, t / Math.max(o[0] + s[0], c[0] + l[0], 1e-6), n / Math.max(o[1] + l[1], s[1] + c[1], 1e-6));
	return a.map(([e, t]) => [e * u, t * u]);
}
var tt = (e, t) => e.map(([e, n]) => [e > 0 ? Math.max(0, e + t) : 0, n > 0 ? Math.max(0, n + t) : 0]);
function nt(e, t) {
	return e === "none" ? [] : L(e, ",").map((e) => {
		let n = [], r = [], i = !1;
		for (let a of L(e, " ")) a === "inset" ? i = !0 : /^-?[\d.]/.test(a) ? n.push(N(a) * t) : r.push(a);
		let [a = 0, o = 0, s = 0, c = 0] = n;
		return {
			inset: i,
			x: a,
			y: o,
			blur: s,
			spread: c,
			color: r.join(" ")
		};
	});
}
var z = (e) => e === "transparent" || /^rgba\(.*,\s*0\)$|\/\s*0(?:\.0+)?%?\s*\)$/.test(e), rt = (e) => e.startsWith("rgb(") && !e.includes("/");
function it(e) {
	let t = Number(e.zoom) || 1, n = 0;
	if (e.transform !== "none") {
		let { a: r, b: i } = new DOMMatrixReadOnly(e.transform);
		t *= Math.hypot(r, i), n += Math.atan2(i, r);
	}
	return e.scale !== "none" && (t *= N(e.scale)), e.rotate !== "none" && (n += N(e.rotate) * Math.PI / 180), {
		scale: t,
		angle: n
	};
}
function at(e) {
	let t = e.backdropFilter || e.getPropertyValue("-webkit-backdrop-filter");
	if (!t || t === "none") return null;
	let n = 0, r = [
		1,
		0,
		0,
		0,
		0,
		1,
		0,
		0,
		0,
		0,
		1,
		0
	];
	for (let [, e, i = ""] of t.matchAll(/([a-z-]+)\(([^)]*)\)/g)) {
		let t = Number.parseFloat(i) / (i.endsWith("%") ? 100 : 1);
		if (e === "blur") n = t;
		else if (e === "brightness") r = r.map((e) => e * t);
		else if (e === "contrast") r = r.map((e, n) => e * t + (n % 4 == 3 ? (1 - t) / 2 : 0));
		else if (e === "saturate" || e === "grayscale") {
			let n = e === "saturate" ? t : 1 - t, i = (e) => .213 * r[e] + .715 * r[e + 4] + .072 * r[e + 8], a = [
				i(0),
				i(1),
				i(2),
				i(3)
			];
			r = r.map((e, t) => e * n + a[t % 4] * (1 - n));
		}
	}
	return {
		radius: n,
		color: r
	};
}
// src/capture/pictures.ts
var ot = /* @__PURE__ */ new Map(), st = /* @__PURE__ */ new Set(), ct = () => {};
function lt(e) {
	ct = e;
}
function ut(e) {
	let t = ot.get(e);
	if (t !== void 0) return t;
	if (ot.size > 500) for (let e of [...ot.keys()].slice(0, 100)) ot.delete(e);
	ot.set(e, null);
	let n = new Image();
	return e.startsWith("data:") || (n.crossOrigin = "anonymous"), n.src = e, n.decode().then(() => {
		if (!tn(n)) return dt(e, "it holds a <foreignObject>");
		ot.set(e, n), ct();
	}, () => dt(e, "its server doesn't allow it (CORS)")), null;
}
function dt(e, t) {
	st.has(e) || (st.add(e), console.warn(`[liquid-glass] This image can't be shown under glass, because ${t}: ` + e.slice(0, 200)));
}
var en = /* @__PURE__ */ new WeakMap();
function tn(e) {
	let t = e.currentSrc, n = en.get(e);
	if (n?.source === t) return n.ok;
	let r = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: !0 });
	r.drawImage(e, 0, 0, 1, 1);
	let i = !0;
	try {
		r.getImageData(0, 0, 1, 1);
	} catch {
		i = !1;
	}
	return en.set(e, {
		source: t,
		ok: i
	}), i;
}
function nn(e) {
	return !e.complete || e.naturalWidth === 0 ? null : tn(e) ? e : ut(e.currentSrc);
}
function rn(e, t, n, r) {
	let i = Math.min(t.width / n, t.height / r), a = {
		contain: i,
		cover: Math.max(t.width / n, t.height / r),
		none: 1,
		"scale-down": Math.min(1, i)
	}[e.objectFit];
	if (a === void 0) return t;
	let [o = "50%", s = "50%"] = L(e.objectPosition, " "), c = {
		width: n * a,
		height: r * a
	};
	return {
		x: t.x + R(o, t.width - c.width),
		y: t.y + R(s, t.height - c.height),
		...c
	};
}
var an = "fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset opacity color stop-color stop-opacity clip-rule visibility font-family font-size font-weight text-anchor".split(" "), on = /* @__PURE__ */ new WeakMap();
function sn(e) {
	let t = e instanceof Element ? e : e.parentElement;
	for (let e = t?.closest("svg"); e; e = e.parentElement?.closest("svg")) on.delete(e);
}
function cn(e, t) {
	let n = e.clientWidth || e.getBoundingClientRect().width, r = e.clientHeight || e.getBoundingClientRect().height, i = [
		n,
		r,
		t.color,
		t.fill,
		t.stroke,
		t.strokeWidth
	].join(), a = on.get(e);
	return a?.look !== i && (a = {
		look: i,
		source: ln(e, n, r)
	}, on.set(e, a)), ut(a.source);
}
function ln(e, t, n) {
	let r = e.cloneNode(!0), i = [e, ...e.querySelectorAll("*")];
	for (let [e, t] of [r, ...r.querySelectorAll("*")].entries()) {
		let n = i[e], r = getComputedStyle(n);
		e === 0 && t.removeAttribute("style");
		for (let e of an) t.style.setProperty(e, r.getPropertyValue(e));
		r.display === "none" && (t.style.display = "none"), e > 0 && !n.hasAttribute("transform") && r.transform !== "none" && (t.style.transform = r.transform, t.style.transformOrigin = r.transformOrigin, t.style.transformBox = r.transformBox);
	}
	r.setAttribute("xmlns", "http://www.w3.org/2000/svg"), r.setAttribute("width", String(t)), r.setAttribute("height", String(n)), r.style.opacity = "1";
	let a = new Set([...r.outerHTML.matchAll(/(?:url\(["'&quot;]*|href=")#([\w-]+)/g)].map((e) => e[1]));
	for (let t of a) {
		let n = document.getElementById(t);
		n && !e.contains(n) && !n.contains(e) && r.prepend(n.cloneNode(!0));
	}
	let o = new XMLSerializer().serializeToString(r);
	return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(o)}`;
}
// src/capture/spaces.ts
var un = 0, dn = class {
	id = ++un;
	x = 0;
	y = 0;
	scaleX = 1;
	scaleY = 1;
	opacity = 1;
	slackX = 0;
	slackY = 0;
	moving = !1;
	outer;
	turned = !1;
	drawnX = 0;
	drawnY = 0;
	drawnScaleX = 1;
	drawnScaleY = 1;
	element;
	#e;
	constructor(e, t) {
		this.element = e, this.#e = t;
	}
	get own() {
		return this.element instanceof HTMLElement && !this.turned;
	}
	measure() {
		let { element: e } = this, t = e.getBoundingClientRect(), n = (e, t) => t > 0 && Math.abs(t - e) > .5 ? e / t : 1;
		this.own && (this.scaleX = n(t.width, e.offsetWidth), this.scaleY = n(t.height, e.offsetHeight)), this.x = t.x, this.y = t.y, this.#e && e !== document.documentElement && (this.x += (e.clientLeft - e.scrollLeft) * this.scaleX, this.y += (e.clientTop - e.scrollTop) * this.scaleY), this.opacity = (this.outer?.opacity ?? 1) * (this.moving ? Number(getComputedStyle(e).opacity) : 1);
	}
	into(e) {
		return {
			x: (e.x - this.x) / this.scaleX,
			y: (e.y - this.y) / this.scaleY,
			width: e.width / this.scaleX,
			height: e.height / this.scaleY
		};
	}
	outOf(e) {
		return {
			x: e.x * this.scaleX + this.x,
			y: e.y * this.scaleY + this.y,
			width: e.width * this.scaleX,
			height: e.height * this.scaleY
		};
	}
	get strayed() {
		if (this.scaleX > 2 * this.drawnScaleX || this.scaleY > 2 * this.drawnScaleY) return !0;
		let e = (e, t) => Math.abs(e) > Math.max(1, t - 96);
		return this.#e || this.moving ? e(this.x - this.drawnX, this.slackX) || e(this.y - this.drawnY, this.slackY) : !1;
	}
}, B = 384, er = class {
	moving = /* @__PURE__ */ new Set();
	#e = /* @__PURE__ */ new Set();
	#t = /* @__PURE__ */ new WeakMap();
	#n = /* @__PURE__ */ new WeakMap();
	#r = /* @__PURE__ */ new WeakMap();
	get used() {
		return this.#e;
	}
	begin() {
		this.#e = /* @__PURE__ */ new Set();
	}
	root() {
		let e = document.documentElement, t = this.#i(this.#n, e, !0, void 0, !1);
		return t.slackX = e.scrollWidth > e.clientWidth ? B : 0, t.slackY = e.scrollHeight > e.clientHeight ? B : 0, t;
	}
	of(e, t, n, r) {
		let i = this.moving.has(e);
		if (!i && t.position !== "fixed" && t.position !== "sticky") return n;
		let a = this.#i(this.#t, e, !1, n, r, i), o = t.position === "fixed" && !i;
		return a.slackX = o ? 0 : n.slackX + (i ? B : 0), a.slackY = o ? 0 : n.slackY + (i ? B : 0), a;
	}
	content(e, t, n, r) {
		let i = (e) => e === "auto" || e === "scroll", a = i(t.overflowX) && e.scrollWidth > e.clientWidth, o = i(t.overflowY) && e.scrollHeight > e.clientHeight;
		if (!a && !o || e === document.documentElement || e === document.scrollingElement) return n;
		let s = this.#i(this.#n, e, !0, n, r);
		return s.slackX = n.slackX + (a ? B : 0), s.slackY = n.slackY + (o ? B : 0), s;
	}
	#i(e, t, n, r, i, a = !1) {
		let o = e.get(t);
		return o || (o = new dn(t, n), e.set(t, o)), o.moving = a, o.turned = i, o.outer = r, o.measure(), o.drawnX = o.x, o.drawnY = o.y, o.drawnScaleX = o.scaleX, o.drawnScaleY = o.scaleY, this.#e.add(o), o;
	}
	reachOf(e, t) {
		let n = this.#a(e, t);
		return n && tr(t, n);
	}
	spanOf(e, t) {
		if (e.childElementCount === 0) return t;
		let n = this.#o(e, t, !0);
		return n && tr(t, n);
	}
	spaceOf(e) {
		return this.#t.get(e);
	}
	forget(e) {
		for (let t = e; t; t = t.parentNode ?? (t instanceof ShadowRoot ? t.host : null)) t instanceof Element && this.#r.delete(t);
	}
	forgetAll() {
		this.#r = /* @__PURE__ */ new WeakMap();
	}
	#a(e, t) {
		let n = this.#r.get(e);
		if (n && n.width === t.width && n.height === t.height) return n.out;
		let r = this.#o(e, t);
		return this.#r.set(e, {
			width: t.width,
			height: t.height,
			out: r
		}), r;
	}
	#o(e, t, n = !1) {
		let r = [
			0,
			0,
			0,
			0
		], i = getComputedStyle(e);
		if (i.display === "none" || e instanceof SVGElement || e instanceof HTMLCanvasElement) return r;
		if (i.display === "contents" || !n && (i.position === "fixed" || this.moving.has(e))) return null;
		if (i.overflowX !== "visible" && i.overflowY !== "visible") return r;
		let [a, o, s, c] = [
			0,
			0,
			0,
			0
		];
		e instanceof HTMLElement && (o = Math.max(0, e.scrollWidth - e.clientWidth), s = Math.max(0, e.scrollHeight - e.clientHeight));
		let l = !0;
		for (let n of (e.shadowRoot ?? e).children) {
			let e = n.getBoundingClientRect(), r = this.#a(n, e);
			r ? (e.width !== 0 || e.height !== 0) && (a = Math.max(a, t.y - e.y + r[0]), o = Math.max(o, e.right - t.x - t.width + r[1]), s = Math.max(s, e.bottom - t.y - t.height + r[2]), c = Math.max(c, t.x - e.x + r[3])) : l = !1;
		}
		return l ? [
			a,
			o,
			s,
			c
		] : null;
	}
}, tr = (e, [t, n, r, i]) => ({
	x: e.x - i,
	y: e.y - t,
	width: e.width + i + n,
	height: e.height + t + r
}), nr = (e) => e.includes("gradient("), { PI: V, SQRT2: rr, abs: H, cos: ir, hypot: ar, max: U, min: or, sin: sr } = Math, cr = {
	deg: V / 180,
	grad: V / 200,
	rad: 1,
	turn: 2 * V
}, lr = (e = "") => /^-?[\d.]/.test(e);
function ur(e) {
	return Number.parseFloat(e) * (cr[e.replace(/^[-\d.e]+/, "")] ?? 1);
}
var dr, ei = /* @__PURE__ */ new Map();
function ti(e) {
	let t = ei.get(e);
	if (!t) {
		(dr ??= new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: !0 })).clearRect(0, 0, 1, 1), dr.fillStyle = e, dr.fillRect(0, 0, 1, 1);
		let [n = 0, r = 0, i = 0, a = 0] = dr.getImageData(0, 0, 1, 1).data;
		t = [
			n / 255,
			r / 255,
			i / 255,
			a / 255
		], ei.size > 1e3 && ei.clear(), ei.set(e, t);
	}
	return t;
}
var ni = (e) => e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4, ri = (e) => e <= .0031308 ? e * 12.92 : 1.055 * e ** (1 / 2.4) - .055, ii = (e, t) => e.map((e) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2]), ai = [
	[
		.4122214708,
		.5363325363,
		.0514459929
	],
	[
		.2119034982,
		.6806995451,
		.1073969566
	],
	[
		.0883024619,
		.2817188376,
		.6299787005
	]
], oi = [
	[
		.2104542553,
		.793617785,
		-.0040720468
	],
	[
		1.9779984951,
		-2.428592205,
		.4505937099
	],
	[
		.0259040371,
		.7827717662,
		-.808675766
	]
], si = [
	[
		1,
		.3963377774,
		.2158037573
	],
	[
		1,
		-.1055613458,
		-.0638541728
	],
	[
		1,
		-.0894841775,
		-1.291485548
	]
], ci = [
	[
		4.0767416621,
		-3.3077115913,
		.2309699292
	],
	[
		-1.2684380046,
		2.6097574011,
		-.3413193965
	],
	[
		-.0041960863,
		-.7034186147,
		1.707614701
	]
], li = (e) => ii(oi, ii(ai, e.slice(0, 3).map(ni)).map(Math.cbrt)), ui = (e) => ii(ci, ii(si, e).map((e) => e ** 3)).map((e) => ri(U(0, e)));
function di(e, t, n, r) {
	let i = e[3] + (t[3] - e[3]) * n, [a, o] = r ? [li(e), li(t)] : [e, t], s = [
		0,
		1,
		2
	].map((r) => (a[r] * e[3] * (1 - n) + o[r] * t[3] * n) / U(i, 1e-6)), [c, l, u] = (r ? ui(s) : s).map((e) => e * 255);
	return `rgb(${c} ${l} ${u} / ${i})`;
}
function ea(e, t, n) {
	let r = [];
	for (let i of e) {
		let e = L(i, " "), a = e.filter(lr), o = e.find((e) => !lr(e));
		if (!o) continue;
		let s = a.length > 0 ? a.map((e) => n && !e.endsWith("%") ? ur(e) / (2 * V) : R(e, t) / t) : [void 0];
		for (let e of s) r.push({
			color: ti(o),
			at: e
		});
	}
	if (r.length === 0) return [];
	r[0].at ??= 0, r.at(-1).at ??= 1;
	let i = 0;
	for (let e = 1; e < r.length; e++) {
		let t = r[e];
		if (t.at === void 0) continue;
		let n = r[i].at;
		t.at = U(t.at, n);
		for (let a = i + 1; a < e; a++) r[a].at = n + (t.at - n) * (a - i) / (e - i);
		i = e;
	}
	return r;
}
function ta(e, t, n) {
	let { width: r, height: i } = n, [, a, o, s = ""] = /^(repeating-)?(\w+)-gradient\((.*)\)$/s.exec(t.trim()) ?? [];
	if (!o || r <= 0 || i <= 0) return null;
	let c = L(s, ","), l = L(c[0] ?? "", " "), u = lr(l[0]) || /^(to|at|from|in|circle|ellipse|closest|farthest)/.test(c[0]), d = u ? l : [];
	u && c.shift();
	let f = d.indexOf("in"), p = f >= 0 && /^okl/.test(d[f + 1] ?? "");
	f >= 0 && d.splice(f, d[f + 3] === "hue" ? 4 : 2);
	let m = d.indexOf("at"), [h = "center", g = "center"] = m < 0 ? [] : d.slice(m + 1), _ = n.x + R(h, r), v = n.y + R(g, i), y = m < 0 ? d : d.slice(0, m), b, x = 1, S;
	if (o === "linear") {
		let t = V;
		if (y[0] === "to") {
			let e = y.includes("right") ? 1 : y.includes("left") ? -1 : 0, n = y.includes("bottom") ? 1 : y.includes("top") ? -1 : 0;
			t = e && n ? Math.atan2(e * i, -n * r) : Math.atan2(e, -n);
		} else y[0] && (t = ur(y[0]));
		b = H(r * sr(t)) + H(i * ir(t)), S = (a, o) => {
			let s = (e) => [n.x + r / 2 + sr(t) * b * (e - .5), n.y + i / 2 - ir(t) * b * (e - .5)];
			return e.createLinearGradient(...s(a), ...s(o));
		};
	} else if (o === "conic") {
		b = 1;
		let t = y[0] === "from" ? ur(y[1] ?? "0") : 0;
		S = () => e.createConicGradient(t - V / 2, _, v);
	} else {
		let t = y.filter(lr), a = y.includes("circle") || t.length === 1 && !y.includes("ellipse"), o = !y.some((e) => e.startsWith("closest")), s = y.some((e) => e.endsWith("side")), c = o ? U : or, l = c(H(_ - n.x), H(n.x + r - _)), u = c(H(v - n.y), H(n.y + i - v)), d;
		t[0] ? (b = R(t[0], r), d = a ? b : R(t[1] ?? t[0], i)) : a ? b = d = s ? c(l, u) : ar(l, u) : [b, d] = s ? [l, u] : [l * rr, u * rr], b = U(b, .001), x = U(d, .001) / b, S = (t, n) => e.createRadialGradient(_, v, U(0, t) * b, _, v, n * b);
	}
	let C = ea(c, b, o === "conic");
	if (C.length === 0) return null;
	let w = or(0, C[0].at), T = U(1, C.at(-1).at);
	if (a) {
		let e = C[0].at, t = C.at(-1).at - e;
		if (o === "radial" && (T = ar(r, i * x) / b), [w, T] = [0, U(1, T)], t > 1e-4 && T / t < 2e3) {
			let n = C;
			C = [];
			for (let r = Math.floor(-e / t); e + r * t < T; r++) for (let e of n) C.push({
				color: e.color,
				at: e.at + r * t
			});
		}
	}
	o === "conic" && ([w, T] = [0, 1]);
	let E = S(w, T), D = (e, t) => {
		let n = (e - w) / (T - w);
		n >= 0 && n <= 1 && E.addColorStop(n, t);
	};
	for (let [e, t] of C.entries()) {
		let n = C[e + 1];
		if (D(t.at, di(t.color, t.color, 0, !1)), !n) continue;
		let r = !p && t.color[3] === n.color[3];
		for (let e = 1; !r && e < 8; e++) D(t.at + (n.at - t.at) * e / 8, di(t.color, n.color, e / 8, p));
	}
	return {
		style: E,
		squash: x,
		centre: v
	};
}
function na(e, t, n) {
	let r = ta(e, t, n);
	if (!r) return;
	let { style: i, squash: a, centre: o } = r;
	e.save(), e.beginPath(), e.rect(n.x, n.y, n.width, n.height), e.clip(), e.translate(0, o), e.scale(1, a), e.translate(0, -o), e.fillStyle = i, e.fillRect(n.x, o + (n.y - o) / a, n.width, n.height / a), e.restore();
}
// src/capture/text.ts
var ra = {
	"50%": "ultra-condensed",
	"62.5%": "extra-condensed",
	"75%": "condensed",
	"87.5%": "semi-condensed",
	"112.5%": "semi-expanded",
	"125%": "expanded",
	"150%": "extra-expanded",
	"200%": "ultra-expanded"
};
function ia(e, t) {
	let n = e.textDecorationLine;
	return n === "none" || n === "" ? t : [...t, {
		line: n,
		color: e.textDecorationColor,
		thickness: e.textDecorationThickness,
		offset: N(e.textUnderlineOffset)
	}];
}
function aa(e, t) {
	let n = N(e.fontSize), r = {
		font: `${e.fontStyle.split(" ")[0]} ${e.fontWeight} ${n}px ${e.fontFamily}`,
		size: n,
		color: e.webkitTextFillColor || e.color,
		direction: e.direction,
		letterSpacing: e.letterSpacing === "normal" ? "0px" : e.letterSpacing,
		wordSpacing: N(e.wordSpacing),
		kerning: e.fontKerning,
		stretch: ra[e.fontStretch] ?? "normal",
		caps: e.fontVariantCaps,
		transform: e.textTransform,
		keepsSpace: /pre|break-spaces/.test(e.whiteSpace) && e.whiteSpace !== "pre-line",
		tabSize: N(e.tabSize) || 8,
		justified: e.textAlign === "justify",
		hyphenates: e.hyphens === "auto",
		shadows: nt(e.textShadow, 1).filter((e) => !z(e.color)),
		decorations: t
	};
	return {
		...r,
		key: JSON.stringify(r)
	};
}
var oa, sa = () => oa ??= new OffscreenCanvas(1, 1).getContext("2d"), ca = /* @__PURE__ */ new Map();
function la() {
	ca.clear(), no = /* @__PURE__ */ new WeakMap();
}
function ua({ font: e }) {
	let t = ca.get(e);
	if (!t) {
		sa().font = e;
		let { fontBoundingBoxAscent: n, fontBoundingBoxDescent: r } = sa().measureText("x");
		t = {
			ascent: n,
			descent: r
		}, ca.set(e, t);
	}
	return t;
}
function da(e, t) {
	e.font = t.font, e.direction = t.direction, e.letterSpacing = t.letterSpacing, e.wordSpacing = `${t.wordSpacing}px`, e.fontKerning = t.kerning, e.fontStretch = t.stretch, e.fontVariantCaps = t.caps;
}
function eo(e, t) {
	return da(sa(), t), sa().measureText(e).width;
}
function to(e, t) {
	let n = e;
	switch (n = t.keepsSpace ? n.replace(/\r?\n/g, "").replace(/\t/g, " ".repeat(t.tabSize)) : n.replace(/[\t\n\r\f ]+/g, " ").trim(), n = n.replaceAll("­", ""), t.transform) {
		case "uppercase": return n.toUpperCase();
		case "lowercase": return n.toLowerCase();
		case "capitalize": return n.replace(/(^|[\s\p{P}])(\p{Ll})/gu, (e, t, n) => t + n.toUpperCase());
		default: return n;
	}
}
var W, no = /* @__PURE__ */ new WeakMap();
function ro(e, t, n, r) {
	(W ??= document.createRange()).selectNodeContents(e);
	let i = [];
	for (let e of W.getClientRects()) {
		if (e.width <= 0 || e.height <= 0) continue;
		let t = i.at(-1);
		if (t && so(t.bottom, e.bottom) - oo(t.top, e.top) > e.height / 2) t.left = so(t.left, e.left), t.right = oo(t.right, e.right), t.top = so(t.top, e.top), t.bottom = oo(t.bottom, e.bottom);
		else {
			let { left: t, right: n, top: r, bottom: a } = e;
			i.push({
				left: t,
				right: n,
				top: r,
				bottom: a
			});
		}
	}
	if (i.length === 0) return [];
	let { data: a } = e, o = `${a} ${i.map((e) => ((e.right - e.left) / n.scaleX / r).toFixed(1)).join()} ${t.key}`, s = no.get(e);
	if (s?.shape !== o) {
		let n = i.length === 1 ? [0] : io(e, i);
		s = {
			shape: o,
			texts: n.map((r, i) => {
				let o = a.slice(r, n[i + 1]), s = to(o, t);
				if (i === 0 && !t.keepsSpace && /^\s/.test(o) && function(e, t) {
					return W.setStart(e, t), W.setEnd(e, 1), W.getBoundingClientRect().width;
				}(e, 0) > 0) return ` ${s}`;
				let c = a[n[i + 1] ?? -1] ?? "";
				return (o.endsWith("­") || t.hyphenates && /\p{L}$/u.test(o)) && /\p{L}/u.test(c) ? `${s}-` : s;
			})
		}, no.set(e, s);
	}
	return i.map(({ left: e, right: t, top: r, bottom: i }, a) => ({
		...n.into({
			x: e,
			y: r,
			width: t - e,
			height: i - r
		}),
		text: s.texts[a]
	}));
}
function io(e, t) {
	let { data: n } = e, r = (r) => {
		for (let i = r; i < n.length; i++) {
			if (/\s/.test(n[i])) continue;
			let r = n.codePointAt(i) > 65535 ? 2 : 1;
			W.setStart(e, i), W.setEnd(e, so(n.length, i + r));
			let a = W.getBoundingClientRect();
			if (a.height <= 0) continue;
			let o = (a.top + a.bottom) / 2, s = t.findIndex((e) => o < e.bottom);
			return s < 0 ? t.length - 1 : s;
		}
		return t.length;
	}, i = [0];
	for (let e = 1; e < t.length; e++) {
		let t = i[e - 1], a = n.length;
		for (; t < a;) {
			let n = t + a >> 1;
			r(n) >= e ? a = n : t = n + 1;
		}
		i.push(t);
	}
	return i;
}
function ao(e, t, n) {
	if (eo(e, t) <= n + 1) return e;
	let r = [...e], i = 0, a = r.length;
	for (; i < a;) {
		let e = i + a + 1 >> 1;
		eo(`${r.slice(0, e).join("")}…`, t) <= n ? i = e : a = e - 1;
	}
	return `${r.slice(0, i).join("")}…`;
}
var { max: oo, min: so } = Math;
function co(e, t, n, r, i) {
	let { ascent: a, descent: o } = ua(n), s = t.width / r, c = (t.height / r - a - o) / 2 + a;
	e.save(), e.translate(t.x, t.y), e.scale(r, r), da(e, n);
	let l = n.justified ? t.text.split(" ").length - 1 : 0;
	if (l > 0) {
		let r = (s - e.measureText(t.text).width) / l;
		r > 0 && (e.wordSpacing = `${n.wordSpacing + r}px`);
	}
	e.textBaseline = "alphabetic", e.textAlign = "left", e.fillStyle = n.color;
	let u = e.getTransform().a;
	for (let r of n.shadows.toReversed()) e.shadowColor = r.color, e.shadowBlur = r.blur * u, e.shadowOffsetX = (r.x + 9999) * u, e.shadowOffsetY = r.y * u, e.fillText(t.text, -9999, c);
	e.shadowColor = "transparent";
	let d = i && ta(e, i.css, {
		x: (i.box.x - t.x) / r,
		y: (i.box.y - t.y) / r,
		width: i.box.width / r,
		height: i.box.height / r
	});
	d && (e.fillStyle = d.style), e.fillText(t.text, 0, c);
	for (let { line: t, color: r, thickness: i, offset: o } of n.decorations) {
		e.fillStyle = r;
		let l = i.endsWith("px") ? N(i) : oo(1, n.size / 10), u = (t) => e.fillRect(0, t, s, l);
		t.includes("underline") && u(c + o + oo(1, Math.ceil(l / 2))), t.includes("overline") && u(c - a), t.includes("line-through") && u(c - a / 3 - l / 2);
	}
	e.restore();
}
// src/capture/tiles.ts
var lo = 384, uo = 30, es = class {
	#e;
	#t = /* @__PURE__ */ new Map();
	#n;
	#r = new OffscreenCanvas(386, 386).getContext("2d", { willReadFrequently: !0 });
	#i = 0;
	#a = 1;
	constructor(e, t) {
		this.#e = e, this.#r.imageSmoothingQuality = "high", this.#n = t;
	}
	reset() {
		this.#t.clear();
	}
	layers(e, t, n, r) {
		this.#i++, this.#a = r;
		let i = [];
		for (let r of ls(e, t)) {
			if ("surface" in r) {
				let { density: e } = t.get(r.surface);
				i.push({
					kind: "glass",
					surface: r.surface,
					density: e
				});
				continue;
			}
			let [e] = r.items, a = e.live ? [{
				id: this.#n.idOf(e.live),
				...e.box,
				inset: 0,
				density: 0
			}] : e.frost ? [{
				id: 0,
				...e.box,
				inset: 0,
				density: 0
			}] : this.#o(r);
			a.length !== 0 && i.push({
				kind: "images",
				space: n(e.space),
				opacity: e.opacity,
				only: e.only,
				except: e.except,
				front: e.front,
				content: e.content,
				clips: e.cuts.filter((t) => ts(e) || t.space !== e.space).map(({ space: e, x: t, y: r, width: i, height: a, radius: o }) => ({
					space: n(e),
					x: t,
					y: r,
					width: i,
					height: a,
					radius: o
				})),
				images: a,
				frost: e.frost
			});
		}
		for (let [e, t] of this.#t) this.#i - t.used < uo || (this.#e.dropImage(t.id), this.#t.delete(e));
		return i;
	}
	#o({ items: e, under: t }) {
		return e[0].front ? this.#s(e, t, this.#a, 0) : [...Map.groupBy(t, (e) => e.density)].flatMap(([t, n]) => this.#s(e, n, t, t));
	}
	#s(e, t, n, r) {
		let { space: i } = e[0], a = lo / n, o = /* @__PURE__ */ new Set(), s = (e) => Math.floor(e / a), { left: c, top: l, right: u, bottom: d } = rs(e);
		for (let { region: e, space: n } of t) {
			let { x: t, y: r, width: a, height: f } = i.into(e), p = n === i ? 0 : i.slackX / i.scaleX, m = n === i ? 0 : i.slackY / i.scaleY, [h, g] = [s(Math.max(l, r - m)), s(Math.min(d, r + f + m))], [_, v] = [s(Math.max(c, t - p)), s(Math.min(u, t + a + p))];
			for (let e = h; e <= g; e++) for (let t = _; t <= v; t++) o.add(`${t} ${e}`);
		}
		let f = [];
		for (let t of o) {
			let [o, s] = t.split(" ").map(Number), c = {
				x: o * a,
				y: s * a,
				width: a,
				height: a
			}, l = e.filter((e) => P(e.box, c) && e.cuts.every((e) => e.space !== i || P(e, c))), u = l.findLastIndex((e) => e.solid && ns(e, c));
			if (u > 0 && (l = l.slice(u)), l.length === 0) continue;
			let d = l.length === 1 && !!l[0].solid && ns(l[0], c), p = d ? `flat ${l[0].solid}` : `${t} ${n} ${l.map(ss).join(" ")}`, m = d ? c : is(c, rs(l), n), h = this.#t.get(p);
			h || (h = {
				id: ie(),
				used: 0
			}, this.#t.set(p, h), this.#c(h.id, l, m, n, d)), h.used = this.#i, f.push({
				id: h.id,
				...m,
				inset: +!d,
				density: r
			});
		}
		return f;
	}
	#c(e, t, n, r, i) {
		let a = this.#r;
		a.setTransform(1, 0, 0, 1, 0, 0), a.clearRect(0, 0, 386, 386);
		let o = +!i;
		for (let e of t) {
			a.setTransform(r, 0, 0, r, o - n.x * r, o - n.y * r), a.save();
			for (let t of e.cuts) t.space === e.space && (a.beginPath(), a.roundRect(t.x, t.y, t.width, t.height, t.radius), a.clip());
			e.paint(a), a.restore();
		}
		let s = (e) => i ? 1 : Math.round(e * r) + 2;
		this.#e.setImage(e, a.canvas, s(n.width), s(n.height));
	}
}, ts = (e) => !!(e.live ?? e.frost), ns = (e, t) => {
	let n = (e) => e.x <= t.x && e.y <= t.y && e.x + e.width >= t.x + t.width && e.y + e.height >= t.y + t.height;
	return n(e.box) && e.cuts.every((t) => t.space !== e.space || t.radius === 0 && n(t));
}, rs = (e) => ({
	left: Math.min(...e.map(({ box: e }) => e.x)),
	top: Math.min(...e.map(({ box: e }) => e.y)),
	right: Math.max(...e.map(({ box: e }) => e.x + e.width)),
	bottom: Math.max(...e.map(({ box: e }) => e.y + e.height))
});
function is(e, t, n) {
	let r = (e) => Math.min(lo, Math.max(0, e * n)), i = Math.floor(r(t.left - e.x)) / n, a = Math.floor(r(t.top - e.y)) / n, o = Math.ceil(r(t.right - e.x)) / n, s = Math.ceil(r(t.bottom - e.y)) / n;
	return {
		x: e.x + i,
		y: e.y + a,
		width: o - i,
		height: s - a
	};
}
var as = (e, t) => e.cuts.filter((n) => n.space === e.space === t).map((e) => [
	e.space.id,
	e.x,
	e.y,
	e.width,
	e.height,
	e.radius
].join()).join(";"), os = /* @__PURE__ */ new WeakMap();
function ss(e) {
	let t = os.get(e);
	return t === void 0 && os.set(e, t = cs(`${e.key}${as(e, !0)}`)), t;
}
function cs(e) {
	let t = 0xdeadbeef, n = 0x41c6ce57;
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r);
		t = Math.imul(t ^ i, 0x9e3779b1), n = Math.imul(n ^ i, 0x5f356495);
	}
	return t = Math.imul(t ^ t >>> 16, 0x85ebca6b) ^ Math.imul(n ^ n >>> 13, 0xc2b2ae35), n = Math.imul(n ^ n >>> 16, 0x85ebca6b) ^ Math.imul(t ^ t >>> 13, 0xc2b2ae35), (4294967296 * (2097151 & n) + (t >>> 0)).toString(36);
}
function ls(e, t) {
	let n = [], r = [], i;
	for (let a of e.toReversed()) {
		if (a.kind === "glass") {
			let e = t.get(a.surface);
			if (!e) continue;
			r.push({
				...e,
				space: a.space
			}), n.push(a), i = void 0;
			continue;
		}
		let { space: e } = a, o = e.outOf(a.box), s = {
			x: o.x - e.slackX,
			y: o.y - e.slackY,
			width: o.width + 2 * e.slackX,
			height: o.height + 2 * e.slackY
		};
		if (!r.some(({ id: e, region: t }) => e !== a.except && (!a.only || a.only === e) && P(t, s))) continue;
		let c = `${e.id} ${a.opacity} ${a.only} ${a.except} ${a.front} ${a.content} ${as(a, !1)}`;
		if (i?.signature === c && !ts(a)) i.group.items.unshift(a);
		else {
			let e = {
				items: [a],
				under: r.filter(({ id: e }) => e !== a.except && (!a.only || a.only === e))
			};
			n.push(e), i = ts(a) ? void 0 : {
				signature: c,
				group: e
			};
		}
	}
	return n.reverse();
}
// src/capture/walk.ts
var us = /* @__PURE__ */ new Set([
	"SCRIPT",
	"STYLE",
	"LINK",
	"META",
	"TITLE",
	"HEAD",
	"NOSCRIPT",
	"TEMPLATE",
	"BR"
]), ds = 64, ec = class {
	#e;
	#t;
	live = [];
	seen = /* @__PURE__ */ new WeakSet();
	#n = new Set(document.querySelectorAll(":modal, :popover-open"));
	constructor(e) {
		this.#e = e, this.#t = [...e.glass.values()].map((e) => e.region);
	}
	run() {
		let { root: e, spaces: t, backdrop: n } = this.#e;
		if (this.#t.length === 0) return [];
		let r = {
			space: t.root(),
			cuts: [],
			opacity: 1,
			only: 0,
			except: 0,
			front: !1,
			content: 0,
			zoom: 1,
			angle: 0,
			decorations: []
		}, i = {
			x: -1e6,
			y: -1e6,
			width: 2e6,
			height: 2e6
		}, a = oc(e) ?? n, o = this.#r(r, i, a), s = [], c = [];
		this.#s(e, r, c, s);
		let l = [o, ...sc(c, s)];
		for (let e of this.#n) {
			let t = [], n = getComputedStyle(e, "::backdrop");
			this.#n.delete(e), z(n.backgroundColor) || l.push({
				...this.#r(r, i, n.backgroundColor),
				solid: void 0
			}), this.#s(e, r, l, t), l.push(...sc([], t));
		}
		return l;
	}
	#r(e, t, n) {
		return {
			...rc(e),
			kind: "item",
			box: t,
			key: `fill ${n}`,
			solid: n,
			paint(e) {
				e.fillStyle = n, e.fillRect(t.x, t.y, t.width, t.height);
			}
		};
	}
	#i(e, t) {
		let n = {
			x: e.x - ds - t.slackX,
			y: e.y - ds - t.slackY,
			width: e.width + 2 * (ds + t.slackX),
			height: e.height + 2 * (ds + t.slackY)
		};
		return this.#t.some((e) => P(e, n));
	}
	#a(e, t) {
		return this.#i(t.outOf(e), t);
	}
	#o(e, t, n, r, i) {
		let a = e.shadowRoot ?? e, o, s = e instanceof HTMLSlotElement ? e.assignedNodes({ flatten: !0 }) : [];
		for (let c of s.length > 0 ? s : a.childNodes) c instanceof Element ? this.#s(c, t, n, r) : c instanceof Text && c.data.trim() && i.visibility === "visible" && this.#m(c, o ??= aa(i, t.decorations), t, n, e, i);
	}
	#s(e, t, n, r) {
		if (us.has(e.tagName) || e.hasAttribute("data-lg-ignore") || this.#n.has(e)) return;
		let { spaces: i, glass: a, roles: o } = this.#e, s = e.getBoundingClientRect(), c = i.reachOf(e, s);
		if (c && !this.#i(c, t.space)) return;
		this.seen.add(e);
		let l = getComputedStyle(e);
		if (l.display === "none") return;
		let u = o.get(e), d = u?.only ? 1 : Number(l.opacity), f = it(l), p = t.angle + f.angle, m = i.of(e, l, t.space, p !== 0);
		if (d === 0 && !m.moving || l.contentVisibility === "hidden") return;
		let { position: h, zIndex: g } = l, _ = h !== "static", v = {
			...t,
			space: m,
			opacity: t.opacity * (m.moving && m !== t.space ? 1 : d),
			...u,
			zoom: m !== t.space && m.own ? 1 : t.zoom * f.scale,
			angle: p,
			decorations: _ || l.display.startsWith("inline-") ? [] : t.decorations,
			cuts: h === "fixed" ? [] : t.cuts
		};
		v = {
			...v,
			decorations: ia(l, v.decorations)
		};
		let y = m.into(s), b = at(l), x = _ && g !== "auto" || h === "fixed" || h === "sticky" || d < 1 || l.transform !== "none" || l.scale !== "none" || l.translate !== "none" || l.rotate !== "none" || l.filter !== "none" || l.isolation === "isolate" || l.mixBlendMode !== "normal" || b !== null || l.willChange === "transform" || l.containerType !== "normal";
		if (!_ && !x && g === "auto") {
			this.#c(e, y, l, v, n, r);
			return;
		}
		let S = [], C = [];
		r.push({
			z: g === "auto" ? 0 : Number(g),
			entries: S
		}), this.#c(e, y, l, v, S, x ? C : r, a.get(e)), x && S.splice(0, S.length, ...sc(S, C));
	}
	#c(e, t, n, r, i, a, o) {
		let { space: s, zoom: c } = r, l = n.visibility === "visible", [u, d] = (e.getAttribute("data-lg-blur") ?? "").split(" "), f = d ? {
			radius: Number(d),
			color: tc
		} : at(n);
		if (f && l && this.#a(t, s)) {
			let e = {
				radius: f.radius * c,
				color: f.color,
				side: nc[u] ?? 0
			}, a = Math.max(0, ...et(n, t, c).map(([e]) => e)), o = [...r.cuts, {
				...t,
				space: s,
				radius: a
			}];
			i.push({
				...rc({
					...r,
					cuts: o
				}),
				kind: "item",
				box: t,
				key: "frost",
				paint() {},
				frost: e
			});
		}
		if (d) return;
		n.display !== "contents" && l && this.#d(e, t, n, r, i), o && i.push({
			kind: "glass",
			surface: o.id,
			space: s
		}), l && n.display === "list-item" && this.#p(e, t, n, r, i), l && this.#f(e, "::before", t, n, r, i);
		let p = r;
		if (n.overflow !== "visible" || n.clipPath.startsWith("inset(")) {
			let e = I(n, "border").map((e) => e * c), i = this.#l(t, e, n, c), a = tt(et(n, t, c), -Math.max(...e)), o = Math.max(0, ...a.map(([e, t]) => Math.min(e, t)));
			p = {
				...r,
				cuts: [...r.cuts, {
					...ic(i),
					space: s,
					radius: o
				}]
			};
		}
		let m = this.#e.spaces.content(e, n, s, r.angle !== 0);
		m !== s && (p = {
			...p,
			space: m,
			zoom: m.own ? 1 : c
		}), e instanceof HTMLImageElement ? this.#g(e, t, n, r, i) : e instanceof HTMLVideoElement || e instanceof HTMLCanvasElement ? this.#_(e, t, n, r, i) : e instanceof SVGSVGElement ? this.#v(e, t, n, r, i) : e instanceof HTMLInputElement || e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement ? this.#y(e, t, n, {
			...r,
			cuts: p.cuts
		}, i) : e instanceof HTMLIFrameElement || this.#o(e, p, i, a, n), l && this.#f(e, "::after", t, n, r, i);
	}
	#l(e, t, n, r) {
		if (n.overflow !== "visible") {
			let r = F(e, t);
			return n.overflowX === "visible" ? {
				...r,
				x: -1e6,
				width: 2e6
			} : n.overflowY === "visible" ? {
				...r,
				y: -1e6,
				height: 2e6
			} : r;
		}
		let [i = ""] = n.clipPath.slice(6, -1).split(" round "), [a = "0px", o = a, s = a, c = o] = L(i, " "), l = (e, t) => R(e, t / r) * r;
		return F(e, [
			l(a, e.height),
			l(o, e.width),
			l(s, e.height),
			l(c, e.width)
		]);
	}
	#u(e, t, n, r, i, a, o = 0) {
		let { space: s, angle: c } = e;
		if (n.width <= 0 || n.height <= 0 || !this.#a(n, s)) return;
		let l = ic(n), { x: u, y: d, width: f, height: p } = l;
		t.push({
			...rc(e),
			kind: "item",
			box: ac(c ? cc(l, c) : l, o),
			key: `${u},${d},${f},${p} ${e.zoom} ${c} ${r}`,
			paint(e) {
				if (!c) return i(e, l);
				let t = u + f / 2, n = d + p / 2;
				e.save(), e.translate(t, n), e.rotate(c);
				let [r, a] = lc(f, p, c);
				i(e, {
					x: -r / 2,
					y: -a / 2,
					width: r,
					height: a
				}), e.restore();
			},
			...a
		});
	}
	#d(e, t, n, r, i) {
		let { zoom: a } = r, o = n.backgroundImage, s = n.backgroundColor, c = I(n, "border"), l = [
			"Top",
			"Right",
			"Bottom",
			"Left"
		].map((e, t) => ({
			width: n[`border${e}Style`] === "none" ? 0 : c[t] * a,
			color: n[`border${e}Color`],
			style: n[`border${e}Style`]
		})), u = l.some((e) => e.width > 0 && !z(e.color)), d = nt(n.boxShadow, a).filter((e) => !z(e.color)), f = n.backgroundClip.includes("text"), p = !f && !z(s), m = !f && o !== "none";
		if (!p && !u && d.length === 0 && !m || (e === document.body || e === document.documentElement) && !u && !m && s === oc(this.#e.root)) return;
		let h = et(n, t, a), g = m ? dc(n, t, a) : null, _ = Math.max(0, ...d.map((e) => e.inset ? 0 : e.blur + e.spread + Math.max(Math.abs(e.x), Math.abs(e.y)))), v = [
			s,
			o,
			n.boxShadow,
			JSON.stringify(l),
			JSON.stringify(h),
			g?.key
		].join("|"), y = p && !u && !m && d.length === 0 && h.length === 0 && !r.angle && rt(s);
		this.#u(r, i, t, v, (e, t) => {
			let n = (t, n) => {
				e.beginPath(), e.roundRect(t.x, t.y, t.width, t.height, n.length ? n.map(([e, t]) => ({
					x: e,
					y: t
				})) : 0);
			}, r = Math.hypot(e.getTransform().a, e.getTransform().b), i = (t, n) => {
				e.save(), e.shadowColor = t.color, e.shadowBlur = t.blur * r, e.shadowOffsetX = (t.x + 9999) * r, e.shadowOffsetY = t.y * r, n(), e.restore();
			};
			for (let r of d.toReversed()) r.inset || (e.save(), e.beginPath(), e.rect(t.x - 9e3, t.y - 9e3, 18e3 + t.width, 18e3 + t.height), e.roundRect(t.x, t.y, t.width, t.height, h.length ? h.map(([e, t]) => ({
				x: e,
				y: t
			})) : 0), e.clip("evenodd"), i(r, () => {
				let i = r.spread;
				n(F({
					...t,
					x: t.x - 9999
				}, [
					-i,
					-i,
					-i,
					-i
				]), tt(h, i)), e.fill();
			}), e.restore());
			p && (e.fillStyle = s, n(t, h), e.fill());
			let a = F(t, l.map((e) => e.width)), o = tt(h, -Math.max(...l.map((e) => e.width)));
			g && (e.save(), n(t, h), e.clip(), g.paint(e, t), e.restore());
			for (let t of d) t.inset && (e.save(), n(a, o), e.clip(), i(t, () => {
				let n = t.spread, r = F({
					...a,
					x: a.x - 9999
				}, [
					n,
					n,
					n,
					n
				]), i = tt(o, -n);
				e.beginPath(), e.rect(r.x - 999, r.y - 999, r.width + 1998, r.height + 1998), e.roundRect(r.x, r.y, r.width, r.height, i.length ? i.map(([e, t]) => ({
					x: e,
					y: t
				})) : 0), e.fill("evenodd");
			}), e.restore());
			u && uc(e, t, a, h, o, l);
		}, y ? { solid: n.backgroundColor } : void 0, _);
	}
	#f(e, t, n, r, i, a) {
		let o = getComputedStyle(e, t);
		if (o.content === "none" || o.content === "normal" || o.display === "none" || o.position !== "absolute" || r.position === "static" || o.visibility !== "visible") return;
		let { zoom: s } = i, c = F(n, I(r, "border").map((e) => e * s)), l = {
			x: c.x + N(o.left) * s,
			y: c.y + N(o.top) * s,
			width: N(o.width) * s,
			height: N(o.height) * s
		};
		if (o.transform !== "none") {
			let { e, f: t } = new DOMMatrixReadOnly(o.transform);
			l.x += e * s, l.y += t * s;
		}
		let u = Number(o.opacity);
		u > 0 && this.#d(e, l, o, {
			...i,
			opacity: i.opacity * u
		}, a);
	}
	#p(e, t, n, r, i) {
		let a = n.listStyleType;
		if (a === "none" || n.listStylePosition === "inside") return;
		let { zoom: o } = r, s = aa(getComputedStyle(e, "::marker"), []), c = {
			disc: "•",
			circle: "◦",
			square: "▪"
		}, l = [...e.parentElement.children].indexOf(e) + (Number(e.parentElement.getAttribute("start")) || 1), u = c[a] ?? `${l}.`, d = eo(u, s) * o, f = (N(n.lineHeight) || s.size * 1.2) * o, p = t.x - d - s.size * .5 * o, m = t.y + N(n.paddingTop) * o;
		this.#u(r, i, {
			x: p,
			y: m,
			width: d,
			height: f
		}, `${u}|${s.key}`, (e, t) => co(e, {
			...t,
			text: u
		}, s, o));
	}
	#m(e, t, n, r, i, a) {
		let o = a.backgroundClip.includes("text") && nr(a.backgroundImage) ? a.backgroundImage : "";
		if (z(t.color) && !o && t.shadows.length === 0) return;
		let { zoom: s } = n, c = n.space.into(i.getBoundingClientRect());
		for (let i of ro(e, t, n.space, s)) {
			if (!i.text) continue;
			let { text: e, width: l } = i;
			a.textOverflow === "ellipsis" && i.x + i.width > c.x + c.width + 1 && (l = c.x + c.width - i.x - N(a.paddingRight) * s, e = ao(e, t, l / s)), this.#u(n, r, {
				...i,
				width: l
			}, `${e}|${t.key}|${o}`, (n, r) => {
				let a = o ? {
					css: o,
					box: {
						x: r.x + c.x - i.x,
						y: r.y + c.y - i.y,
						width: c.width,
						height: c.height
					}
				} : void 0;
				co(n, {
					...r,
					text: e
				}, t, s, a);
			}, { box: ac(i, t.size * .4 + Math.max(0, ...t.shadows.map((e) => e.blur + Math.abs(e.y)))) });
		}
	}
	#h(e, t, n) {
		let r = I(t, "border");
		return F(e, I(t, "padding").map((e, t) => (e + r[t]) * n));
	}
	#g(e, t, n, r, i) {
		let a = n.visibility === "visible" && nn(e);
		if (!a) return;
		let o = et(n, t, r.zoom);
		this.#u(r, i, t, `${e.currentSrc}|${n.objectFit}|${n.objectPosition}|${JSON.stringify(o)}`, (t, i) => {
			let s = this.#h(i, n, r.zoom), c = rn(n, s, e.naturalWidth, e.naturalHeight);
			t.save(), t.beginPath(), t.roundRect(s.x, s.y, s.width, s.height, o.length ? o.map(([e, t]) => ({
				x: e,
				y: t
			})) : 0), t.clip(), t.drawImage(a, c.x, c.y, c.width, c.height), t.restore();
		});
	}
	#_(e, t, n, r, i) {
		let { width: a, height: o } = ue(e);
		if (a === 0 || o === 0 || !ce(e) || !this.#a(t, r.space)) return;
		let s = this.#h(t, n, r.zoom), { space: c } = r, l = Math.max(0, ...et(n, t, r.zoom).map(([e]) => e));
		this.live.push(e);
		let u = {
			...s,
			space: c,
			radius: l
		}, d = rn(n, s, a, o);
		i.push({
			...rc({
				...r,
				cuts: [...r.cuts, u]
			}),
			kind: "item",
			box: d,
			key: "live",
			paint() {},
			live: e
		});
	}
	#v(e, t, n, r, i) {
		if (n.visibility !== "visible" || !this.#a(t, r.space)) return;
		let a = cn(e, n);
		a && this.#u(r, i, t, a.src, (e, t) => {
			let i = this.#h(t, n, r.zoom);
			e.drawImage(a, i.x, i.y, i.width, i.height);
		});
	}
	#y(e, t, n, r, i) {
		if (n.visibility !== "visible" || e instanceof HTMLInputElement && /^(checkbox|radio|range|file|color|hidden)$/.test(e.type)) return;
		let a = e.value === "", o = "placeholder" in e ? e.placeholder : "", s = e instanceof HTMLSelectElement ? e.selectedOptions[0]?.text ?? "" : e.value || o;
		if (!s) return;
		!a && e instanceof HTMLInputElement && e.type === "password" && (s = "•".repeat(s.length));
		let c = aa(a && o ? getComputedStyle(e, "::placeholder") : n, []), { zoom: l } = r, u = this.#h(t, n, l), d = (N(n.lineHeight) || c.size * 1.2) * l, f = e instanceof HTMLTextAreaElement;
		for (let [t, n] of (f ? s.split("\n") : [s]).entries()) {
			let a = f ? u.y + t * d - e.scrollTop * l : u.y + (u.height - d) / 2, o = to(n, c);
			o && this.#u(r, i, {
				...u,
				y: a,
				height: d
			}, `${o}|${c.key}`, (e, t) => co(e, {
				...t,
				text: o
			}, c, l));
		}
	}
}, tc = [
	1,
	0,
	0,
	0,
	0,
	1,
	0,
	0,
	0,
	0,
	1,
	0
], nc = {
	top: 1,
	right: 2,
	bottom: 3,
	left: 4
}, rc = ({ space: e, cuts: t, opacity: n, only: r, except: i, front: a, content: o }) => ({
	space: e,
	cuts: t,
	opacity: n,
	only: r,
	except: i,
	front: a,
	content: o
}), ic = ({ x: e, y: t, width: n, height: r }) => {
	let i = (e) => Math.round(e * 16) / 16;
	return {
		x: i(e),
		y: i(t),
		width: i(n),
		height: i(r)
	};
}, ac = (e, t) => F(e, [
	-t,
	-t,
	-t,
	-t
]);
function oc(e) {
	for (let t of [e.ownerDocument.documentElement, e.ownerDocument.body]) {
		let { backgroundColor: e } = getComputedStyle(t);
		if (!z(e)) return e;
	}
}
function sc(e, t) {
	let n = t.toSorted((e, t) => e.z - t.z), r = n.findIndex((e) => e.z >= 0), i = r < 0 ? n : n.slice(0, r), a = r < 0 ? [] : n.slice(r);
	return [
		...i.flatMap((e) => e.entries),
		...e,
		...a.flatMap((e) => e.entries)
	];
}
function cc(e, t) {
	return ac(e, Math.abs(Math.sin(t)) * 4);
}
function lc(e, t, n) {
	let r = Math.abs(Math.cos(n)), i = Math.abs(Math.sin(n)), a = r * r - i * i;
	return Math.abs(a) < .05 ? [e / (r + i), t / (r + i)] : [(e * r - t * i) / a, (t * r - e * i) / a];
}
function uc(e, t, n, r, i, a) {
	let o = (e) => e.length ? e.map(([e, t]) => ({
		x: e,
		y: t
	})) : 0, s = a[0];
	if (a.every((e) => e.color === s.color && e.style === s.style) && s.style !== "dashed" && s.style !== "dotted") {
		e.fillStyle = s.color, e.beginPath(), e.roundRect(t.x, t.y, t.width, t.height, o(r)), e.roundRect(n.x, n.y, n.width, n.height, o(i)), e.fill("evenodd");
		return;
	}
	e.save(), e.beginPath(), e.roundRect(t.x, t.y, t.width, t.height, o(r)), e.clip();
	let c = t.x + t.width, l = t.y + t.height, u = [
		[
			t.x,
			t.y,
			c,
			t.y
		],
		[
			c,
			t.y,
			c,
			l
		],
		[
			c,
			l,
			t.x,
			l
		],
		[
			t.x,
			l,
			t.x,
			t.y
		]
	];
	for (let [t, n] of a.entries()) {
		if (n.width <= 0) continue;
		let [r, i, a, o] = u[t];
		e.strokeStyle = n.color, e.lineWidth = n.width * 2, e.setLineDash(n.style === "dashed" ? [n.width * 2, n.width * 2] : n.style === "dotted" ? [n.width, n.width] : []), e.beginPath(), e.moveTo(r, i), e.lineTo(a, o), e.stroke();
	}
	e.restore();
}
function dc(e, t, n) {
	let r = (e) => L(e, ","), [i, a, o, s, c] = [
		r(e.backgroundSize),
		r(e.backgroundPositionX),
		r(e.backgroundPositionY),
		r(e.backgroundRepeat),
		r(e.backgroundOrigin)
	], l = I(e, "border"), u = I(e, "padding"), d = r(e.backgroundImage).map((e, t) => {
		let n = (e) => e[t % e.length], r = /^url\(["']?(.*?)["']?\)$/s.exec(e)?.[1];
		return {
			image: e,
			size: n(i),
			x: n(a),
			y: n(o),
			repeat: n(s),
			origin: n(c),
			source: r ? ut(r) : null
		};
	}).filter((e) => e.source || nr(e.image));
	return {
		key: `${d.map((e) => e.source?.src ?? "").join()} ${e.backgroundSize} ${e.backgroundPosition} ${e.backgroundRepeat} ${t.width}`,
		paint(e, t) {
			for (let r of d.toReversed()) {
				let { source: i } = r, a = F(t, (r.origin === "border-box" ? [
					0,
					0,
					0,
					0
				] : r.origin === "content-box" ? l.map((e, t) => e + u[t]) : l).map((e) => e * n)), o = {
					width: (i?.naturalWidth || a.width) * (i ? n : 1),
					height: (i?.naturalHeight || a.height) * (i ? n : 1)
				}, s, c;
				if (r.size === "cover" || r.size === "contain") {
					let e = r.size === "cover" ? Math.max : Math.min, t = i ? e(a.width / o.width, a.height / o.height) : 1;
					s = o.width * t, c = o.height * t;
				} else {
					let [e = "auto", t = "auto"] = L(r.size, " "), l = (e, t) => R(e, t / n) * n;
					s = e === "auto" ? t === "auto" || !i ? o.width : l(t, a.height) * o.width / o.height : l(e, a.width), c = t === "auto" ? e === "auto" || !i ? o.height : s * o.height / o.width : l(t, a.height);
				}
				if (s < .5 || c < .5) continue;
				let d = (e, t, r) => R(e, (t - r) / n) * n, f = a.x + d(r.x, a.width, s), p = a.y + d(r.y, a.height, c), [m, h = m] = {
					"repeat-x": ["repeat", "no-repeat"],
					"repeat-y": ["no-repeat", "repeat"]
				}[r.repeat] ?? r.repeat.split(" "), g = m === "no-repeat" ? f : f - Math.ceil((f - t.x) / s) * s, _ = h === "no-repeat" ? p : p - Math.ceil((p - t.y) / c) * c, v = m === "no-repeat" ? f + s : t.x + t.width, y = h === "no-repeat" ? p + c : t.y + t.height, b = (v - g) / s * ((y - _) / c) > 16, x = (e, t) => {
					i ? e.drawImage(i, t.x, t.y, t.width, t.height) : na(e, r.image, t);
				};
				if (b) {
					let t = e.getTransform().a, n = new OffscreenCanvas(Math.max(1, Math.round(s * t)), Math.max(1, Math.round(c * t))), r = n.getContext("2d");
					r.scale(n.width / s, n.height / c), x(r, {
						x: 0,
						y: 0,
						width: s,
						height: c
					});
					let i = e.createPattern(n, "repeat");
					i.setTransform(new DOMMatrix().translate(g, _).scale(s / n.width, c / n.height)), e.fillStyle = i, e.fillRect(g, _, v - g, y - _);
				} else for (let t = _; t < y - .01; t += c) for (let n = g; n < v - .01; n += s) x(e, {
					x: n,
					y: t,
					width: s,
					height: c
				});
			}
		}
	};
}
// src/optics/recipe.ts
var el = /* @__PURE__ */ "innerAmount.innerHeight.outerAmount.outerHeight.outerOpacity.blur.blurDepth.blurAt0.blurAt1.blurAt2.blurAt3.fillBlur.fillDarken.fillLighten.fillNormal.faceWhite.faceBlack.faceSaturation.faceVeil.maxLuma.bleed.bleedBlur.bleedOpacity.bleedWhite.bleedBlack.bleedSaturation.bleedDarkens.ovalization.ringWidth.ringBlur.ringOffset.ringOpacity.ringMask.shadowOpacity.shadowRadius.shadowOffset.shadowRed.shadowGreen.shadowBlue.shadowAlpha.rimAmount.rimHeight.rimSpread.rimOffset.rimBias.highlight.highlightSpread.highlightSaturation.highlightGain.highlightLift.fringe.fringeAngle.fringeBand.warpAmount.warpHeight.labelAmount.labelHeight.contentAmount.contentHeight.tintRed.tintGreen.tintBlue.tintAmount.glowGain.glow.glowFill.glowX.glowY.glowRadius.opacity.sharp".split("."), tl = el.length, G = Object.fromEntries(el.map((e, t) => [e, t]));
function K(e) {
	return Float32Array.from(el, (t) => e[t]);
}
function nl(e, t, n) {
	return n <= 0 ? e : e.map((e, r) => e + (t[r] - e) * n);
}
var { PI: q, min: J, max: Y } = Math, rl = (e) => J(1, Y(0, e)), il = (e, t, n) => e + (t - e) * n, al = {
	...Object.fromEntries(el.map((e) => [e, 0])),
	innerHeight: 1,
	outerHeight: 1,
	blurDepth: -10,
	blurAt0: 1,
	blurAt1: 1,
	blurAt2: 1,
	blurAt3: 1,
	faceWhite: 1,
	faceSaturation: 1,
	maxLuma: 1,
	bleedWhite: 1,
	bleedSaturation: 1,
	ringBlur: 1,
	ringMask: 1,
	shadowRadius: 1,
	shadowOffset: 8,
	shadowAlpha: 1,
	rimAmount: .4,
	rimSpread: 5 * q / 12,
	highlightSpread: 80 * q / 180,
	highlightSaturation: 1.1765,
	highlightGain: .9118,
	highlightLift: .1471,
	fringeAngle: q / 2,
	fringeBand: 1,
	warpHeight: 1,
	contentHeight: 1,
	glowGain: 1.67,
	opacity: 1,
	sharp: 1
};
function ol(e) {
	let t = 1 / e;
	return t < .5 ? {
		rimHeight: 1.6 * t,
		rimOffset: -1.6 * t,
		rimBias: -.3
	} : {
		rimHeight: t,
		rimOffset: -t,
		rimBias: -.25
	};
}
var sl = (e) => il(80 * q / 180, q / 2, rl((e - 96) / 96));
function cl(e, t, n) {
	let r = rl((e - 64) / 96);
	return {
		...al,
		...ol(n),
		innerAmount: -J(e / 2, 60),
		innerHeight: J(e / 4, 20),
		outerAmount: Y(16, e / 4),
		outerHeight: Y(16, e / 5),
		outerOpacity: .6,
		blur: 5,
		blurDepth: -e / 2,
		blurAt0: .8 * r,
		blurAt1: .4 * r,
		blurAt2: .5,
		blurAt3: 1,
		fillBlur: 8,
		fillDarken: t ? .9 : 0,
		fillLighten: t ? 0 : .9,
		fillNormal: .5,
		faceWhite: t ? 1.125 : 1.03,
		faceBlack: t ? .125 : .4,
		faceSaturation: t ? 1.3 : 1.2,
		faceVeil: t ? 0 : .2,
		maxLuma: t ? Y(.35, .6 * (1 - r)) : .94,
		bleed: .35 * e,
		bleedBlur: r > 0 ? J(.35 * e, 160) : 0,
		bleedOpacity: (t ? .8 : .5) * r,
		bleedWhite: t ? .5 : 1,
		bleedBlack: t ? .125 : .9,
		bleedSaturation: t ? 1 : 1.2,
		bleedDarkens: +!t,
		ovalization: r > 0 ? .5 : 0,
		ringWidth: 4,
		ringBlur: 5,
		ringOffset: 8,
		ringOpacity: .06,
		ringMask: 1,
		shadowOpacity: il(.04, t ? .6 : .4, r),
		shadowRadius: il(4, 24, r),
		shadowAlpha: .3,
		rimSpread: t ? 5 * q / 12 : 106 * q / 180,
		highlight: 1,
		highlightSpread: sl(e),
		glowGain: t ? 4 : 1.67,
		sharp: 0
	};
}
function ll(e, t) {
	return {
		...al,
		...ol(t),
		innerAmount: -J(.65 * e, 60),
		innerHeight: J(.36 * e, 20),
		outerAmount: .2 * e,
		outerHeight: .125 * e,
		blur: .75,
		blurDepth: -e / 2,
		blurAt0: 1,
		blurAt1: .5,
		blurAt2: .5,
		blurAt3: 1,
		faceWhite: 1.08,
		faceBlack: .125,
		faceSaturation: 1.06,
		ringMask: 0,
		shadowAlpha: .1,
		highlight: 1,
		highlightSpread: sl(e),
		highlightSaturation: 1.3333,
		highlightGain: 1.2667,
		highlightLift: .2
	};
}
function ul(e, t, n, r) {
	let i = t !== "lens";
	return {
		...al,
		innerAmount: -J((i ? .3 : .15) * e, 60),
		innerHeight: J((i ? .18 : .1) * e, 20),
		faceBlack: i ? .1 : 0,
		bleedDarkens: +!n,
		ringWidth: 4,
		ringBlur: 3,
		ringOffset: 8,
		ringOpacity: i ? n ? .4 : .15 : .1,
		ringMask: 0,
		shadowOpacity: i ? .0018 : .001,
		shadowRadius: 8,
		shadowOffset: 7,
		rimAmount: .5,
		rimHeight: 1,
		rimSpread: 2 * q / 3,
		rimOffset: -2 / r,
		rimBias: ol(r).rimBias,
		highlight: 1,
		highlightSpread: sl(e),
		fringe: i ? 0 : e / 19,
		fringeAngle: -q / 12,
		fringeBand: 14,
		warpAmount: t === "thumb" ? 0 : 9,
		warpHeight: 36,
		labelAmount: -17.5,
		labelHeight: 11.2,
		contentAmount: i ? 0 : -.2 * e,
		contentHeight: i ? 1 : .16 * e
	};
}
function dl(e, t) {
	let n = `${e} ${t.side} ${t.dark} ${t.pixelRatio}`, r = eu.get(n);
	return r || (eu.size > 200 && eu.clear(), eu.set(n, r = tu(e, t))), r;
}
var eu = /* @__PURE__ */ new Map();
function tu(e, { side: t, dark: n, pixelRatio: r }) {
	switch (e) {
		case "regular": return K(cl(t, n, r));
		case "clear": return K(ll(t, r));
		default: return K(ul(t, e, n, r));
	}
}
var nu = {
	lens: K(al),
	knob: K({
		...al,
		blur: 6,
		warpAmount: 50,
		warpHeight: 36
	}),
	thumb: K({
		...al,
		blur: 6
	})
};
function ru(e) {
	let t = e[G.shadowOpacity] > .002 ? e[G.shadowRadius] * 1.7 + e[G.shadowOffset] : 0, n = e[G.ringMask] < 1 && e[G.ringOpacity] > 0 ? e[G.ringBlur] * 2 + e[G.ringOffset] + e[G.ringWidth] : 0;
	return Math.ceil(Y(t, n, 2));
}
function iu(e) {
	let t = e[G.bleedOpacity] > 0 ? e[G.bleed] : 0, n = e[G.outerOpacity] > 0 ? e[G.outerAmount] : 0, r = Y(e[G.blur], e[G.fillBlur], e[G.bleedBlur] / 2);
	return Y(t, n) + 2 * r + 2;
}
function au(e, { width: t, height: n }, r) {
	if (e[G.warpAmount] || e[G.labelAmount] || e[G.contentAmount]) return 1e6;
	let i = (e, r = 1) => {
		if (e <= 0) return 0;
		let i = (t) => J(1, t / (2.5 * e)), a = 700 * r * i(t) * i(n);
		return a > 1 ? 1.1 * e * Math.sqrt(2 * Math.log(a)) : 0;
	}, a = r ? .4 : 1, o = i(e[G.blur]);
	return Y(Math.abs(e[G.innerAmount]) + o, e[G.outerOpacity] > 0 ? a * e[G.outerAmount] + o : 0, e[G.fillNormal] > 0 ? i(e[G.fillBlur]) : 0, e[G.bleedOpacity] > 0 ? a * e[G.bleed] + i(e[G.bleedBlur] / 2, e[G.bleedOpacity]) : 0) + 4;
}
function ou(e, t) {
	return e[G.sharp] > .5 ? t : e[G.blurAt0] > .4 ? .75 : Math.min(1.5, Math.max(1, t));
}
function su(e, t) {
	let n = ou(e, t);
	return n < 1 ? 2 * n : n;
}
function cu(e, t) {
	let n = 1e400, r = 1e400, i = -1e400, a = -1e400, { shapes: o } = e;
	for (let e = 0; e < o.length; e += 8) n = Math.min(n, o[e] - o[e + 2]), i = Math.max(i, o[e] + o[e + 2]), r = Math.min(r, o[e + 1] - o[e + 3]), a = Math.max(a, o[e + 1] + o[e + 3]);
	let s = iu(e.recipe), c = ou(e.recipe, t), l = (e) => Math.floor(e * c) / c;
	return {
		x: l(e.x + (e.originX + n - s) * e.scaleX),
		y: l(e.y + (e.originY + r - s) * e.scaleY),
		width: Math.ceil((i - n + 2 * s) * e.scaleX) + 2,
		height: Math.ceil((a - r + 2 * s) * e.scaleY) + 2
	};
}
// src/optics/color.ts
var lu = [
	.2126,
	.7152,
	.0722
];
function uu(e, t, n, r) {
	let i = 1 - r, a = /* @__PURE__ */ new Float32Array(12);
	for (let o = 0; o < 3; o++) {
		for (let r = 0; r < 3; r++) a[o * 4 + r] = i * (lu[r] * (e - t - n) + (o === r ? n : 0));
		a[o * 4 + 3] = i * t + r;
	}
	return a;
}
function du(e, t, n) {
	let r = Math.max(...e), i = Math.min(...e), a = (r + i) / 2, o = r - i, s = (e) => 1 - Math.abs(2 * e - 1), c = a * n, l = t * s(c) / Math.max(s(a), 1e-6);
	return e.map((e) => c + (o > 0 ? (e - a) * l : 0));
}
function ed(e, t, n, r) {
	let i = [
		e,
		t,
		n
	], a = Math.max(...i), o = /* @__PURE__ */ new Float32Array(12);
	if (a - Math.min(...i) < 1 / 512) {
		let e = Math.max(a + (1 - a) * .8, 1 / 256), t = Math.min(a * .2, 255 / 256);
		for (let n = 0; n < 3; n++) o[n * 5] = .25 / e / (1 - t), o[n * 4 + 3] = (.75 * a / e + 1 - 1 / e) / (1 - t);
		return o;
	}
	let s = .15, c = r ? .75 : 1, l = r ? i : du(i, 1.2, .6).map((e) => Math.min(1, Math.max(0, e))), u = r ? du(i, .95, 1.1) : i;
	for (let e = 0; e < 3; e++) {
		let t = (u[e] - l[e]) / (c - s);
		for (let n = 0; n < 3; n++) o[e * 4 + n] = t * lu[n];
		o[e * 4 + 3] = l[e] - t * s;
	}
	return o;
}
// src/render/blur.frag?raw
var td = "#version 300 es\nprecision highp float;\nuniform sampler2D uImage;\nuniform vec2 uTexel;\nuniform float uLevel;\nin vec2 vUnit;\nout vec4 color;\nvec4 tap(float x, float y) { return textureLod(uImage, vUnit + vec2(x, y) * uTexel, uLevel); }\nvoid main() {\ncolor = tap(0.0, 0.0) * 0.105004\n+ (tap(-1.0, 0.0) + tap(1.0, 0.0) + tap(0.0, -1.0) + tap(0.0, 1.0)) * 0.089989\n+ (tap(-1.0, -1.0) + tap(1.0, -1.0) + tap(-1.0, 1.0) + tap(1.0, 1.0)) * 0.077120\n+ (tap(-2.0, 0.0) + tap(2.0, 0.0) + tap(0.0, -2.0) + tap(0.0, 2.0)) * 0.056640;\n}\n", nd = "#version 300 es\nprecision highp float;\nuniform sampler2D uImage;\nuniform vec4 uBox;\nuniform vec4 uClip;\nuniform float uClipRadius;\nuniform float uOpacity;\nuniform float uBlur;\nuniform int uSide;\nuniform vec4 uColor[3];\nin vec2 vUnit;\nout vec4 color;\nconst float share[5] = float[](0.0625, 0.125, 0.25, 0.5, 1.0);\nconst float reach[5] = float[](1.0, 0.82, 0.66, 0.5, 0.36);\nvoid main() {\nvec2 q = abs(gl_FragCoord.xy - uClip.xy) - uClip.zw + uClipRadius;\nfloat distance = min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - uClipRadius;\nfloat inside = clamp(0.5 - distance, 0.0, 1.0) * uOpacity;\nfloat radius = uBlur;\nif (uSide > 0) {\nvec2 depth = (gl_FragCoord.xy - uBox.xy) / uBox.zw;\nfloat away = uSide == 1 ? depth.y : uSide == 2 ? 1.0 - depth.x : uSide == 3 ? 1.0 - depth.y : depth.x;\nfloat sum = 0.0;\nfor (int i = 0; i < 5; i++) {\nfloat part = share[i] * (1.0 - smoothstep(0.0, reach[i], away));\nsum += part * part;\n}\nradius *= sqrt(sum);\n}\nfloat texels = radius * 1.6;\nfloat level = max(0.0, log2(texels < 2.0 ? texels * 0.5 + 1.0 : texels));\nvec4 soft = textureLod(uImage, vUnit, level);\nvec4 c = vec4(soft.rgb / max(soft.a, 1e-4), 1.0);\nc.rgb = clamp(vec3(dot(uColor[0], c), dot(uColor[1], c), dot(uColor[2], c)), 0.0, 1.0);\ncolor = mix(textureLod(uImage, vUnit, 0.0), vec4(c.rgb * soft.a, soft.a), inside);\n}\n", rd = class {
	#e;
	#t;
	#n;
	#r;
	#i = !1;
	constructor(e, t, n) {
		this.#e = e, this.#n = e.getExtension("KHR_parallel_shader_compile"), this.#t = e.createProgram();
		for (let [r, i] of [[e.VERTEX_SHADER, t], [e.FRAGMENT_SHADER, n]]) {
			let t = e.createShader(r);
			e.shaderSource(t, i), e.compileShader(t), e.attachShader(this.#t, t);
		}
		e.linkProgram(this.#t);
	}
	get ready() {
		if (this.#i || this.#e.isContextLost()) return !1;
		let { COMPLETION_STATUS_KHR: e } = this.#n ?? {};
		return !e || this.#e.getProgramParameter(this.#t, e);
	}
	#a() {
		let e = this.#e;
		if (!e.getProgramParameter(this.#t, e.LINK_STATUS)) {
			let t = e.getAttachedShaders(this.#t).map((t) => e.getShaderInfoLog(t));
			throw Error(`Shader failed: ${t.join(" ")} ${e.getProgramInfoLog(this.#t)}`);
		}
		let t = /* @__PURE__ */ new Map(), n = e.getProgramParameter(this.#t, e.ACTIVE_UNIFORMS);
		for (let r = 0; r < n; r++) {
			let { name: n, type: i } = e.getActiveUniform(this.#t, r), a = e.getUniformLocation(this.#t, n);
			t.set(n.replace("[0]", ""), {
				location: a,
				type: i
			});
		}
		return t;
	}
	draw(e) {
		let t = this.#e;
		this.#r ??= this.#a(), t.useProgram(this.#t);
		for (let [n, r] of Object.entries(e)) {
			let e = this.#r.get(n);
			if (!e) continue;
			let { location: i, type: a } = e;
			typeof r == "number" ? a === t.FLOAT ? t.uniform1f(i, r) : t.uniform1i(i, r) : a === t.FLOAT ? t.uniform1fv(i, r) : a === t.FLOAT_VEC2 ? t.uniform2fv(i, r) : t.uniform4fv(i, r);
		}
		t.drawArrays(t.TRIANGLE_STRIP, 0, 4);
	}
	dispose() {
		if (this.#i) return;
		this.#i = !0;
		let e = this.#e;
		if (!e.isContextLost()) {
			for (let t of e.getAttachedShaders(this.#t) ?? []) e.deleteShader(t);
			e.deleteProgram(this.#t);
		}
	}
};
function id(e, t, n, r = 1) {
	let i = e.createTexture();
	return e.bindTexture(e.TEXTURE_2D, i), e.texStorage2D(e.TEXTURE_2D, r, e.RGBA8, t, n), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_S, e.CLAMP_TO_EDGE), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_T, e.CLAMP_TO_EDGE), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MIN_FILTER, r > 1 ? e.LINEAR_MIPMAP_LINEAR : e.LINEAR), {
		texture: i,
		width: t,
		height: n,
		levels: r,
		framebuffers: Array.from({ length: r }, (t, n) => {
			let r = e.createFramebuffer();
			return e.bindFramebuffer(e.FRAMEBUFFER, r), e.framebufferTexture2D(e.FRAMEBUFFER, e.COLOR_ATTACHMENT0, e.TEXTURE_2D, i, n), r;
		})
	};
}
function ad(e, t) {
	e.deleteTexture(t.texture);
	for (let n of t.framebuffers) e.deleteFramebuffer(n);
}
var od = class {
	#e;
	#t = /* @__PURE__ */ new Map();
	#n = 0;
	constructor(e) {
		this.#e = e;
	}
	get(e, t, n, r) {
		let i = `${e} ${t} ${n}`, a = r && this.#t.get(i)?.target === r ? `${i} other` : i, o = this.#t.get(a);
		return o || (o = {
			target: id(this.#e, e, t, n),
			used: 0
		}, this.#t.set(a, o)), o.used = this.#n, o.target;
	}
	sweep() {
		this.#n++;
		for (let [e, { target: t, used: n }] of this.#t) this.#n - n < 240 || (ad(this.#e, t), this.#t.delete(e));
	}
	dispose() {
		for (let { target: e } of this.#t.values()) ad(this.#e, e);
		this.#t.clear();
	}
}, sd = "#version 300 es\nprecision highp float;\n#define SHAPES 8\nuniform sampler2D uBackdrop;\nuniform sampler2D uContent;\nuniform bool uHasContent;\nuniform vec4 uFragment;\nuniform vec4 uMap;\nuniform float uDensity;\nuniform float uPixel;\nuniform int uCount;\nuniform vec4 uShape[SHAPES];\nuniform vec4 uRadii[SHAPES];\nuniform float uMelt;\nuniform float uSoft;\nuniform float uRecipe[RECIPE_LENGTH];\nuniform vec4 uFace[3];\nuniform vec4 uBleed[3];\nuniform vec4 uTint[3];\nuniform bool uTintOut;\nout vec4 color;\nconst vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);\nconst float EXPANSION = 1.516390;\nfloat unit(float value) { return clamp(value, 0.0, 1.0); }\nvec2 unit2(vec2 value) { return clamp(value, 0.0, 1.0); }\nvec3 apply(vec4 rows[3], vec3 c) {\nvec4 v = vec4(c, 1.0);\nreturn vec3(dot(rows[0], v), dot(rows[1], v), dot(rows[2], v));\n}\nvec3 corner(vec2 p, vec2 halfSize, float radius) {\nfloat extent = max(radius, 0.001) * EXPANSION;\nvec2 circle = clamp((EXPANSION - halfSize / max(radius, 0.001)) / (EXPANSION - 1.0), 0.0, 1.0);\nfloat inset = mix(extent, radius, max(circle.x, circle.y));\nvec2 q = p - halfSize + inset;\nvec2 u = max(vec2(0.0), (p - halfSize + extent) / extent);\nfloat along = length(u);\nfloat high = max(u.x, u.y);\nfloat t = high > 0.0 ? min(u.x, u.y) / high : 0.0;\nfloat ease = (((-0.5398552 * t + 1.8142069) * t - 1.9336953) * t + 0.3369532) * t + 0.4460091;\nfloat smooth_ = along + 1.0 - 1.0 / (1.0 - t * t * unit(along) * ease);\nfloat round_ = length(max(EXPANSION * u - (EXPANSION - 1.0), 0.0)) / EXPANSION\n+ 1.0 - 1.0 / EXPANSION;\nvec2 mixed = mix(vec2(smooth_), vec2(round_), circle);\nfloat turn = u.y > u.x ? 1.0 : -1.0;\nfloat contour = mix(mixed.x, mixed.y, unit(0.5 - turn + turn * t)) - 1.0;\nvec2 outside = max(vec2(0.0), q);\nvec2 normal = dot(outside, outside) > 0.0\n? normalize(outside)\n: (q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0));\nreturn vec3(min(max(q.x, q.y), 0.0) + extent * contour, normal);\n}\nvec3 field(vec2 p) {\nvec3 result = vec3(1e4, 0.0, 0.0);\nvec2 slope = vec2(0.0);\nfor (int i = 0; i < SHAPES; i++) {\nif (i >= uCount) break;\nvec2 local = p - uShape[i].xy;\nvec2 halfSize = uShape[i].zw;\nvec2 side = vec2(local.x < 0.0 ? -1.0 : 1.0, local.y < 0.0 ? -1.0 : 1.0);\nvec4 radii = uRadii[i];\nfloat radius = side.y < 0.0\n? (side.x < 0.0 ? radii.x : radii.y)\n: (side.x < 0.0 ? radii.w : radii.z);\nvec3 shape = corner(abs(local), halfSize, radius);\nvec2 normal = shape.yz * side;\nvec2 ellipse = vec2(local.x, halfSize.x * local.y / halfSize.y);\nif (uRecipe[ovalization] > 0.0 && dot(ellipse, ellipse) > 0.0)\nnormal = normalize(mix(normal, normalize(ellipse), uRecipe[ovalization]));\nvec2 steep = normal;\nif (uSoft > 0.0) {\nfloat half_ = min(halfSize.x, halfSize.y);\nfloat middle = max(0.0, shape.x + half_);\nfloat round_ = unit(radius / half_) * uSoft;\nfloat blurred = sqrt(middle * middle + 1.57 * round_ * round_);\nsteep *= middle / max(blurred, 1e-3);\nshape.x = blurred - half_;\n}\nif (i == 0) {\nslope = steep;\nresult = vec3(shape.x, normal);\n} else if (uSoft > 0.0) {\nfloat spread = max(uSoft * distance(steep, slope), 1e-3);\nfloat a = (result.x - shape.x) / spread;\nfloat t = 1.0 / (1.0 + exp(-1.702 * a));\nresult = vec3(\nmix(result.x, shape.x, t) - spread * 0.3989 * exp(-0.5 * a * a),\nmix(result.yz, normal, t)\n);\nslope = mix(slope, steep, t);\n} else {\nfloat width = max(unit(0.5 - 0.5 * dot(normal, result.yz)) * uMelt, 1e-4);\nfloat t = unit((result.x - shape.x) * 0.5 / width + 0.5);\nresult = vec3(\nmix(result.x, shape.x, t) - width * t * (1.0 - t),\nmix(result.yz, normal, t)\n);\n}\n}\nreturn result;\n}\nfloat level(float radius) {\nfloat texels = radius * uDensity * 1.6;\nreturn max(0.0, log2(texels < 2.0 ? texels * 0.5 + 1.0 : texels));\n}\nvec3 page(vec2 p, float radius) {\nvec4 c = textureLod(uBackdrop, p * uMap.xy + uMap.zw, level(radius));\nreturn c.rgb / max(c.a, 1e-4);\n}\nfloat bend(float depth, float amount, float height) {\nfloat s = unit(depth / height);\nreturn amount * (1.0 - sqrt((2.0 - s) * s));\n}\nfloat blurAt(float distance) {\nfloat inner = unit((distance - uRecipe[blurDepth]) / (-1.0 - uRecipe[blurDepth]));\nfloat edge = unit(distance + 1.0);\nfloat share = mix(uRecipe[blurAt0], uRecipe[blurAt1], inner);\nshare -= (uRecipe[blurAt1] - uRecipe[blurAt2]) * edge;\nshare -= distance >= 0.0 ? uRecipe[blurAt2] - uRecipe[blurAt3] : 0.0;\nreturn uRecipe[blur] * share;\n}\nvec3 lens(vec2 p, vec3 shape) {\nvec2 normal = shape.yz;\nfloat depth = -shape.x;\nif (depth < 0.0) return page(p, 0.0);\nvec2 local = p - uShape[0].xy;\nvec2 ellipse = vec2(local.x, uShape[0].z * local.y / uShape[0].w);\nvec2 lean = normalize(mix(normal, ellipse / max(length(ellipse), 1e-4), 0.5));\nfloat inner = bend(depth, uRecipe[innerAmount], uRecipe[innerHeight]);\nfloat warp = bend(depth - inner, uRecipe[warpAmount], uRecipe[warpHeight]);\nvec2 half_ = uShape[0].zw - 0.5 * uPixel;\nvec2 from = clamp(local + inner * normal + warp * lean, -half_, half_);\nvec3 c = page(uShape[0].xy + from, uRecipe[blur]);\nif (uHasContent) {\nfloat outer = bend(depth, uRecipe[contentAmount], uRecipe[contentHeight]);\nfloat label = bend(depth - outer, uRecipe[labelAmount], uRecipe[labelHeight]);\nvec2 at = p + outer * normal + label * lean;\nvec4 content = textureLod(uContent, at * uMap.xy + uMap.zw, 0.0);\nc = c * (1.0 - content.a) + content.rgb;\n}\nreturn c;\n}\nvec3 fringed(vec2 p, vec3 shape) {\nfloat band = uRecipe[fringe] != 0.0 ? unit(1.0 + shape.x / uRecipe[fringeBand]) : 0.0;\nvec3 c = lens(p, shape);\nif (band <= 0.0) return c;\nfloat a = uRecipe[fringeAngle];\nvec2 spread = uRecipe[fringe] * vec2(\nsin(a) * shape.y + cos(a) * shape.z,\ncos(a) * shape.y - sin(a) * shape.z\n);\nvec3 sum = vec3(0.0);\nfor (int i = -3; i <= 3; i++) {\nfloat s = float(i) / 3.0;\nvec2 q = p + s * spread;\nsum += (i == 0 ? c : lens(q, field(q))) * vec3(max(0.0, s), 1.0 - abs(s), max(0.0, -s));\n}\nreturn mix(c, sum * vec3(0.5, 1.0 / 3.0, 0.5), band);\n}\nvec3 tone(vec3 c) {\nfloat complement = 1.0 - unit(uRecipe[maxLuma]);\nif (complement > 0.0) {\nfloat luma = dot(LUMA, c);\nfloat scale = unit(1.0 - luma * complement);\nc = mix(vec3(scale * luma), scale * c, 1.0 + 0.3 * (1.0 - scale));\n}\nreturn apply(uFace, c);\n}\nvec3 face(vec2 p, float distance, vec2 normal) {\nif (uRecipe[labelHeight] > 0.0) return tone(fringed(p, vec3(distance, normal)));\nfloat depth = -distance;\nfloat inner = bend(depth, uRecipe[innerAmount], uRecipe[innerHeight]);\nvec3 c = page(p + inner * normal, blurAt(inner + distance));\nif (uRecipe[fillNormal] > 0.0) {\nvec3 fill = page(p, uRecipe[fillBlur]);\nfloat light = uRecipe[fillLighten];\nfloat dark = uRecipe[fillDarken];\nc = light * max(c, fill) + dark * min(c, fill) + (1.0 - light - dark) * c;\nc = mix(c, fill, uRecipe[fillNormal]);\n}\nfloat edge = unit(distance + 1.0);\nif (uRecipe[outerOpacity] * edge > 0.0) {\nfloat outer = bend(depth, uRecipe[outerAmount], uRecipe[outerHeight]);\nc = mix(c, page(p + outer * normal, blurAt(outer + distance)), uRecipe[outerOpacity] * edge);\n}\nc = tone(c);\nif (uRecipe[bleedOpacity] > 0.0) {\nfloat shift = bend(depth, uRecipe[bleed], uRecipe[bleed]);\nvec3 beyond = apply(uBleed, page(p + shift * normal, uRecipe[bleedBlur] * 0.5));\nfloat luma = unit(dot(c, LUMA));\nfloat amount = mix(1.0 - luma, luma, uRecipe[bleedDarkens]);\namount *= amount;\nc = mix(c, beyond, amount * amount * uRecipe[bleedOpacity] * unit(1.0 - distance));\n}\nreturn c;\n}\nfloat falloff(float z) {\nz = clamp(z, -2.0, 2.0);\nfloat s = z * z;\nreturn unit(0.5 + z * ((((-0.0005269 * s + 0.0076296) * s - 0.0482727) * s + 0.1836938) * s - 0.565899));\n}\nfloat lobe(float depth, float height, float cosine, float facing, bool hard) {\nfloat t = unit(depth / height);\nfloat band = hard ? mix(t < 1.0 ? 1.0 : 0.0, 1.0 - t, 0.75) : 1.0 - t;\nband *= unit(depth / uPixel + 0.5) * unit((height - depth) / uPixel + 0.5);\nreturn band * unit((facing - cosine) / max(1.0 - cosine, 1e-4));\n}\nfloat shine(float value, float amount) {\nreturn value / ((1.0 - value) * (1.0 / amount - 2.0) + 1.0);\n}\nfloat rim(float distance, vec2 normal) {\nfloat height = uRecipe[rimHeight];\nif (height <= 0.0) return 0.0;\nfloat shifted = distance + uRecipe[rimOffset];\nfloat depth = -shifted;\nbool stroke = uRecipe[rimOffset] < 0.0 && abs(height + uRecipe[rimOffset]) < 0.001;\nfloat covered = unit(0.5 - distance / uPixel);\nfloat radial = 1.0;\nfloat inner = 1.0 - covered;\nif (!stroke) {\nfloat t = 1.0 - unit(depth / height);\nradial = mix(t != 0.0 ? 1.0 : 0.0, t, 0.75);\ninner = unit((shifted + height) / uPixel + 0.5);\n}\nfloat envelope = radial * inner * unit(depth / uPixel + 0.5);\nfloat cosine = cos(uRecipe[rimSpread]);\nvec2 lobes = unit2((vec2(normal.x, -normal.x) - cosine) / max(1.0 - cosine, 1e-4)) * envelope;\nreturn shine(lobes.x, uRecipe[rimAmount]) + shine(lobes.y, uRecipe[rimAmount]);\n}\nvec3 tinted(vec3 c) {\nfloat amount = uRecipe[tintAmount];\nreturn amount > 0.0 ? mix(c, clamp(apply(uTint, c), 0.0, 1.0), amount) : c;\n}\nvec3 deepen(vec3 c, float hairline) {\nreturn c * (1.0 + uRecipe[rimBias] * hairline * (3.0 - 2.0 * c));\n}\nvoid main() {\nvec2 p = gl_FragCoord.xy * uFragment.xy + uFragment.zw;\nvec3 shape = field(p);\nfloat distance = shape.x;\nvec2 normal = shape.yz;\nfloat covered = unit(0.5 - distance / uPixel);\nvec4 result = vec4(0.0);\nif (covered < 1.0 && uRecipe[shadowOpacity] > 0.0) {\nfloat d = field(p - vec2(0.0, uRecipe[shadowOffset])).x;\nfloat a = falloff(d / uRecipe[shadowRadius]) * uRecipe[shadowOpacity];\nresult = vec4(vec3(uRecipe[shadowRed], uRecipe[shadowGreen], uRecipe[shadowBlue]), 1.0)\n* (uRecipe[shadowAlpha] * a);\n}\nif (covered > 0.0) {\nvec3 c = face(p, distance, normal);\nresult = mix(result, vec4(tinted(c), 1.0), covered);\n}\nif (uRecipe[ringOpacity] > 0.0 && (covered > 0.0 || uRecipe[ringMask] < 1.0)) {\nfloat d = field(p - vec2(0.0, uRecipe[ringOffset])).x / uRecipe[ringBlur];\nfloat band = unit(\nfalloff(d * 0.70710678) - falloff((d + uRecipe[ringWidth] / uRecipe[ringBlur]) * 0.70710678)\n);\nfloat ring = uRecipe[ringOpacity] * band * mix(1.0, covered, uRecipe[ringMask]);\nresult = result * (1.0 - ring) + vec4(0.0, 0.0, 0.0, ring);\n}\nfloat hairline = rim(distance, normal);\nif (hairline > 1e-5) {\nvec3 behind = vec3(0.0);\nvec3 c = result.rgb;\nfloat over = hairline;\nif (result.a < 1.0) {\nbehind = page(p, 0.0);\nvec3 toned = tone(behind);\ntoned = uRecipe[rimBias] < 0.0 ? min(toned, behind) : max(toned, behind);\ntoned = deepen(mix(behind, toned, hairline), hairline);\nif (uTintOut && uRecipe[tintAmount] > 0.0) {\nfloat reached = unit(0.5 - (distance + uRecipe[rimOffset]) / uPixel);\ntoned = mix(toned, tinted(toned), reached);\nover = max(over, reached * uRecipe[tintAmount]);\n}\nc = deepen(c, hairline) + toned * (1.0 - result.a);\n} else c = deepen(c, hairline);\nfloat a = result.a + (1.0 - result.a) * over;\nresult = vec4(c - (1.0 - a) * behind, a);\n}\nif (uRecipe[highlight] > 0.0 && distance < uPixel) {\nfloat cosine = cos(uRecipe[highlightSpread]);\nfloat soft = cos(uRecipe[highlightSpread] * 0.65);\nfloat light = 0.0;\nfor (float up = -1.0; up < 2.0; up += 2.0) {\nlight += shine(lobe(-distance, 1.0, cosine, normal.y * up, true), 0.5);\nlight += shine(lobe(-distance, 8.0, soft, normal.y * up, false), 0.5 * 0.15);\n}\nlight = unit(light * uRecipe[highlight]);\nfloat luma = dot(result.rgb, LUMA);\nvec3 vivid = uRecipe[highlightSaturation] * (result.rgb - luma) + uRecipe[highlightGain] * luma\n+ uRecipe[highlightLift] * result.a;\nresult.rgb = mix(result.rgb, clamp(vivid, 0.0, result.a), light);\n}\nif (uRecipe[glowFill] + uRecipe[glow] > 0.0 && covered > 0.0) {\nfloat luma = dot(result.rgb, LUMA);\nresult.rgb = mix(result.rgb, luma + 1.2 * (result.rgb - luma) + 0.05, uRecipe[glowFill] * covered);\nfloat d = length(p - vec2(uRecipe[glowX], uRecipe[glowY])) / uRecipe[glowRadius];\nvec3 lit = (luma + 1.5 * (result.rgb - luma)) * uRecipe[glowGain];\nresult.rgb = mix(result.rgb, clamp(lit, 0.0, 1.0), uRecipe[glow] * covered * 0.393 * exp(-1.2 * d * d));\n}\ncolor = clamp(result, 0.0, 1.0) * uRecipe[opacity];\n}\n", cd = "#version 300 es\nuniform vec4 uRect;\nuniform vec2 uTarget;\nout vec2 vUnit;\nvoid main() {\nvUnit = vec2(gl_VertexID & 1, gl_VertexID >> 1);\nvec2 position = (uRect.xy + vUnit * uRect.zw) / uTarget * 2.0 - 1.0;\ngl_Position = vec4(position, 0.0, 1.0);\n}\n", ld = "#version 300 es\nprecision highp float;\nuniform sampler2D uImage;\nuniform vec4 uSource;\nuniform vec4 uClip;\nuniform float uClipRadius;\nuniform float uOpacity;\nin vec2 vUnit;\nout vec4 color;\nvoid main() {\nvec2 q = abs(gl_FragCoord.xy - uClip.xy) - uClip.zw + uClipRadius;\nfloat distance = min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - uClipRadius;\nfloat inside = clamp(0.5 - distance, 0.0, 1.0);\nvec4 texel = texture(uImage, uSource.xy + vUnit * uSource.zw);\ncolor = texel * (uOpacity * inside);\n}\n", ud = 8, dd = 240, ef = typeof navigator < "u" && /Android/i.test(navigator.userAgent), tf = `${Object.entries(G).map(([e, t]) => `#define ${e} ${t}`).join("\n")}
#define RECIPE_LENGTH ${tl}
`, X = (e, t) => {
	let n = Math.max(e.x, t.x), r = Math.max(e.y, t.y);
	return {
		x: n,
		y: r,
		width: Math.min(e.x + e.width, t.x + t.width) - n,
		height: Math.min(e.y + e.height, t.y + t.height) - r
	};
}, Z = (e) => e.width <= 0 || e.height <= 0, nf = (e, t) => {
	if (!e) return t;
	let n = Math.min(e.x, t.x), r = Math.min(e.y, t.y);
	return {
		x: n,
		y: r,
		width: Math.max(e.x + e.width, t.x + t.width) - n,
		height: Math.max(e.y + e.height, t.y + t.height) - r
	};
}, rf = ({ x: e, y: t, width: n, height: r }, i) => ({
	x: e - i,
	y: t - i,
	width: n + 2 * i,
	height: r + 2 * i
}), af = ({ x: e, y: t, width: n, height: r, scaleX: i, scaleY: a }) => ({
	x: e,
	y: t,
	width: n * i,
	height: r * a
}), of = class {
	#e = new OffscreenCanvas(1, 1);
	#t;
	#n;
	#r;
	#i;
	#a;
	#o;
	#s = /* @__PURE__ */ new Map();
	#c = /* @__PURE__ */ new Map();
	#l;
	#u = [];
	#d = [];
	#f = 0;
	#p = 0;
	#m = !1;
	lost = !1;
	unmeasured = !1;
	constructor(e, t) {
		this.#l = t, this.#h(e), this.#g();
	}
	#h(e) {
		this.#e.addEventListener("webglcontextlost", (e) => {
			e.preventDefault(), this.lost = !0;
		}), this.#e.addEventListener("webglcontextrestored", () => {
			this.#e = new OffscreenCanvas(1, 1), this.lost = !1, this.#h(e), this.#g(), e();
		});
		let t = this.#e.getContext("webgl2", {
			alpha: !0,
			antialias: !1,
			depth: !1,
			powerPreference: "low-power"
		});
		if (!t) throw Error("WebGL2 isn't available in this browser");
		this.#t = t;
	}
	#g() {
		let e = this.#t;
		this.#m = !1, this.#s.clear(), this.#u = [];
		for (let e of this.#c.values()) e.signature = [], e.output = null;
		this.#n = new rd(e, cd, ld), this.#r = new rd(e, cd, td), this.#i = new rd(e, cd, nd), this.#a = new rd(e, cd, sd.replace("precision highp float;", `precision highp float;
${tf}`)), this.#o = new od(e), e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !0), e.blendFunc(e.ONE, e.ONE_MINUS_SRC_ALPHA), e.bindVertexArray(e.createVertexArray());
	}
	get ready() {
		return this.lost || this.#t.isContextLost() ? !1 : (this.#m ||= [
			this.#n,
			this.#r,
			this.#i,
			this.#a
		].every((e) => e.ready), this.#m);
	}
	addSurface(e, t) {
		let n = {
			id: e,
			canvas: t,
			context: t.getContext("2d"),
			signature: [],
			pieces: [],
			area: {
				x: 0,
				y: 0,
				width: 0,
				height: 0
			},
			seen: 0,
			damage: void 0,
			changed: void 0,
			measured: !1,
			frame: null,
			output: null,
			outputUsed: 0
		};
		t.addEventListener("contextrestored", () => {
			n.signature = [], this.#l();
		}), this.#c.set(e, n);
	}
	removeSurface(e) {
		let t = this.#c.get(e)?.output;
		t && ad(this.#t, t), this.#c.delete(e);
	}
	setImage(e, t, n, r) {
		let i = this.#t, a = this.#s.get(e);
		a || (a = {
			texture: i.createTexture(),
			version: 0,
			width: 0,
			height: 0
		}, i.bindTexture(i.TEXTURE_2D, a.texture), i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_S, i.CLAMP_TO_EDGE), i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_T, i.CLAMP_TO_EDGE), i.texParameteri(i.TEXTURE_2D, i.TEXTURE_MIN_FILTER, i.LINEAR), this.#s.set(e, a)), i.bindTexture(i.TEXTURE_2D, a.texture);
		let { RGBA: o, UNSIGNED_BYTE: s } = i;
		a.width === n && a.height === r ? i.texSubImage2D(i.TEXTURE_2D, 0, 0, 0, n, r, o, s, t) : (i.texImage2D(i.TEXTURE_2D, 0, o, n, r, 0, o, s, t), a.width = n, a.height = r), a.version = ++this.#f;
	}
	dropImage(e) {
		let t = this.#s.get(e);
		t && this.#t.deleteTexture(t.texture), this.#s.delete(e);
	}
	draw(e, t, n, r, i) {
		this.#p++, this.#d = n, this.unmeasured = !1;
		for (let e of r) this.#c.get(e.id).frame = e;
		let a = [], o = 0, s = () => {
			if (a.length !== 0) {
				for (let { surface: e, row: t, part: n, whole: r } of a) {
					let { canvas: i, context: a } = e, { x: o, y: s, width: c, height: l } = n;
					r && (i.width !== c || i.height !== l) && (i.width = c, i.height = l), r ? a.globalCompositeOperation = "copy" : (a.globalCompositeOperation = "source-over", a.clearRect(o, s, c, l)), a.drawImage(this.#e, 0, t, c, l, o, s, c, l);
				}
				a.length = 0, o = 0;
			}
		};
		for (let [r, c] of n.entries()) {
			if (c.kind !== "glass") continue;
			let n = this.#c.get(c.surface), l = n?.frame;
			if (!n || !l || l.width <= 0 || l.height <= 0) continue;
			let u = cu(l, e), d = this.#_(r, t, u, e), f = ep(l, u, e), p = n.seen === this.#p - 1 && tp(f, n.signature), m = p ? rp(n.pieces, n.area, d, u) : void 0;
			Object.assign(n, {
				signature: f,
				pieces: d,
				area: u,
				seen: this.#p
			}), n.damage = p ? m && ip(n, l, m) : af(l), n.damage && (n.measured = !1);
			let h = i && l.adapts && !n.measured;
			if (h ? n.measured = !0 : l.adapts && !n.measured && (this.unmeasured = !0), !n.damage) {
				h && this.#y(n, l, d, u, e, -1, "meter");
				continue;
			}
			let g = {
				x: 0,
				y: 0,
				...df(l, e)
			}, _ = !h && op(l, n.damage, d, g, e) || g;
			_ === g && (n.changed = void 0, n.damage = af(l));
			let { width: v, height: y } = _;
			o > 0 && o + y > Math.max(this.#e.height, 2048) && s();
			let b = o + y;
			(this.#e.width < v || this.#e.height < b) && (s(), this.#e.width = Math.max(this.#e.width, v), this.#e.height = Math.max(Math.min(2 * this.#e.height, 2048), b)), this.#y(n, l, d, u, e, o, _ === g ? "all" : _, h), a.push({
				surface: n,
				row: o,
				part: _,
				whole: _ === g
			}), o += y;
		}
		s(), this.#o.sweep();
		for (let e of this.#c.values()) e.output && this.#p - e.outputUsed > dd && (ad(this.#t, e.output), e.output = null);
	}
	#_(e, t, n, r) {
		let i = (e, { x: n, y: r, width: i, height: a }) => {
			let o = e * 5, s = t[o + 2], c = t[o + 3];
			return {
				x: t[o] + n * s,
				y: t[o + 1] + r * c,
				width: i * s,
				height: a * c
			};
		}, a = [], o = (e) => {
			Z(X(e.rect, e.clip)) || a.push(e);
		}, s = this.#d[e], c = s.surface;
		for (let [a, l] of this.#d.slice(0, e).entries()) {
			if (l.kind === "glass") {
				let e = this.#c.get(l.surface);
				if (!e?.frame) continue;
				let i = af(e.frame);
				if (Z(X(i, n))) continue;
				e.output || this.#v(e, a, t, r), e.outputUsed = this.#p;
				let { texture: s } = e.output;
				o({
					of: -l.surface,
					texture: s,
					source: [
						0,
						0,
						1,
						1
					],
					rect: i,
					clip: n,
					clipRadius: 0,
					opacity: 1,
					front: !1,
					content: !1,
					damage: e.damage
				});
				continue;
			}
			if (l.only && l.only !== c || l.except === c) continue;
			let e = l.opacity * t[l.space * 5 + 4], u = n, d = 0;
			for (let e of l.clips) {
				let n = i(e.space, e), r = e.radius * t[e.space * 5 + 2];
				r > 0 && !sf(n, u, r) && (d = r), u = X(u, n);
			}
			if (!(Z(u) || e <= 0)) for (let n of l.images) {
				if (n.density && n.density !== s.density) continue;
				let r = l.frost && {
					...l.frost,
					radius: l.frost.radius * t[l.space * 5 + 2]
				}, a = r ? uf : this.#s.get(n.id);
				if (!a) continue;
				let [f, p] = [n.inset / a.width, n.inset / a.height];
				o({
					of: a.version,
					texture: a.texture,
					source: [
						f,
						p,
						1 - 2 * f,
						1 - 2 * p
					],
					rect: i(l.space, n),
					clip: u,
					clipRadius: d,
					opacity: e,
					front: l.front,
					content: l.content === c,
					frost: r
				});
			}
		}
		return a;
	}
	#v(e, t, n, r) {
		let i = e.frame, { width: a, height: o } = df(i, r);
		e.output = id(this.#t, a, o);
		let s = cu(i, r), c = this.#_(t, n, s, r);
		this.#y(e, i, c, s, r, -1, "all");
	}
	#y(e, t, n, r, i, a, o, s = o === "meter") {
		let c = this.#t, l = t.recipe, u = ou(l, i), d = Math.max(l[G.blur] * Math.max(l[G.blurAt0], l[G.blurAt2], l[G.blurAt3]), l[G.fillNormal] > 0 ? l[G.fillBlur] : 0, l[G.bleedOpacity] > 0 ? l[G.bleedBlur] / 2 : 0), f = Math.max(0, ...n.map(({ frost: e }) => e ? 1.2 * e.radius : 0)), p = Math.max(d, f), m = p > 0 ? Math.max(2, Math.ceil(Math.log2(p * u * 1.6)) + 1) : 1, h = typeof o == "object" ? sp(o, t, r, m, u, i) : r, g = Math.max(64, 2 ** (m - 1)), _ = Math.ceil(h.width * u / g) * g, v = Math.ceil(h.height * u / g) * g, y = this.#o.get(_, v, m);
		c.enable(c.BLEND), c.bindFramebuffer(c.FRAMEBUFFER, y.framebuffers[0]), c.viewport(0, 0, _, v), c.clearColor(0, 0, 0, 0), c.clear(c.COLOR_BUFFER_BIT);
		let b = [_, v];
		for (let e of n) e.front || e.content || (e.frost ? y = this.#b(y, e, e.frost, h, u) : this.#x(e, h, u, u, b));
		let x = n.filter((e) => e.content), S = x.length > 0 ? this.#o.get(_, v, 1, y) : void 0;
		if (S) {
			c.bindFramebuffer(c.FRAMEBUFFER, S.framebuffers[0]), c.viewport(0, 0, _, v), c.clear(c.COLOR_BUFFER_BIT);
			for (let e of x) this.#x(e, h, u, u, b);
			c.activeTexture(c.TEXTURE1), c.bindTexture(c.TEXTURE_2D, S.texture), c.activeTexture(c.TEXTURE0);
		}
		c.disable(c.BLEND), this.#S(y);
		let C = Math.min(ud, t.shapes.length / 8), w = /* @__PURE__ */ new Float32Array(32), T = /* @__PURE__ */ new Float32Array(32);
		for (let e = 0; e < C; e++) {
			let n = e * 8;
			w.set(t.shapes.subarray(n, n + 4), e * 4), T.set(t.shapes.subarray(n + 4, n + 8), e * 4);
		}
		let E = 1 / i, D = {
			uBackdrop: 0,
			uContent: 1,
			uHasContent: +!!S,
			uCount: C,
			uShape: w,
			uRadii: T,
			uMelt: t.melt,
			uSoft: t.soft,
			uRecipe: l,
			uPixel: E,
			uDensity: u * t.scaleX,
			uMap: [
				t.scaleX * u / _,
				t.scaleY * u / v,
				(t.x + t.originX * t.scaleX - h.x) * u / _,
				(t.y + t.originY * t.scaleY - h.y) * u / v
			],
			uFace: uu(l[G.faceWhite], l[G.faceBlack], l[G.faceSaturation], l[G.faceVeil]),
			uBleed: uu(l[G.bleedWhite], l[G.bleedBlack], l[G.bleedSaturation], 0),
			uTint: ed(l[G.tintRed], l[G.tintGreen], l[G.tintBlue], t.dark),
			uTintOut: +!t.dark
		};
		if (s && this.#C(t.id, y, w, C, D.uMap), o === "meter") return;
		let { width: O, height: k } = df(t, i), { x: ee, y: te, width: A, height: j } = o === "all" ? {
			x: 0,
			y: 0,
			width: O,
			height: k
		} : o;
		if (c.bindTexture(c.TEXTURE_2D, y.texture), e.output && ((e.output.width !== O || e.output.height !== k) && (ad(c, e.output), e.output = id(c, O, k), c.bindTexture(c.TEXTURE_2D, y.texture)), c.bindFramebuffer(c.FRAMEBUFFER, e.output.framebuffers[0]), c.viewport(0, 0, O, k), this.#a.draw({
			...D,
			uTarget: [O, k],
			uRect: [
				ee,
				te,
				A,
				j
			],
			uFragment: [
				E,
				E,
				-t.originX,
				-t.originY
			]
		})), a < 0) return;
		let M = this.#e.height - a - j, ne = [this.#e.width, this.#e.height];
		c.bindFramebuffer(c.FRAMEBUFFER, null), c.viewport(0, 0, ...ne), e.output ? (c.bindTexture(c.TEXTURE_2D, e.output.texture), this.#n.draw({
			uTarget: ne,
			uRect: [
				0,
				M,
				A,
				j
			],
			uSource: [
				ee / O,
				(te + j) / k,
				A / O,
				-j / k
			],
			uClip: [
				A / 2,
				M + j / 2,
				A,
				j
			],
			uClipRadius: 0,
			uOpacity: 1
		})) : this.#a.draw({
			...D,
			uTarget: ne,
			uRect: [
				0,
				M,
				A,
				j
			],
			uFragment: [
				E,
				-E,
				ee * E - t.originX,
				(M + j + te) * E - t.originY
			]
		}), c.enable(c.BLEND);
		let re = i / t.scaleX, ie = {
			x: t.x,
			y: t.y + (M + j) / re
		};
		for (let e of n) e.front && this.#x(e, ie, re, -re, ne);
	}
	#b(e, t, { radius: n, color: r, side: i }, a, o) {
		let s = this.#t, { width: c, height: l, levels: u } = e;
		s.disable(s.BLEND), this.#S(e);
		let d = this.#o.get(c, l, u, e);
		return s.bindTexture(s.TEXTURE_2D, e.texture), s.bindFramebuffer(s.FRAMEBUFFER, d.framebuffers[0]), s.viewport(0, 0, c, l), this.#i.draw({
			uTarget: [c, l],
			uRect: [
				0,
				0,
				c,
				l
			],
			uBox: cf(t, a, o, o),
			...lf(t, a, o, o),
			uOpacity: t.opacity,
			uBlur: n * o,
			uSide: i,
			uColor: r
		}), s.enable(s.BLEND), d;
	}
	#x(e, t, n, r, i) {
		let a = this.#t;
		a.bindTexture(a.TEXTURE_2D, e.texture), this.#n.draw({
			uTarget: i,
			uRect: cf(e, t, n, r),
			uSource: e.source,
			...lf(e, t, n, r),
			uOpacity: e.opacity
		});
	}
	#S({ texture: e, width: t, height: n, levels: r, framebuffers: i }) {
		let a = this.#t;
		if (r !== 1) {
			if (a.bindTexture(a.TEXTURE_2D, e), ef) {
				let e = this.#o.get(t >> 1 || 1, n >> 1 || 1, 1);
				a.bindFramebuffer(a.FRAMEBUFFER, e.framebuffers[0]);
				for (let e = 1; e < r; e++) {
					let r = t >> e || 1, i = n >> e || 1;
					a.viewport(0, 0, r, i), this.#r.draw({
						uTarget: [r, i],
						uRect: [
							0,
							0,
							r,
							i
						],
						uTexel: [1 / r, 1 / i],
						uLevel: e - 1
					}), a.copyTexSubImage2D(a.TEXTURE_2D, e, 0, 0, 0, 0, r, i);
				}
			} else {
				for (let e = 1; e < r; e++) {
					let r = t >> e || 1, o = n >> e || 1;
					a.texParameteri(a.TEXTURE_2D, a.TEXTURE_BASE_LEVEL, e - 1), a.texParameteri(a.TEXTURE_2D, a.TEXTURE_MAX_LEVEL, e - 1), a.bindFramebuffer(a.FRAMEBUFFER, i[e]), a.viewport(0, 0, r, o), this.#r.draw({
						uTarget: [r, o],
						uRect: [
							0,
							0,
							r,
							o
						],
						uTexel: [1 / r, 1 / o],
						uLevel: 0
					});
				}
				a.texParameteri(a.TEXTURE_2D, a.TEXTURE_BASE_LEVEL, 0), a.texParameteri(a.TEXTURE_2D, a.TEXTURE_MAX_LEVEL, r - 1);
			}
		}
	}
	#C(e, t, n, r, [i, a, o, s]) {
		let c = this.#t, l = t.levels - 1, [u, d] = [t.width >> l || 1, t.height >> l || 1], [f, p, m, h] = [
			1,
			1,
			0,
			0
		];
		for (let e = 0; e < r * 4; e += 4) {
			let [t, r, c, l] = n.subarray(e, e + 4);
			f = Math.min(f, o + (t - c) * i), m = Math.max(m, o + (t + c) * i), p = Math.min(p, s + (r - l) * a), h = Math.max(h, s + (r + l) * a);
		}
		let g = Math.min(u - 1, Math.max(0, Math.round(f * u))), _ = Math.min(d - 1, Math.max(0, Math.round(p * d))), v = Math.max(1, Math.min(u, Math.round(m * u)) - g), y = Math.max(1, Math.min(d, Math.round(h * d)) - _), b = v * y * 4, x = c.createBuffer();
		c.bindBuffer(c.PIXEL_PACK_BUFFER, x), c.bufferData(c.PIXEL_PACK_BUFFER, b, c.STREAM_READ), c.bindFramebuffer(c.FRAMEBUFFER, t.framebuffers[l]), c.readPixels(g, _, v, y, c.RGBA, c.UNSIGNED_BYTE, 0), c.bindBuffer(c.PIXEL_PACK_BUFFER, null);
		let S = c.fenceSync(c.SYNC_GPU_COMMANDS_COMPLETE, 0);
		this.#u.push({
			id: e,
			buffer: x,
			bytes: b,
			done: S
		});
	}
	get measuring() {
		return this.#u.length > 0;
	}
	*measured() {
		let e = this.#t;
		for (; this.#u[0];) {
			let { id: t, buffer: n, bytes: r, done: i } = this.#u[0];
			if (e.getSyncParameter(i, e.SYNC_STATUS) !== e.SIGNALED) return;
			this.#u.shift();
			let a = new Uint8Array(r);
			e.bindBuffer(e.PIXEL_PACK_BUFFER, n), e.getBufferSubData(e.PIXEL_PACK_BUFFER, 0, a), e.bindBuffer(e.PIXEL_PACK_BUFFER, null), e.deleteBuffer(n), e.deleteSync(i);
			let o = 0, s = 0;
			for (let e = 0; e < r; e += 4) o += .2126 * a[e] + .7152 * a[e + 1] + .0722 * a[e + 2], s += a[e + 3];
			yield [t, s > 0 ? o / s : 1];
		}
	}
};
function sf(e, t, n) {
	return e.x + n <= t.x && e.y + n <= t.y && e.x + e.width - n >= t.x + t.width && e.y + e.height - n >= t.y + t.height;
}
var cf = ({ rect: e }, t, n, r) => [
	(e.x - t.x) * n,
	(e.y - t.y) * r,
	e.width * n,
	e.height * r
], lf = ({ clip: e, clipRadius: t }, n, r, i) => ({
	uClip: [
		(e.x + e.width / 2 - n.x) * r,
		(e.y + e.height / 2 - n.y) * i,
		e.width / 2 * r,
		e.height / 2 * Math.abs(i)
	],
	uClipRadius: t * r
}), uf = {
	texture: null,
	version: 0,
	width: 1,
	height: 1
}, Q = (e) => Math.round(e * 64), df = (e, t) => ({
	width: Math.max(1, Math.round(e.width * t)),
	height: Math.max(1, Math.round(e.height * t))
}), ep = (e, t, n) => [
	n,
	t.width,
	t.height,
	e.scaleX,
	e.scaleY,
	e.width,
	e.height,
	e.originX,
	e.originY,
	e.melt,
	e.soft,
	+!!e.dark,
	...e.shapes,
	...e.recipe
], tp = (e, t) => e.length === t.length && e.every((e, n) => e === t[n]), np = (e, t, n, r) => Q(e.x - t.x) === Q(n.x - r.x) && Q(e.y - t.y) === Q(n.y - r.y) && Q(e.width) === Q(n.width) && Q(e.height) === Q(n.height);
function rp(e, t, n, r) {
	let i = (e, n) => e !== void 0 && n !== void 0 && e.of === n.of && Q(e.opacity) === Q(n.opacity) && Q(e.clipRadius) === Q(n.clipRadius) && e.front === n.front && e.content === n.content && np(e.rect, t, n.rect, r) && np(e.clip, t, n.clip, r) && Q(e.frost?.radius ?? 0) === Q(n.frost?.radius ?? 0) && tp(e.frost?.color ?? [], n.frost?.color ?? []), a = 0;
	for (; a < n.length && i(e[a], n[a]);) a++;
	let o = 0;
	for (; o < Math.min(n.length, e.length) - a && i(e[e.length - 1 - o], n[n.length - 1 - o]);) o++;
	let s, c = ({ rect: e, clip: t }, n = 0, r = 0) => {
		let i = X(e, t);
		s = nf(s, {
			...i,
			x: i.x + n,
			y: i.y + r
		});
	};
	for (let n of e.slice(a, e.length - o)) c(n, r.x - t.x, r.y - t.y);
	for (let [e, t] of n.entries()) {
		e >= a && e < n.length - o && c(t);
		let { damage: r, frost: i, rect: l, clip: u } = t;
		if (r) {
			let e = X(r, u);
			Z(e) || (s = nf(s, e));
		}
		if (i && s) {
			let e = X(rf(s, 3 * i.radius), X(l, u));
			!Z(e) && !Z(X(s, l)) && (s = nf(s, e));
		}
	}
	return s;
}
function ip(e, t, n) {
	let { x: r, y: i } = e.area, a = nf(e.changed, {
		...n,
		x: n.x - r,
		y: n.y - i
	});
	e.changed = a;
	let o = {
		...a,
		x: a.x + r,
		y: a.y + i
	}, s = {
		width: a.width / t.scaleX,
		height: a.height / t.scaleY
	}, c = X(rf(o, au(t.recipe, s, ap(o, t)) * t.scaleX), af(t));
	return Z(c) ? void 0 : c;
}
function ap({ x: e, y: t, width: n, height: r }, i) {
	if (i.shapes.length !== 8) return !1;
	let [a, o, s, c] = i.shapes, l = i.x + (i.originX + a - s) * i.scaleX, u = i.y + (i.originY + o - c) * i.scaleY;
	return e >= l && t >= u && e + n <= l + 2 * s * i.scaleX && t + r <= u + 2 * c * i.scaleY;
}
function op(e, t, n, r, i) {
	if (e.scaleX !== 1 || e.scaleY !== 1 || n.some((e) => e.front || e.content)) return;
	let a = Math.max(0, Math.floor((t.x - e.x) * i)), o = Math.max(0, Math.floor((t.y - e.y) * i)), s = Math.min(r.width, Math.ceil((t.x + t.width - e.x) * i)), c = Math.min(r.height, Math.ceil((t.y + t.height - e.y) * i)), l = {
		x: a,
		y: o,
		width: s - a,
		height: c - o
	};
	return l.width * l.height < .7 * r.width * r.height ? l : void 0;
}
function sp(e, t, n, r, i, a) {
	let o = au(t.recipe, {
		width: 1e6,
		height: 1e6
	}, !1), s = 2 ** (r - 1) / i, c = (e, t) => t + Math.max(0, Math.floor((e - t) / s)) * s, l = c(t.x + e.x / a - o, n.x), u = c(t.y + e.y / a - o, n.y);
	return {
		x: l,
		y: u,
		width: Math.min(n.x + n.width, t.x + (e.x + e.width) / a + o) - l,
		height: Math.min(n.y + n.height, t.y + (e.y + e.height) / a + o) - u
	};
}
// src/scene/loop.ts
var cp = 1 / 30, lp = class {
	#e;
	#t;
	#n = document.createElement("span");
	#r = 0;
	#i;
	#a = 0;
	#o = !1;
	constructor(e, t) {
		this.#e = e, this.#t = t, this.#n.setAttribute("data-lg-ignore", ""), this.#n.style.cssText = "position:fixed;contain:strict;visibility:hidden;width:1px", document.documentElement.append(this.#n), new ResizeObserver(this.#l).observe(this.#n);
	}
	wake() {
		this.#r ||= requestAnimationFrame(this.#s);
	}
	once() {
		this.#r === 0 && !this.#o && this.#c(performance.now());
	}
	#s = (e) => {
		this.#r = requestAnimationFrame(this.#s), this.#c(e), this.#e(e, this.#a);
	};
	#c(e) {
		this.#a = Math.min(cp, (e - (this.#i ?? e - 1e3 / 120)) / 1e3), this.#i = e, this.#n.style.height = this.#n.style.height === "1px" ? "2px" : "1px", this.#o = !0;
	}
	#l = () => {
		this.#o && (this.#o = !1, cancelAnimationFrame(this.#r), this.#r = 0, this.#t(this.#i, this.#a) ? this.wake() : this.#i = void 0);
	};
}, up = /^(transform|translate|scale|opacity)$/, dp = /Color$|^(opacity|color|background.*|boxShadow|fill.*|stroke.*|clipPath|mask.*|webkitMask.*|visibility)$/, em = /^(transform|translate|scale|rotate)$/, tm = 64, nm = /^(offset|computedOffset|easing|composite)$/, rm = class {
	#e;
	#t;
	#n = /* @__PURE__ */ new WeakSet();
	#r = [];
	constructor(e, t) {
		this.#e = e, this.#t = t;
	}
	scan(e) {
		this.#r = [];
		for (let t of document.getAnimations()) {
			let { effect: n, timeline: r } = t;
			if (t.playState !== "running" || !(n instanceof KeyframeEffect)) continue;
			let { target: i } = n;
			if (!i || n.pseudoElement || i.closest("[data-lg-ignore]")) continue;
			let a = i.closest("[data-lg-hic-canvas]");
			if (a && a !== i && !e.some((e) => a.contains(e))) continue;
			if (!this.#n.has(t)) {
				this.#n.add(t);
				for (let e of [
					"finish",
					"cancel",
					"remove"
				]) t.addEventListener(e, this.#t);
			}
			let o = n.getKeyframes(), s = [...new Set(o.flatMap(Object.keys))].filter((e) => !nm.test(e)), c = am(i), l = c ?? i, u = c ? getComputedStyle(c).overflow === "visible" ? void 0 : 0 : om(i, o, s);
			this.#r.push({
				animation: t,
				element: l,
				followed: !c && s.length > 0 && s.every((e) => up.test(e)) && !cm(o),
				frames: o,
				names: s,
				loose: u === void 0,
				far: (u ?? 0) + (im(l) ? tm : 4),
				holds: r instanceof DocumentTimeline && e.some((e) => l.contains(e))
			});
		}
	}
	near(e) {
		return this.#r.length === 0 ? this.#r : this.#r.filter((t) => {
			if (t.loose || t.holds) return !0;
			let n = t.element.getBoundingClientRect(), r = this.#e.spanOf(t.element, n);
			if (!r) return !0;
			let i = t.far;
			return e.some((e) => r.x - i < e.x + e.width && r.y - i < e.y + e.height && r.x + r.width + i > e.x && r.y + r.height + i > e.y);
		});
	}
};
function im(e) {
	if (e.childElementCount > 0 && !(e instanceof SVGElement)) return !0;
	let { boxShadow: t, textShadow: n, filter: r, outlineStyle: i } = getComputedStyle(e);
	return ![
		t,
		n,
		r,
		i
	].every((e) => e === "none");
}
function am(e) {
	let t;
	for (let n = e.parentElement?.closest("svg"); n; n = n.parentElement?.closest("svg")) t = n;
	return t;
}
function om(e, t, n) {
	if (!n.every((e) => dp.test(e) || em.test(e))) return;
	let r = n.filter((e) => em.test(e));
	if (r.length === 0) return 0;
	let { offsetWidth: i, offsetHeight: a } = e, o = getComputedStyle(e), s = {
		width: i ?? N(o.width),
		height: a ?? N(o.height)
	}, [c = 0, l = 0] = o.transformOrigin.split(" ").map(N), u = [];
	for (let e of t) {
		if (lm(e.easing) || e.composite === "add" || e.composite === "accumulate") return;
		let t = um(e, r, s, o);
		if (!t) return;
		u.push(t);
	}
	let d = (e) => Math.max(...e) - Math.min(...e), f = u.some((e) => e.turned), p = Math.hypot(d(u.map(({ x: e }) => e)), d(u.map(({ y: e }) => e))), m = Math.hypot(Math.max(c, Math.max(s.width, e.scrollWidth) - c), Math.max(l, Math.max(s.height, e.scrollHeight) - l)), h = u.map(({ scale: e }) => e), g = c <= s.width && l <= s.height && c >= 0 && l >= 0, _ = m * (f ? (g ? 1 : 2) * Math.max(...h) : d(h));
	return ((f ? 2 * Math.max(...u.map(({ x: e, y: t }) => Math.hypot(e, t))) : p) + _) * sm(e.parentElement);
}
function sm(e) {
	let t = 1;
	for (let n = e; n; n = n.parentElement) {
		let { transform: e, scale: r } = getComputedStyle(n);
		if (e !== "none") {
			let { a: n, b: r, c: i, d: a } = new DOMMatrixReadOnly(e);
			t *= Math.max(Math.hypot(n, r), Math.hypot(i, a));
		}
		r !== "none" && (t *= Math.max(...r.split(" ").map(Number)));
	}
	return Math.max(1, t);
}
var cm = (e) => e.some((e) => /rotate|skew|matrix|3d/.test(String(e.transform)));
function lm(e) {
	if (e.startsWith("linear(")) return !0;
	let [, t = 0, , n = 0] = /^cubic-bezier\((.*)\)/.exec(e)?.[1]?.split(",").map(Number) ?? [];
	return Math.min(t, n) < 0 || Math.max(t, n) > 1;
}
function um(e, t, n, r) {
	let [i, a, o, s] = [
		0,
		0,
		1,
		!1
	], c = (e = "0", t = "0") => {
		i += o * dm(e, n.width, r), a += o * dm(t, n.height, r);
	};
	for (let n of t) {
		let t = e[n];
		if (typeof t != "string") return;
		if (t !== "none") {
			if (n === "translate") {
				let [e, n, r] = t.split(" ");
				if (r && N(r) !== 0) return;
				c(e, n);
			} else if (n === "scale") o *= Math.max(...t.split(" ").map((e) => Math.abs(+e)));
			else if (n === "rotate") {
				if (/[xy ]/.test(t.replace(/^z /, ""))) return;
				s = !0;
			} else for (let [, e, n = ""] of t.matchAll(/([a-z\d]+)\(([^)]*)\)/gi)) {
				let t = n.split(",").map((e) => e.trim()), [r = "0", i, a] = t;
				if (e === "translate") c(r, i);
				else if (e === "translateX") c(r);
				else if (e === "translateY") c("0", r);
				else if (e === "translate3d" && N(a) === 0) c(r, i);
				else if (/^scale[XY]?$/.test(e)) o *= Math.max(...t.map((e) => Math.abs(+e)));
				else if (/^rotateZ?$/.test(e)) s = !0;
				else if (e === "matrix") {
					let [e = 1, n = 0, r = 0, i = 1, a = 0, l = 0] = t.map(Number);
					c(`${a}px`, `${l}px`), o *= Math.max(Math.hypot(e, n), Math.hypot(r, i)), s ||= n !== 0 || r !== 0;
				} else return;
			}
		}
	}
	return Number.isFinite(i + a + o) ? {
		x: i,
		y: a,
		scale: o,
		turned: s
	} : void 0;
}
function dm(e, t, n) {
	let [, r, i] = /^(-?[\d.]+(?:e-?\d+)?)([a-z%]*)$/.exec(e) ?? [], a = {
		"": 1,
		px: 1,
		"%": t / 100,
		em: N(n.fontSize),
		rem: N(getComputedStyle(document.documentElement).fontSize),
		vw: innerWidth / 100,
		vh: innerHeight / 100
	};
	return Number(r) * (a[i ?? ""] ?? NaN);
}
function eh({ animation: e, names: t }) {
	let n = e.effect;
	if (t.length === 0) return String(n.getComputedTiming().progress);
	let r = getComputedStyle(n.target);
	return t.map((e) => r[e]).join();
}
function th({ animation: e, frames: t, names: n }) {
	let { effect: r, currentTime: i, playbackRate: a } = e;
	if (!(r instanceof KeyframeEffect) || typeof i != "number") return 0;
	let { progress: o, duration: s, direction: c } = r.getComputedTiming(), { easing: l } = r.getTiming();
	if (l !== "linear" || c !== "normal" || typeof s != "number" || typeof o != "number" || a <= 0) return 0;
	let u = t.findIndex(({ computedOffset: e }) => e > o), [d, f] = [t[u - 1], t[u]];
	if (!d || !f) return 0;
	let p = (e) => (e - o) * s / a / 1e3;
	if (n.every((e) => d[e] !== void 0 && d[e] === f[e]) && n.length > 0) return p(f.computedOffset);
	let [, m] = /^steps\((\d+)/.exec(d.easing) ?? [];
	if (!m) return 0;
	let h = f.computedOffset - d.computedOffset, g = Math.floor((o - d.computedOffset) / h * Number(m)) + 1;
	return p(d.computedOffset + g / Number(m) * h);
}
// src/scene/styles.css?raw
var nh = "[data-lg-layer] {\nposition: absolute;\ninset: 0;\nz-index: -1;\ncontain: layout;\npointer-events: none;\n& > canvas {\nposition: absolute;\nmax-width: none;\nmargin: 0;\ntransform-origin: 0 0;\n}\n}\n[data-lg-layer=\"above\"] {\nz-index: 1;\n}\n:is([data-lg-menu-popup], [data-lg-row]):focus {\noutline: none;\n}\n[data-lg-held],\n[data-lg-held] * {\n-webkit-user-select: none;\nuser-select: none;\n}\n@layer liquid-glass {\n:where([data-lg-surface]) {\nposition: relative;\nisolation: isolate;\n}\n[data-lg-flipped][data-lg-tone=\"dark\"] {\ncolor-scheme: dark;\ncolor: #fff;\n}\n[data-lg-flipped][data-lg-tone=\"light\"] {\ncolor-scheme: light;\ncolor: #000;\n}\n:where([data-lg-button], [data-lg-switch], [data-lg-item], [data-lg-toolbar-button]) {\nappearance: none;\nborder: 0;\nmargin: 0;\npadding: 0;\nbackground: none;\ncolor: inherit;\nfont: inherit;\ntext-decoration: none;\ncursor: default;\n}\n:where(:root) {\n--lg-button-height: 44px;\n--lg-button-padding: 16px;\n--lg-toolbar-item-size: 36px;\n--lg-toolbar-item-padding: 0px;\n--lg-toolbar-gap: 0px;\n--lg-toolbar-padding: 4px;\n--lg-toolbar-space: 8px;\n--lg-tab-bar-height: 62px;\n--lg-switch-height: 28px;\n--lg-slider-height: 34px;\n--lg-menu-font: 17px;\n--lg-menu-row: 2.471em;\n--lg-menu-padding: 0.588em;\n--lg-menu-width: 14.706em;\n}\n@media (pointer: fine) {\n:where(:root:not([data-lg-sizes=\"touch\"])) {\n--lg-button-height: 32px;\n--lg-button-padding: 12px;\n--lg-toolbar-item-size: 28px;\n--lg-toolbar-padding: 2px;\n--lg-tab-bar-height: 48px;\n--lg-segmented-height: 28px;\n--lg-switch-height: 20px;\n--lg-slider-height: 24px;\n--lg-menu-font: 13px;\n--lg-menu-row: 28px;\n--lg-menu-padding: 6px;\n--lg-menu-width: 176px;\n}\n}\n:where(\n[data-lg-button],\n[data-lg-switch],\n[data-lg-slider],\n[data-lg-pad],\n[data-lg-segmented],\n[data-lg-tabbar],\n[data-lg-toolbar],\n[data-lg-menu-trigger],\n[data-lg-menu-layer]\n) {\n-webkit-tap-highlight-color: transparent;\n-webkit-touch-callout: none;\n-webkit-user-select: none;\nuser-select: none;\ntouch-action: manipulation;\n}\n:where(\n[data-lg-button],\n[data-lg-switch],\n[data-lg-slider],\n[data-lg-pad],\n[data-lg-item],\n[data-lg-toolbar-button]\n) {\n&:disabled,\n&[data-disabled] {\nopacity: 0.5;\n}\n&:focus-visible {\noutline: var(--lg-focus-ring, 2px solid light-dark(#0088ff, #0091ff));\noutline-offset: 2px;\n}\n}\n:where([data-lg-thumb], [data-lg-pill]) {\nposition: absolute;\nleft: 0;\ntop: 0;\nborder-radius: 999px;\ntransform-origin: 0 0;\npointer-events: none;\n}\n:where([data-lg-lens]) {\nposition: absolute;\ninset: 0;\nz-index: 1;\npointer-events: none;\n}\n:where([data-lg-button], [data-lg-toolbar-button]) {\ntransition: -webkit-text-fill-color 0.4s;\n& > :not([data-lg-ignore]) {\ntransition: opacity 0.4s;\n}\n&:is([data-lg-pressed], [data-lg-menu-trigger][data-popup-open]) {\n-webkit-text-fill-color: color-mix(in srgb, currentcolor 60%, transparent);\ntransition-duration: 0.1s;\n& > :not([data-lg-ignore]) {\n-webkit-text-fill-color: currentcolor;\nopacity: 0.6;\ntransition-duration: 0.1s;\n}\n}\n}\n:where([data-lg-button]) {\ndisplay: inline-flex;\nalign-items: center;\njustify-content: center;\ngap: 6px;\nheight: var(--lg-button-height);\npadding: 0 var(--lg-button-padding);\nbox-sizing: border-box;\nborder-radius: 999px;\nwhite-space: nowrap;\n}\n:where([data-lg-switch]) {\n--height: var(--lg-switch-height);\nposition: relative;\nflex: none;\ndisplay: inline-block;\nwidth: calc(var(--height) * 2.25);\nheight: var(--height);\nborder-radius: 999px;\nvertical-align: middle;\ntouch-action: none;\n& > [data-lg-track] {\nposition: absolute;\ninset: 0;\noverflow: hidden;\nborder-radius: inherit;\nbackground: light-dark(rgb(60 60 67 / 0.298), rgb(235 235 245 / 0.298));\n}\n& [data-lg-fill] {\n--on: var(--lg-switch-on, light-dark(#34c759, #30d158));\nposition: absolute;\nleft: 0;\ntop: 0;\nwidth: calc(var(--height) * 22.5);\nheight: 100%;\nbackground: linear-gradient(to right, var(--on) 10%, rgb(from var(--on) r g b / 0) 90%);\n&:dir(rtl) {\nleft: auto;\nright: 0;\nbackground-image: linear-gradient(\nto left,\nvar(--on) 10%,\nrgb(from var(--on) r g b / 0) 90%\n);\n}\n}\n& > [data-lg-thumb] {\nbackground: #fff;\n}\n}\n:where([data-lg-pad]) {\nposition: relative;\ntouch-action: none;\n& > [data-lg-thumb] {\nbox-sizing: border-box;\nborder: 3px solid #fff;\nbackground: var(--lg-pad-fill, transparent);\nbox-shadow: 0 1px 10px rgb(0 0 0 / 0.3);\n}\n}\n:where([data-lg-slider]) {\nposition: relative;\n--height: var(--lg-slider-height);\nheight: var(--height);\nmin-width: 80px;\nborder-radius: 999px;\ntouch-action: pan-y;\n& > [data-lg-track] {\nposition: absolute;\nleft: 0;\ntop: 50%;\ntranslate: 0 -50%;\nwidth: 100%;\nheight: 6px;\noverflow: hidden;\nborder-radius: 999px;\nbackground: var(--lg-slider-track, light-dark(rgb(0 0 0 / 0.1), rgb(255 255 255 / 0.1)));\n}\n& [data-lg-fill] {\ndisplay: block;\nheight: 100%;\nborder-radius: 999px;\nbackground: var(--lg-slider-fill, light-dark(#0088ff, #0091ff));\n}\n& > [data-lg-ticks] {\nposition: absolute;\ninset: calc(50% + var(--height) * 0.235) calc(var(--height) / 2) auto;\ndisplay: flex;\njustify-content: space-between;\n& > span {\nwidth: 3px;\nheight: 3px;\nborder-radius: 50%;\nbackground: currentColor;\nopacity: 0.3;\n}\n}\n& > [data-lg-thumb] {\nbackground: #fff;\nbox-shadow: 0 1px 10px rgb(0 0 0 / 0.14);\n&::after {\ncontent: \"\";\nposition: absolute;\ninset: -8px -6px;\npointer-events: auto;\ntouch-action: none;\n}\n}\n}\n:where([data-lg-segmented]) {\nposition: relative;\ndisplay: inline-grid;\ngrid-auto-flow: column;\ngrid-auto-columns: 1fr;\nheight: var(--lg-segmented-height, 32px);\nborder-radius: 999px;\nbackground: light-dark(rgb(118 118 128 / 0.12), rgb(118 118 128 / 0.24));\nfont-size: 13px;\ntouch-action: pan-y;\n& > [data-lg-pill] {\nbackground: light-dark(#fff, rgb(235 235 245 / 0.3));\n}\n&[data-lg-segmented=\"glass\"] {\n--height: var(--lg-segmented-height, 48px);\nheight: var(--height);\nbackground: none;\nfont-size: clamp(13px, var(--height) * 0.3125, 15px);\n& > [data-lg-pill] {\nbackground: none;\n}\n& > [data-lg-segment] {\nfont-weight: 400;\n}\n}\n}\n:where([data-lg-segment]) {\nposition: relative;\ndisplay: flex;\nalign-items: center;\njustify-content: center;\ngap: 6px;\nmin-width: 32px;\npadding: 0 9px;\nborder-radius: 999px;\nwhite-space: nowrap;\ntransition: opacity 0.2s ease;\n&[data-selected] {\nfont-weight: 500;\n}\n&[data-pressed] {\nopacity: 0.3;\n}\n}\n:where([data-lg-segmented=\"glass\"], [data-lg-tabbar]) > [data-lg-pill] {\nbackdrop-filter: blur(2px) saturate(1.062) brightness(0.807) contrast(1.4);\n}\n:where([data-lg-segmented=\"glass\"], [data-lg-tabbar]):is(\n[data-lg-tone=\"dark\"],\n[data-lg-tone=\"dark\"] *\n)\n> [data-lg-pill] {\nbackdrop-filter: blur(2px) saturate(1.379) brightness(0.763) contrast(1.14);\n}\n:where([data-lg-tabbar]) {\n--tint: var(--lg-tab-tint, light-dark(#0088ff, #0091ff));\n--height: var(--lg-tab-bar-height);\n--icon: var(--lg-tab-icon-size, calc(var(--height) * 28 / 62));\nposition: relative;\nwidth: max-content;\nmax-width: 100%;\nheight: var(--height);\nborder-radius: 999px;\nfont-size: 10px;\nfont-weight: 500;\nline-height: 12px;\ntouch-action: none;\n& > [data-lg-tabs] {\nposition: relative;\ndisplay: flex;\nheight: 100%;\npadding: 0 8px;\nbox-sizing: border-box;\n}\n& > [data-lg-tabs=\"tinted\"] {\nposition: absolute;\ninset: 0;\ncolor: var(--tint);\nfont-weight: 600;\nopacity: 0;\npointer-events: none;\n}\n&:not([data-lg-lifted]) [data-lg-tab][data-selected] {\ncolor: var(--tint);\nfont-weight: 600;\n}\n}\n:where([data-lg-tab]) {\nposition: relative;\nflex: 1 1 auto;\nwidth: calc(var(--height) * 1.5 + 1px);\nmin-width: 0;\nheight: calc(100% - 8px);\nbox-sizing: border-box;\nmargin: 4px -4px;\npadding: calc((var(--height) - var(--icon) - 22px) / 2) 4px 0;\ndisplay: flex;\nflex-direction: column;\nalign-items: center;\ngap: 1px;\nborder-radius: 999px;\nfont: inherit;\n& > [data-lg-tab-icon] {\nflex: none;\ndisplay: grid;\nwidth: var(--icon);\nheight: var(--icon);\n& > * {\nwidth: 100%;\nheight: 100%;\n}\n}\n& > [data-lg-tab-label] {\nmax-width: 100%;\noverflow: hidden;\ntext-overflow: ellipsis;\nwhite-space: nowrap;\n}\n}\n:where([data-lg-toolbar]) {\ndisplay: inline-flex;\nalign-items: center;\ngap: var(--lg-toolbar-gap);\npadding: var(--lg-toolbar-padding);\nbox-sizing: border-box;\nborder-radius: 999px;\n}\n:where([data-lg-toolbar-button]) {\nposition: relative;\nflex: none;\ndisplay: inline-flex;\nalign-items: center;\njustify-content: center;\ngap: 6px;\nmin-width: var(--lg-toolbar-item-size);\nheight: var(--lg-toolbar-item-size);\npadding: 0 var(--lg-toolbar-item-padding);\nborder-radius: 999px;\nwhite-space: nowrap;\n&[aria-pressed=\"true\"] {\nbackground: var(--lg-highlight, light-dark(rgb(0 0 0 / 0.12), rgb(255 255 255 / 0.15)));\n}\n}\n:where([data-lg-toolbar-separator]) {\nflex: none;\nalign-self: center;\nwidth: 1px;\nheight: 50%;\nmargin: 0 4px;\nbackground: currentColor;\nopacity: 0.15;\n}\n:where([data-lg-spacer]) {\nflex: none;\nwidth: calc(var(--lg-toolbar-space) + 2 * var(--lg-toolbar-padding));\n}\n:where([data-lg-highlight]) {\nposition: absolute;\nleft: 0;\ntop: 0;\nborder-radius: var(--lg-menu-corner, var(--lg-row-radius, 22px));\nbackground: var(--lg-highlight, light-dark(rgb(0 0 0 / 0.12), rgb(255 255 255 / 0.15)));\nopacity: 0;\npointer-events: none;\ntransition:\ntransform 0.16s cubic-bezier(0.2, 0.8, 0.3, 1),\nopacity 0.3s cubic-bezier(0.2, 0.8, 0.3, 1);\n}\n:where([data-lg-menu-layer]) {\nposition: fixed;\ninset: 0;\nwidth: auto;\nheight: auto;\nmargin: 0;\npadding: 0;\nborder: 0;\noverflow: visible;\nbackground: none;\n&[data-lg-closing] {\npointer-events: none;\n}\n}\n:where([data-lg-menu-popup]) {\nposition: absolute;\ndisplay: flex;\n--row: var(--lg-menu-row);\n--around: var(--lg-menu-padding);\n--lg-menu-corner: min(var(--lg-row-radius, 999px), var(--row) * 0.524);\nborder-radius: calc(var(--lg-menu-corner) + var(--around));\nwidth: var(--lg-menu-width);\nmax-width: calc(100vw - 16px);\nmax-height: min(30.6em, 100dvh - 16px);\nbox-sizing: border-box;\noutline: none;\ncolor: light-dark(rgb(0 0 0 / 0.96), rgb(255 255 255 / 0.96));\nfont-size: var(--lg-menu-font);\nline-height: 1.1765;\n&[data-lg-closing] {\npointer-events: none;\n}\n}\n:where([data-lg-menu-list]) {\n--lead: 1.059em;\n--indent: 0em;\nposition: relative;\nflex: 1;\nmin-width: 0;\npadding: var(--around);\noverflow: hidden auto;\noverscroll-behavior: contain;\nscrollbar-width: none;\ntouch-action: pan-y;\n}\n:where([data-lg-row]) {\nposition: relative;\ndisplay: flex;\nalign-items: center;\nmin-height: var(--row);\npadding-block: 0.45em;\npadding-inline: var(--lead) 1.059em;\nbox-sizing: border-box;\nborder-radius: var(--lg-menu-corner);\noutline: none;\ncolor: inherit;\ntext-decoration: none;\ncursor: default;\n&[data-current] {\nbackground: var(--lg-highlight, light-dark(rgb(0 0 0 / 0.12), rgb(255 255 255 / 0.15)));\n}\n&[data-destructive] {\ncolor: light-dark(#ff383c, #ff4245);\n}\n&[aria-disabled=\"true\"] {\nopacity: 0.3;\n}\n&[data-lg-title] {\nfont-weight: calc(400 + 200 * var(--lg-unfolded, 1));\n}\n&[data-lg-open] {\nopacity: 0;\n}\n}\n:where([data-lg-title] ~ *) {\nopacity: var(--lg-unfolded, 1);\n}\n:where([data-lg-menu-list]:has([data-lg-row]:not([data-lg-title]) > [data-lg-check])) {\n--lead: 1.941em;\n}\n:where([data-lg-check]) {\nposition: absolute;\ninset-inline-start: 0.647em;\nwidth: 0.765em;\nfill: none;\nstroke: currentColor;\nstroke-width: 2;\nstroke-linecap: round;\nstroke-linejoin: round;\n}\n:where([data-lg-row-icon]) {\nflex: none;\ndisplay: grid;\nplace-items: center;\nwidth: 1.412em;\nheight: 1.412em;\nmargin-block: -0.2em;\nmargin-inline-end: 0.706em;\n& > :is(svg, img) {\nwidth: 1.176em;\nheight: 1.176em;\n}\n}\n:where([data-lg-menu-list]:has([data-lg-row]:not([data-lg-title]) > [data-lg-row-icon])) {\n--indent: 2.118em;\n}\n:where([data-lg-row]:not(:has(> [data-lg-row-icon])) > [data-lg-row-text]) {\npadding-inline-start: var(--indent);\n}\n:where([data-lg-row-text]) {\nflex: 1;\nmin-width: 0;\noverflow-wrap: break-word;\n}\n:where([data-lg-row-detail]) {\ndisplay: block;\nmargin-top: 0.077em;\nfont-size: 0.765em;\nline-height: 1.385;\nopacity: 0.6;\n}\n:where([data-lg-chevron]) {\nflex: none;\nwidth: 0.529em;\nmargin-inline: 0.235em -0.05em;\nfill: none;\nstroke: currentColor;\nstroke-width: 2.2;\nstroke-linecap: round;\nstroke-linejoin: round;\n&:dir(rtl) {\n--down: -90deg;\nscale: -1 1;\n}\n[data-lg-title] > & {\nrotate: calc(var(--down, 90deg) * var(--lg-unfolded, 1));\n}\n}\n:where([data-lg-menu-heading]) {\npadding-block: 0.92em 0.46em;\npadding-inline: 1.385em 2.153em;\nfont-size: 0.765em;\nfont-weight: 500;\nline-height: 1.385;\nopacity: 0.6;\n}\n:where([data-lg-menu-separator]) {\nheight: 1px;\nmargin: var(--around) 0.824em;\nbackground: light-dark(rgb(0 0 0 / 0.08), rgb(255 255 255 / 0.08));\n}\n}\n";
// src/scene/styles.ts
function rh() {
	let e = new CSSStyleSheet();
	e.replaceSync(nh), document.adoptedStyleSheets = [e, ...document.adoptedStyleSheets];
}
// src/scene/surface.ts
function ih(e) {
	let { x: t, y: n, width: r, height: i } = e.getBoundingClientRect();
	return {
		x: t,
		y: n,
		width: r,
		height: i
	};
}
function ah(e) {
	let { x: t, y: n, width: r, height: i } = e.getBoundingClientRect(), a = (e, t) => t > 0 && Math.abs(e - t) > .5 ? e / t : 1, o = a(r, e.offsetWidth), s = a(i, e.offsetHeight);
	return {
		x: t,
		y: n,
		width: r / o,
		height: i / s,
		scaleX: o,
		scaleY: s
	};
}
function oh(e, t) {
	let n = {
		x: 0,
		y: 0
	}, r = (e) => Number.isInteger(eg(e * devicePixelRatio));
	if (r(t.x) && r(t.y)) return n;
	for (let t = e; t; t = t.parentElement) {
		let { transform: e, translate: r } = getComputedStyle(t);
		if (e !== "none") {
			let { e: t, f: r } = new DOMMatrixReadOnly(e);
			n.x += t, n.y += r;
		}
		if (r !== "none") {
			let [e = "0px", i = "0px"] = r.split(" "), { offsetWidth: a = 0, offsetHeight: o = 0 } = t;
			n.x += R(e, a), n.y += R(i, o);
		}
	}
	return n;
}
function sh(e, t = getComputedStyle(e)) {
	let [n, r, i, a] = [
		t.borderTopLeftRadius,
		t.borderTopRightRadius,
		t.borderBottomRightRadius,
		t.borderBottomLeftRadius
	].map((t) => {
		let n = Number.parseFloat(t);
		return t.endsWith("%") ? n / 100 * Math.min(e.offsetWidth, e.offsetHeight) : n;
	});
	return [
		n,
		r,
		i,
		a
	];
}
function ch(e, t) {
	let { x: n, y: r, width: i, height: a } = e, o = Math.min(i, a) / 2, s = typeof t == "object" ? t : [
		0,
		0,
		0,
		0
	].map(() => t === "capsule" ? o : t);
	return [
		n + i / 2,
		r + a / 2,
		i / 2,
		a / 2,
		...s.map((e) => Math.min(e, o))
	];
}
var lh = 0, uh = class {
	id = ++lh;
	host;
	canvas = document.createElement("canvas");
	#e = document.createElement("span");
	options;
	look;
	glow;
	away = /* @__PURE__ */ new Set();
	darkness = 0;
	luma;
	covered;
	place = {
		x: 0,
		y: 0,
		width: 0,
		height: 0,
		scaleX: 1,
		scaleY: 1
	};
	pace = {
		x: 0,
		y: 0
	};
	#t;
	#n = "light";
	#r = "light";
	#i = /* @__PURE__ */ new Set();
	#a = 0;
	#o = {
		x: 0,
		y: 0
	};
	#s;
	#c;
	#l = "";
	#u;
	#d = !1;
	constructor(e, t, n = !1) {
		this.host = e, this.options = t, this.#u = n, this.#e.setAttribute("aria-hidden", "true"), this.#e.setAttribute("data-lg-layer", n ? "above" : "");
		for (let e of [this.#e, this.canvas]) e.setAttribute("data-lg-ignore", "");
		this.#e.append(this.canvas), e.setAttribute("data-lg-surface", ""), this.attach();
	}
	attach() {
		this.host.prepend(this.#e);
	}
	get tone() {
		return this.#t ?? "light";
	}
	onTone(e) {
		return this.#i.add(e), () => void this.#i.delete(e);
	}
	locate() {
		let { x: e, y: t, width: n } = this.place;
		this.place = ah(this.host);
		let r = n > 0;
		this.pace = {
			x: r ? Math.abs(this.place.x - e) : 0,
			y: r ? Math.abs(this.place.y - t) : 0
		};
	}
	restyle() {
		let e = getComputedStyle(this.host);
		e.overflow !== "visible" && !this.#d && (this.#d = !0, console.warn("[liquid-glass] `overflow` on glass cuts off its shadow and rim. Put it on a child:", this.host));
		let { radius: t, tint: n, appearance: r = "auto" } = this.options;
		this.#a = t ?? sh(this.host, e), this.#o = oh(this.host, this.place), this.canvas.style.color = n ?? "", this.#s = n ? ti(getComputedStyle(this.canvas).color) : void 0;
		let i = getComputedStyle(this.host.parentElement ?? this.host), a = i.colorScheme;
		this.#n = /^(only )?dark$/.test(a) ? "dark" : /^(only )?light$/.test(a) ? "light" : a === "normal" ? dh(ti(i.color)) > .5 ? "dark" : "light" : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light", this.#r = r === "auto" ? this.#n : r;
	}
	get adapts() {
		let { appearance: e = "auto", tint: t } = this.options;
		return e === "auto" && !t && !this.#u && Math.min(this.place.width, this.place.height) <= 88;
	}
	settle(e) {
		let t = this.#r;
		if (this.adapts && this.luma !== void 0) {
			let e = this.#t ?? t, [n, r] = this.#r === "light" ? [.1, .3] : [.7, .9];
			t = this.luma < n ? "dark" : this.luma > r ? "light" : e;
		}
		let n = +(t === "dark");
		if (t !== this.#t) {
			this.#t === void 0 && (this.darkness = n), this.#t = t, this.host.setAttribute("data-lg-tone", t), this.host.toggleAttribute("data-lg-flipped", t !== this.#n);
			for (let e of this.#i) e();
		}
		let r = e / .3;
		return this.darkness += Math.max(-r, Math.min(r, n - this.darkness)), this.darkness === n;
	}
	recipe(e, t, n = this.options.material ?? "regular") {
		let r = (r) => dl(n, {
			side: e,
			dark: r,
			pixelRatio: t
		}), i = nl(r(!1), r(!0), this.darkness).slice();
		if (this.#s) {
			let [e, t, n, r] = this.#s;
			i.set([
				e,
				t,
				n,
				r
			], G.tintRed);
		}
		if (this.glow) {
			let { amount: e, fill: t, x: n, y: r, radius: a } = this.glow;
			i.set([
				e,
				t,
				n,
				r,
				a
			], G.glow);
		}
		return i;
	}
	looks(e) {
		let { place: t } = this;
		if (this.look) return this.look(t, this);
		if (this.away.has(this.host)) return null;
		let { width: n, height: r } = t;
		if (n < 1 || r < 1) return null;
		let i = this.recipe(Math.min(n, r), e), a = ru(i);
		return {
			recipe: i,
			box: {
				x: -a,
				y: -a,
				width: n + 2 * a,
				height: r + 2 * a
			},
			shapes: Float32Array.from(ch({
				x: 0,
				y: 0,
				width: n,
				height: r
			}, this.#a))
		};
	}
	position(e, t) {
		if (this.#c = void 0, !e || e.shapes.length === 0) return;
		let { box: n } = e, { place: r, host: i } = this, a = (e) => Math.round(e * t) / t, o = r.scaleX === 1 && r.scaleY === 1, s = o ? a(r.x + n.x) - r.x : n.x, c = o ? a(r.y + n.y) - r.y : n.y, l = Math.ceil(n.width * t) / t, u = Math.ceil(n.height * t) / t, d = {
			x: r.x - this.#o.x,
			y: r.y - this.#o.y
		}, f = a(d.x + n.x) - d.x, p = a(d.y + n.y) - d.y;
		return this.#c = {
			x: s,
			y: c,
			width: l,
			height: u,
			pixelRatio: t,
			left: f - i.clientLeft,
			top: p - i.clientTop,
			shiftX: s - f,
			shiftY: c - p
		}, {
			x: s,
			y: c,
			width: l,
			height: u
		};
	}
	put() {
		let e = this.#c, t = e && Object.values(e).map(eg).join();
		t !== this.#l && (this.#l = t, this.canvas.hidden = !e, e && Object.assign(this.canvas.style, {
			left: `${eg(e.left)}px`,
			top: `${eg(e.top)}px`,
			translate: `${eg(e.shiftX)}px ${eg(e.shiftY)}px`,
			width: `${Math.round(e.width * e.pixelRatio)}px`,
			height: `${Math.round(e.height * e.pixelRatio)}px`,
			scale: String(1 / e.pixelRatio)
		}));
	}
	detach() {
		this.#e.remove();
		for (let e of [
			"data-lg-surface",
			"data-lg-tone",
			"data-lg-flipped"
		]) this.host.removeAttribute(e);
	}
}, dh = ([e = 0, t = 0, n = 0]) => .2126 * e + .7152 * t + .0722 * n, eg = (e) => Math.round(e * 1e3) / 1e3, tg = 250, ng = 96, rg = 16, $ = 128, ig = /* @__PURE__ */ new Set([
	"transform",
	"translate",
	"top",
	"left",
	"right",
	"bottom",
	"height",
	"width"
]), ag = /* @__PURE__ */ new Set(["transform", "translate"]), og = /* @__PURE__ */ new Set([
	"HTML",
	"BODY",
	"HEAD",
	"STYLE",
	"LINK"
]), sg = class {
	#e = new of(() => {
		this.#r.reset(), this.#n.reset(), this.invalidate();
	}, () => this.invalidate());
	#t = document.createElement("style");
	#n = new le(this.#e, () => this.wake());
	#r = new es(this.#e, this.#n);
	#i = /* @__PURE__ */ new Map();
	#a = /* @__PURE__ */ new Set();
	roles = /* @__PURE__ */ new Map();
	#o = new er();
	#s = /* @__PURE__ */ new Map();
	#c = new rm(this.#o, () => this.#E());
	#l = /* @__PURE__ */ new Map();
	#u = /* @__PURE__ */ new Set();
	#d = /* @__PURE__ */ new Set();
	#f = /* @__PURE__ */ new WeakSet();
	#p = [];
	#m = -1e400;
	#h = !0;
	#g = !0;
	#_ = !0;
	#v = [];
	#y = [];
	#b = "";
	#x = 0;
	#S;
	#C = [];
	#w = new ResizeObserver(() => this.invalidate());
	#T = new lp((e, t) => {
		for (let n of this.#a) n(t, e) || this.#a.delete(n);
	}, (e, t) => this.#z(e, t));
	constructor() {
		rh(), this.#t.setAttribute("data-lg-ignore", ""), document.head.append(this.#t), this.backdrop = "Canvas", lt(() => this.invalidate()), this.#D();
	}
	set backdrop(e) {
		this.#t.style.color = e, this.invalidate();
	}
	add(e, t = {}, n = !1) {
		let r = new uh(e, t, n);
		return this.#i.set(e, r), this.#w.observe(e), this.#e.addSurface(r.id, r.canvas), this.invalidate(), r;
	}
	remove(e) {
		this.#i.delete(e.host), this.#w.unobserve(e.host), this.#e.removeSurface(e.id), e.detach(), this.#i.size === 0 && (this.#n.reset(), this.#p = [], this.#m = -1e400), this.invalidate();
	}
	surfaceOf(e) {
		return this.#i.get(e);
	}
	animate(e) {
		this.#a.add(e), this.wake();
	}
	drive(e) {
		let t = this.#s.get(e) ?? 0;
		return this.#s.set(e, t + 1), this.#o.moving.add(e), t === 0 && this.invalidate(), () => {
			let t = this.#s.get(e) - 1;
			this.#s.set(e, t), t > 0 || (this.#s.delete(e), this.#o.moving.delete(e), this.#o.forget(e), this.invalidate());
		};
	}
	drawn() {
		return this.invalidate(), new Promise((e) => this.#C.push(e));
	}
	invalidate() {
		this.#h = !0, this.#E();
	}
	wake() {
		this.#i.size > 0 && document.visibilityState === "visible" && this.#T.wake();
	}
	canvasDrawn(e) {
		this.#n.drawn(e) && document.visibilityState === "visible" && this.#T.once();
	}
	hicResized(e) {
		this.#i.size !== 0 && (this.#p.length === 0 || this.#M(e)) && this.invalidate();
	}
	#E() {
		this.#_ = this.#g = !0, this.wake();
	}
	#D() {
		let e = () => this.invalidate(), t = {
			capture: !0,
			passive: !0
		};
		addEventListener("scroll", (e) => {
			e.target instanceof Node && this.#k(e.target) || this.wake();
		}, t);
		let n = () => {
			this.#o.forgetAll(), this.invalidate();
		};
		addEventListener("resize", n);
		let r = () => {
			matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener("change", () => (r(), n()), { once: !0 });
		};
		r(), document.addEventListener("pointerover", (t) => {
			if (t.buttons !== 0 || this.#i.size === 0) return;
			let n = t.target instanceof Element ? t.target : null, r = t.relatedTarget instanceof Element ? t.relatedTarget : null;
			(n && this.#M(n) || r && this.#M(r)) && e();
		}, t), document.addEventListener("pointerout", (t) => {
			if (t.relatedTarget || this.#i.size === 0) return;
			let n = t.target instanceof Element ? t.target : null;
			(!n || this.#M(n)) && e();
		}, t);
		for (let n of [
			"pointerdown",
			"pointerup",
			"focusin",
			"focusout",
			"input",
			"change",
			"toggle"
		]) addEventListener(n, (t) => {
			t.target instanceof Node && this.#k(t.target) || e();
		}, t);
		for (let e of [
			"transitionrun",
			"animationstart",
			"transitionend",
			"transitioncancel",
			"animationend",
			"animationcancel"
		]) addEventListener(e, (e) => {
			e.target instanceof Node && this.#k(e.target) || this.#E();
		}, t);
		for (let n of [
			"load",
			"loadeddata",
			"emptied"
		]) document.addEventListener(n, e, t);
		document.addEventListener("visibilitychange", e), document.fonts.addEventListener("loadingdone", () => {
			la(), this.#o.forgetAll(), this.invalidate();
		}), matchMedia("(prefers-color-scheme: dark)").addEventListener("change", e), new MutationObserver((e) => this.#O(e)).observe(document, {
			subtree: !0,
			childList: !0,
			attributes: !0,
			attributeOldValue: !0,
			characterData: !0
		});
	}
	#O(e) {
		let t = !1;
		for (let { target: n, type: r, attributeName: i, oldValue: a, addedNodes: o, removedNodes: s } of e) if ((n instanceof Element ? n : n.parentElement)?.closest("[data-lg-ignore]") === null) {
			if (r === "attributes") {
				let e = n;
				if (i?.startsWith("data-lg-") || i?.startsWith("data-scroll-") || i === "style" && this.#s.has(e)) continue;
			} else if (r === "childList") {
				let e = this.#i.get(n);
				e && !e.canvas.isConnected && e.attach();
				let t = (e) => e instanceof Element && e.hasAttribute("data-lg-ignore");
				if ([...o, ...s].every(t)) continue;
			}
			this.#k(n) || this.#N(n, r, i, a, o) || (this.#o.forget(n), sn(n), t = !0);
		}
		t && this.invalidate();
	}
	#k(e) {
		let t = e instanceof Element ? e : e.parentElement, n = t?.closest("[data-lg-hic-canvas]");
		return !(!n || n === t || this.#A(n));
	}
	#A(e) {
		for (let t of this.#i.keys()) if (e.contains(t)) return !0;
		return !1;
	}
	#j(e, t = $) {
		if (this.#p.length === 0) return !1;
		let n = {
			x: e.x - t,
			y: e.y - t,
			width: e.width + 2 * t,
			height: e.height + 2 * t
		};
		return this.#p.some((e) => P(e, n));
	}
	#M(e, t = $) {
		return this.#i.size === 0 || this.#k(e) ? !1 : this.#f.has(e) || this.#A(e) ? !0 : this.#j(e.getBoundingClientRect(), t);
	}
	#N(e, t, n, r, i) {
		if (this.#i.size === 0) return !0;
		if (this.#p.length === 0) return !1;
		let a = e instanceof Element ? e : e.parentElement;
		if (!a || og.has(a.tagName) || this.#f.has(a) || this.#A(a)) return !1;
		if (t === "childList") {
			for (let e of i) if (e instanceof Element && (this.#A(e) || this.#j(e.getBoundingClientRect(), $))) return !1;
		}
		let o = a.getBoundingClientRect();
		if (this.#j(o, $)) return !1;
		if (t === "attributes" && n === "style") {
			let e = lg(r, a.getAttribute("style"));
			if (e === "transform" || e === "geometry" && (o.y > this.#m + $ || getComputedStyle(a).position === "absolute" || this.#P(a, o))) return !0;
		}
		return this.#P(a, o);
	}
	#P(e, t) {
		for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) {
			if (this.#A(n)) return !1;
			let r = getComputedStyle(n);
			if (r.overflowX !== "visible" && r.overflowY !== "visible") return !this.#j(n.getBoundingClientRect(), $) || t.y > this.#m + $ || getComputedStyle(e).position === "absolute";
		}
		return !1;
	}
	#F(e) {
		this.#_ && this.#c.scan([...this.#i.keys()]), this.#_ = !1;
		let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Set();
		for (let r of this.#c.near(e)) {
			let { animation: e, element: i, followed: a } = r;
			if (n.add(i), a) {
				t.set(e, {
					played: r,
					look: ""
				});
				continue;
			}
			let o = eh(r);
			t.set(e, {
				played: r,
				look: o
			}), this.#l.get(e)?.look !== o && this.#I(r) && (this.#h = !0);
		}
		(t.size !== this.#l.size || [...t.keys()].some((e) => !this.#l.has(e))) && (this.#h = !0), this.#l = t;
		for (let e of this.#u) n.has(e) || (this.#u.delete(e), this.#s.has(e) || this.#o.moving.delete(e), this.#o.forget(e), this.#h = !0);
		for (let e of n) this.#u.has(e) || (this.#u.add(e), this.#o.moving.add(e), this.#o.forget(e), this.#h = !0);
	}
	#I({ element: e, holds: t }) {
		let n = this.#o.spaceOf(e);
		return t || n !== void 0 && this.#d.has(n);
	}
	#L() {
		let e = 1e400;
		for (let [t, { played: n }] of this.#l) t.timeline instanceof DocumentTimeline && t.playState === "running" && (n.loose || this.#I(n)) && (e = Math.min(e, 1e3 * th(n)));
		return e;
	}
	#R(e, t) {
		let n = (n, r) => t.x >= n && t.y >= r && t.x + t.width <= n + e.width && t.y + t.height <= r + e.height;
		return n(e.x, e.y) || n(e.x + e.scrollX - scrollX, e.y + e.scrollY - scrollY);
	}
	#z(e, t) {
		if (this.#i.size === 0 || document.visibilityState !== "visible") return !1;
		if (!this.#e.ready) return this.#a.size > 0 || !this.#e.lost;
		let n = devicePixelRatio, r = e - this.#x >= tg;
		r && (this.#x = e);
		let i = !0, a = [], o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = {
			x: -64,
			y: -64,
			width: innerWidth + 128,
			height: innerHeight + 128
		}, l = [...this.#i.values()];
		for (let [e, t] of this.#e.measured()) for (let n of l) n.id === e && (n.luma = t);
		for (let e of l) e.locate(), this.#g && e.restyle();
		this.#g = !1;
		for (let e of this.#o.used) e.measure();
		for (let e of l) {
			e.settle(t) || (i = !1);
			let r = e.looks(n), l = e.position(r, n);
			if (!r || !l) continue;
			let { place: u } = e, d = {
				id: e.id,
				x: u.x + l.x * u.scaleX,
				y: u.y + l.y * u.scaleY,
				scaleX: u.scaleX,
				scaleY: u.scaleY,
				width: l.width,
				height: l.height,
				originX: -l.x,
				originY: -l.y,
				recipe: r.recipe,
				dark: e.darkness > .5,
				shapes: r.shapes,
				melt: r.melt ?? 0,
				soft: r.soft ?? 0,
				adapts: e.adapts
			}, f = cu(d, n);
			if (!P(f, c)) continue;
			a.push(d);
			let p = e.covered !== void 0 && !this.#R(e.covered, f);
			p && (this.#h = !0);
			let { x: m, y: h } = e.pace, g = (e, t) => e === 0 && !p ? 0 : Math.min(t, Math.max(ng, rg * e)), _ = g(m, innerWidth), v = g(h, innerHeight), y = {
				id: e.id,
				region: {
					x: f.x - _,
					y: f.y - v,
					width: f.width + 2 * _,
					height: f.height + 2 * v
				},
				density: su(r.recipe, n)
			};
			o.set(e.host, y), s.set(e.id, y);
		}
		let u = [...o.values()].map(({ region: e }) => e);
		this.#p = u, this.#m = u.length > 0 ? Math.max(...u.map((e) => e.y + e.height)) : -1e400, this.#F(u);
		let d = a.map((e) => e.id).join(), f = [...this.#o.used].some((e) => e.strayed);
		if (this.#h || f || d !== this.#b) {
			this.#h = !1, this.#b = d;
			for (let e of l) {
				let t = s.get(e.id)?.region;
				e.covered = t && {
					...t,
					scrollX,
					scrollY
				};
			}
			this.#B(o, s, n);
		}
		let p = new Float32Array(this.#y.length * 5);
		for (let [e, { x: t, y: n, scaleX: r, scaleY: i, opacity: a }] of this.#y.entries()) p.set([
			t,
			n,
			r,
			i,
			a
		], e * 5);
		for (let e of l) e.put();
		this.#n.send(), this.#e.draw(n, p, this.#v, a, r);
		for (let e of this.#C.splice(0)) e();
		if (this.#a.size > 0 || this.#n.restless || this.#e.measuring || this.#_ || !i) return !0;
		let m = Math.min(this.#L(), this.#e.unmeasured ? this.#x + tg - e : 1e400);
		return m < 12 || (clearTimeout(this.#S), m < 1e400 && (this.#S = setTimeout(() => this.wake(), m - 4)), !1);
	}
	#B(e, t, n) {
		this.#o.begin();
		let r = new ec({
			root: document.documentElement,
			spaces: this.#o,
			glass: e,
			roles: this.roles,
			backdrop: getComputedStyle(this.#t).color
		}), i = r.run();
		this.#f = r.seen, this.#n.watch(r.live), this.#y = [];
		let a = /* @__PURE__ */ new Map();
		this.#v = this.#r.layers(i, t, (e) => {
			let t = a.get(e);
			return t === void 0 && (t = this.#y.push(e) - 1, a.set(e, t)), t;
		}, n), this.#d = /* @__PURE__ */ new Set();
		for (let e of this.#y) for (; e && !this.#d.has(e); e = e.outer) this.#d.add(e);
	}
};
function cg(e) {
	let t = /* @__PURE__ */ new Map();
	if (!e) return t;
	for (let n of e.split(";")) {
		let e = n.indexOf(":");
		if (e <= 0) continue;
		let r = n.slice(0, e).trim().toLowerCase(), i = n.slice(e + 1).trim();
		r && t.set(r, i);
	}
	return t;
}
function lg(e, t) {
	let n = cg(e), r = cg(t), i = "transform";
	for (let e of /* @__PURE__ */ new Set([...n.keys(), ...r.keys()])) if (n.get(e) !== r.get(e) && !ag.has(e)) {
		if (ig.has(e)) i = "geometry";
		else return !1;
	}
	return i;
}
var ug;
function dg() {
	return ug ??= new sg();
}
function e_(e) {
	ug?.canvasDrawn(e);
}
function t_(e) {
	ug?.hicResized(e);
}
export { f as A, k as C, u as D, w as E, p as O, O as S, T, dl as _, sh as a, D as b, cd as c, ad as d, td as f, ru as g, nl as h, ih as i, h as j, d as k, rd as l, nu as m, t_ as n, ch as o, G as p, dg as r, ld as s, e_ as t, id as u, M as v, E as w, te as x, ne as y };
