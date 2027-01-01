import { r as e, y as t } from "./engine-n4Fs7_aB.js";
// src/index.ts
function n(n, { interactive: r, ...i } = {}) {
	let a = e(), o = a.add(n, i), s = r ? t(a, n, (e) => {
		o.glow = e;
	}) : void 0;
	return {
		get tone() {
			return o.tone;
		},
		onTone: (e) => o.onTone(e),
		update(e) {
			o.options = e, a.invalidate();
		},
		remove() {
			s?.(), a.remove(o);
		}
	};
}
var r = () => e().drawn(), i = () => e().invalidate(), a = (t) => e().canvasDrawn(t), o = (t) => e().animate(t), s = (t) => e().drive(t), c = (t) => {
	e().backdrop = t;
};
export { o as animateGlass, a as canvasDrawn, s as followGlass, n as glass, r as glassDrawn, i as refreshGlass, c as setGlassBackdrop };
