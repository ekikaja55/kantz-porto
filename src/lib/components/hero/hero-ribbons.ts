import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Vector3 } from 'three';
import { evaluateRibbonWidth, type RibbonSpec } from './hero-ribbons-data';

/**
 * Generates a tapered calligraphic ribbon BufferGeometry with custom vertex attributes
 * (`aProgress`, `aSide`) so wave undulation and ink-draw reveal run on the GPU.
 */
export function createTaperedRibbonGeometry(spec: RibbonSpec, segments = 128): BufferGeometry {
	const curve = new CatmullRomCurve3(
		spec.points.map(([x, y]) => new Vector3(x, y, spec.z)),
		false,
		'centripetal',
		0.5
	);

	const vertexCount = (segments + 1) * 2;
	const positions = new Float32Array(vertexCount * 3);
	const progress = new Float32Array(vertexCount);
	const side = new Float32Array(vertexCount);
	const indices: number[] = [];

	const pt = new Vector3();
	const tan = new Vector3();

	for (let i = 0; i <= segments; i++) {
		const t = i / segments;
		curve.getPoint(t, pt);
		curve.getTangent(t, tan);

		const nx = -tan.y;
		const ny = tan.x;
		const len = Math.hypot(nx, ny) || 1;
		const halfW = evaluateRibbonWidth(spec, t) * 0.5;
		const ox = (nx / len) * halfW;
		const oy = (ny / len) * halfW;

		const leftIdx = i * 2;
		const rightIdx = leftIdx + 1;

		positions[leftIdx * 3] = pt.x + ox;
		positions[leftIdx * 3 + 1] = pt.y + oy;
		positions[leftIdx * 3 + 2] = pt.z;
		progress[leftIdx] = t;
		side[leftIdx] = -1;

		positions[rightIdx * 3] = pt.x - ox;
		positions[rightIdx * 3 + 1] = pt.y - oy;
		positions[rightIdx * 3 + 2] = pt.z;
		progress[rightIdx] = t;
		side[rightIdx] = 1;

		if (i < segments) {
			const a = leftIdx;
			const b = rightIdx;
			const c = leftIdx + 2;
			const d = rightIdx + 2;
			indices.push(a, b, c, b, d, c);
		}
	}

	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new BufferAttribute(positions, 3));
	geometry.setAttribute('aProgress', new BufferAttribute(progress, 1));
	geometry.setAttribute('aSide', new BufferAttribute(side, 1));
	geometry.setIndex(indices);
	return geometry;
}
