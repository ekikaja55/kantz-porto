<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { onDestroy, onMount } from 'svelte';
	import { Color, ShaderMaterial, Vector2, type OrthographicCamera } from 'three';
	import { createTaperedRibbonGeometry } from './hero-ribbons';
	import { RIBBONS, STAGE_COLORS } from './hero-ribbons-data';

	let { running, onready }: { running: boolean; onready?: () => void } = $props();

	const { size, invalidate } = useThrelte();
	const VIEW_H = 10;
	const ART_SPAN = 11.8;

	let width = $derived($size.width);
	let height = $derived($size.height);
	let zoom = $derived(height > 0 ? height / VIEW_H : 1);
	let aspect = $derived(height > 0 ? width / height : 1);
	let viewW = $derived(aspect * VIEW_H);
	let isDesktop = $derived(width >= 768);

	let ox = $derived(isDesktop ? viewW * 0.14 : 0);
	let oy = $derived(isDesktop ? 0.15 : 2.15);
	let sc = $derived(
		isDesktop
			? Math.min(0.98, (viewW * 0.78) / ART_SPAN)
			: Math.min(0.78, (viewW * 1.18) / 10.6)
	);

	let cam = $state<OrthographicCamera | undefined>(undefined);

	// 1. Background Velvet Curtain GLSL Shader (1 full-viewport draw call)
	const curtainVertexShader = /* glsl */ `
		varying vec2 vUv;
		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
		}
	`;

	const curtainFragmentShader = /* glsl */ `
		precision mediump float;

		uniform float uTime;
		uniform vec2 uPointer;
		uniform vec2 uStageCenter;
		uniform vec3 uCanvas;
		uniform vec3 uPlum;
		uniform vec3 uAccent;
		uniform vec3 uTeal;

		varying vec2 vUv;

		void main() {
			vec2 uv = vUv;
			vec2 ptr = uPointer * 0.08;

			// Layered velvet curtain drapery folds flowing softly across the dark stage
			float t = uTime * 0.24;
			float warp = sin(uv.y * 3.4 - t * 1.1 + uv.x * 1.8) * 0.35
			           + cos(uv.y * 6.2 + t * 0.7 - uv.x * 2.4) * 0.16;

			float foldA = sin((uv.x + ptr.x * 0.6) * 11.5 + warp * 2.2 + t);
			float foldB = cos((uv.x - ptr.x * 0.4) * 18.0 - warp * 1.6 - t * 0.75);
			float fold = smoothstep(-0.85, 0.95, foldA * 0.65 + foldB * 0.35);

			// Asymmetric theatrical stage spotlight
			vec2 lightPos = uStageCenter + vec2(ptr.x, ptr.y * 0.7);
			vec2 d = (uv - lightPos) * vec2(1.15, 0.92);
			float spot = exp(-dot(d, d) * 3.2);

			// Secondary subtle teal bounce on opposite upper fold
			vec2 tealPos = vec2(uStageCenter.x - 0.34, min(0.92, uStageCenter.y + 0.26));
			vec2 dt = (uv - tealPos) * vec2(1.3, 1.2);
			float tealGlow = exp(-dot(dt, dt) * 6.2);

			// Warm crimson core inside the spotlight ridge
			float core = exp(-dot(d, d) * 8.5) * (0.45 + 0.55 * fold);

			// Keep bottom-left typography safe zone calm and dark
			float copySafe = smoothstep(0.08, 0.58, length(uv - vec2(0.14, 0.18)));

			vec3 col = uCanvas;
			col = mix(col, uPlum, spot * (0.28 + 0.46 * fold) * (0.55 + 0.45 * copySafe));
			col += uAccent * core * 0.28 * (0.45 + 0.55 * copySafe);
			col += uTeal * tealGlow * (0.08 + 0.11 * fold);

			gl_FragColor = vec4(col, 1.0);
		}
	`;

	const curtainMaterial = new ShaderMaterial({
		vertexShader: curtainVertexShader,
		fragmentShader: curtainFragmentShader,
		uniforms: {
			uTime: { value: 0 },
			uPointer: { value: new Vector2(0, 0) },
			uStageCenter: { value: new Vector2(0.7, 0.52) },
			uCanvas: { value: new Color(STAGE_COLORS.canvas) },
			uPlum: { value: new Color(STAGE_COLORS.plum) },
			uAccent: { value: new Color(STAGE_COLORS.accent) },
			uTeal: { value: new Color(STAGE_COLORS.teal) }
		},
		depthWrite: false,
		toneMapped: false
	});

	// 2. Foreground Kinetic Calligraphic Ribbons (GPU wave + ink-draw reveal)
	const ribbonVertexShader = /* glsl */ `
		attribute float aProgress;
		attribute float aSide;

		uniform float uTime;
		uniform vec2 uPointer;
		uniform float uDepth;
		uniform float uWaveAmp;
		uniform float uWaveFreq;
		uniform float uPhase;

		varying float vProgress;
		varying float vSide;

		void main() {
			vProgress = aProgress;
			vSide = aSide;

			vec3 pos = position;

			// Organic breathing wave anchored softly at tapered tips
			float midMask = sin(aProgress * 3.14159265);
			float wave = sin(aProgress * 6.0 - uTime * uWaveFreq + uPhase) * uWaveAmp * midMask;
			float sway = cos(aProgress * 3.5 + uTime * uWaveFreq * 0.6 + uPhase) * uWaveAmp * 0.55 * midMask;

			pos.x += sway + uPointer.x * uDepth * 0.65;
			pos.y += wave + uPointer.y * uDepth * 0.45;

			gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
		}
	`;

	const ribbonFragmentShader = /* glsl */ `
		precision mediump float;

		uniform vec3 uColor;
		uniform float uOpacity;
		uniform float uReveal;

		varying float vProgress;
		varying float vSide;

		void main() {
			// Ink-draw entrance sweeping cleanly along the calligraphic stroke
			float head = 1.0 - smoothstep(uReveal - 0.08, uReveal, vProgress);
			if (head <= 0.001) discard;

			// Soft calligraphic edge anti-aliasing + subtle warm center sheen
			float edge = 1.0 - smoothstep(0.68, 1.0, abs(vSide));
			float sheen = (1.0 - abs(vSide)) * sin(vProgress * 3.14159265) * 0.18;
			vec3 col = mix(uColor, vec3(0.96, 0.87, 0.79), sheen);

			gl_FragColor = vec4(col, uOpacity * edge * head);
		}
	`;

	const ribbonMeshes = RIBBONS.map((spec) => {
		const geometry = createTaperedRibbonGeometry(spec, 136);
		const material = new ShaderMaterial({
			vertexShader: ribbonVertexShader,
			fragmentShader: ribbonFragmentShader,
			uniforms: {
				uTime: { value: 0 },
				uPointer: { value: new Vector2(0, 0) },
				uDepth: { value: spec.depth },
				uWaveAmp: { value: spec.waveAmp },
				uWaveFreq: { value: spec.waveFreq },
				uPhase: { value: spec.phase },
				uColor: { value: new Color(spec.color) },
				uOpacity: { value: spec.opacity },
				uReveal: { value: 0 }
			},
			transparent: true,
			depthWrite: false,
			toneMapped: false
		});
		return { spec, geometry, material };
	});

	let t = 0;
	let mx = 0;
	let my = 0;
	let tx = 0;
	let ty = 0;
	let coarse = false;

	const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

	$effect(() => {
		if (!cam || width <= 0 || height <= 0) return;
		cam.zoom = zoom;
		cam.updateProjectionMatrix();
		curtainMaterial.uniforms.uStageCenter.value.set(isDesktop ? 0.7 : 0.5, isDesktop ? 0.52 : 0.74);
		invalidate();
	});

	onMount(() => {
		coarse = window.matchMedia('(pointer: coarse)').matches;
		const onMove = (e: PointerEvent) => {
			tx = (e.clientX / window.innerWidth - 0.5) * 2;
			ty = -(e.clientY / window.innerHeight - 0.5) * 2;
		};
		window.addEventListener('pointermove', onMove, { passive: true });
		invalidate();
		onready?.();
		return () => window.removeEventListener('pointermove', onMove);
	});

	onDestroy(() => {
		curtainMaterial.dispose();
		for (const item of ribbonMeshes) {
			item.geometry.dispose();
			item.material.dispose();
		}
	});

	useTask(
		(delta) => {
			if (!running) return;
			const dt = Math.min(delta, 0.05);
			t += dt;

			if (coarse) {
				tx = Math.sin(t * 0.34);
				ty = Math.cos(t * 0.25) * 0.65;
			}

			const k = 1 - Math.exp(-dt * 3.6);
			mx += (tx - mx) * k;
			my += (ty - my) * k;

			curtainMaterial.uniforms.uTime.value = t;
			curtainMaterial.uniforms.uPointer.value.set(mx, my);

			for (const item of ribbonMeshes) {
				const p = clamp((t - 0.1 - item.spec.delay) / 1.35, 0, 1);
				const eased = p === 1 ? 1 : 1 - Math.pow(2, -9 * p);
				item.material.uniforms.uTime.value = t;
				item.material.uniforms.uPointer.value.set(mx, my);
				item.material.uniforms.uReveal.value = eased * 1.08;
			}

			invalidate();
		},
		{ autoInvalidate: false }
	);
</script>

<T.OrthographicCamera
	bind:ref={cam}
	makeDefault
	position={[0, 0, 10]}
	{zoom}
	near={0.1}
	far={50}
/>

<!-- Velvet Curtain GLSL Shader Stage Backdrop -->
<T.Mesh position={[0, 0, -2]} material={curtainMaterial}>
	<T.PlaneGeometry args={[Math.max(viewW + 1, 12), VIEW_H + 1]} />
</T.Mesh>

<!-- Kinetic Calligraphic Ribbons -->
<T.Group position={[ox, oy, 0]} scale={sc}>
	{#each ribbonMeshes as item (item.spec.id)}
		<T.Mesh geometry={item.geometry} material={item.material} />
	{/each}
</T.Group>
