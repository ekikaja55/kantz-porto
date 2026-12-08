export const STAGE_COLORS = {
	canvas: '#0c0a09',
	plum: '#4b262f',
	fg: '#eed3ba',
	accent: '#d63a2f',
	teal: '#2a8577'
} as const;

export interface RibbonSpec {
	readonly id: string;
	readonly points: readonly (readonly [number, number])[];
	readonly width: number;
	readonly color: string;
	readonly opacity: number;
	readonly z: number;
	readonly depth: number;
	readonly waveAmp: number;
	readonly waveFreq: number;
	readonly phase: number;
	readonly delay: number;
	readonly taperPower: number;
}

// Expressive asymmetrical calligraphic ribbons sweeping across the right stage and upper crown,
// leaving the bottom-left hero copy zone calm and high-contrast.
export const RIBBONS: readonly RibbonSpec[] = [
	{
		id: 'plum-veil',
		points: [
			[-3.4, 4.7],
			[-0.6, 2.2],
			[2.2, 0.2],
			[1.1, -2.5],
			[4.4, -4.8]
		],
		width: 1.65,
		color: STAGE_COLORS.plum,
		opacity: 0.72,
		z: -0.5,
		depth: 0.22,
		waveAmp: 0.16,
		waveFreq: 0.55,
		phase: 0.2,
		delay: 0.0,
		taperPower: 0.7
	},
	{
		id: 'almond-sweep',
		points: [
			[-5.1, 3.6],
			[-1.8, 3.9],
			[1.5, 1.5],
			[4.2, -0.7],
			[2.5, -3.7],
			[-0.9, -4.2]
		],
		width: 0.34,
		color: STAGE_COLORS.fg,
		opacity: 0.86,
		z: 0.1,
		depth: 0.48,
		waveAmp: 0.18,
		waveFreq: 0.72,
		phase: 1.4,
		delay: 0.12,
		taperPower: 0.8
	},
	{
		id: 'crimson-arc',
		points: [
			[-2.9, 4.4],
			[0.7, 2.8],
			[3.7, 0.8],
			[4.9, -1.9],
			[1.7, -4.5]
		],
		width: 0.46,
		color: STAGE_COLORS.accent,
		opacity: 0.92,
		z: 0.25,
		depth: 0.82,
		waveAmp: 0.22,
		waveFreq: 0.85,
		phase: 2.5,
		delay: 0.24,
		taperPower: 0.75
	},
	{
		id: 'teal-contour',
		points: [
			[-5.6, 1.9],
			[-2.4, 3.1],
			[1.6, 3.7],
			[5.4, 2.2],
			[4.6, -1.2]
		],
		width: 0.16,
		color: STAGE_COLORS.teal,
		opacity: 0.82,
		z: 0.35,
		depth: 0.64,
		waveAmp: 0.2,
		waveFreq: 0.64,
		phase: 3.7,
		delay: 0.34,
		taperPower: 0.85
	},
	{
		id: 'almond-filament',
		points: [
			[-0.8, 4.6],
			[2.8, 3.4],
			[5.5, 0.5],
			[3.2, -2.6],
			[-1.9, -3.4]
		],
		width: 0.06,
		color: STAGE_COLORS.fg,
		opacity: 0.7,
		z: 0.5,
		depth: 1.08,
		waveAmp: 0.24,
		waveFreq: 0.95,
		phase: 4.8,
		delay: 0.44,
		taperPower: 0.65
	}
];

export function evaluateRibbonWidth(spec: RibbonSpec, t: number): number {
	const envelope = Math.pow(Math.max(0, Math.sin(t * Math.PI)), spec.taperPower);
	const flourish = 0.72 + 0.28 * Math.sin(t * Math.PI * 2.5 + spec.phase);
	return spec.width * envelope * flourish;
}

function sampleCatmullRom2D(
	points: readonly (readonly [number, number])[],
	t: number
): [number, number] {
	const n = points.length;
	const scaled = t * (n - 1);
	const seg = Math.min(n - 2, Math.max(0, Math.floor(scaled)));
	const u = scaled - seg;
	const u2 = u * u;
	const u3 = u2 * u;

	const p0 = points[Math.max(0, seg - 1)];
	const p1 = points[seg];
	const p2 = points[seg + 1];
	const p3 = points[Math.min(n - 1, seg + 2)];

	const x =
		0.5 *
		(2 * p1[0] +
			(-p0[0] + p2[0]) * u +
			(2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 +
			(-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3);
	const y =
		0.5 *
		(2 * p1[1] +
			(-p0[1] + p2[1]) * u +
			(2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 +
			(-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3);

	return [x, y];
}

export function buildTaperedRibbonSvgPath(
	spec: RibbonSpec,
	cx0: number,
	cy0: number,
	scale: number,
	samples = 48
): string {
	const leftPts: string[] = [];
	const rightPts: string[] = [];

	for (let i = 0; i <= samples; i++) {
		const t = i / samples;
		const [x, y] = sampleCatmullRom2D(spec.points, t);
		const eps = 0.004;
		const [xPrev, yPrev] = sampleCatmullRom2D(spec.points, Math.max(0, t - eps));
		const [xNext, yNext] = sampleCatmullRom2D(spec.points, Math.min(1, t + eps));

		const tx = xNext - xPrev;
		const ty = yNext - yPrev;
		const len = Math.hypot(tx, ty) || 1;
		const nx = -ty / len;
		const ny = tx / len;
		const halfW = evaluateRibbonWidth(spec, t) * 0.5;

		const lx = cx0 + (x + nx * halfW) * scale;
		const ly = cy0 - (y + ny * halfW) * scale;
		const rx = cx0 + (x - nx * halfW) * scale;
		const ry = cy0 - (y - ny * halfW) * scale;

		leftPts.push(`${lx.toFixed(1)} ${ly.toFixed(1)}`);
		rightPts.push(`${rx.toFixed(1)} ${ry.toFixed(1)}`);
	}

	rightPts.reverse();
	return `M${leftPts[0]} L${leftPts.slice(1).join(' L')} L${rightPts.join(' L')} Z`;
}
