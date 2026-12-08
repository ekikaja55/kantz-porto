export type RevealVariant = 'up' | 'mask' | 'line';

export interface RevealOptions {
	delay?: number;
	variant?: RevealVariant;
}

let sharedObserver: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver | null {
	if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
		return null;
	}
	if (!sharedObserver) {
		sharedObserver = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						entry.target.classList.add('is-visible');
						sharedObserver?.unobserve(entry.target);
					}
				}
			},
			{ rootMargin: '0px 0px -4% 0px', threshold: 0.05 }
		);
	}
	return sharedObserver;
}

export function reveal(node: HTMLElement, opts: RevealOptions = {}) {
	if (opts.delay) {
		node.style.setProperty('--reveal-delay', `${opts.delay}ms`);
	}
	if (opts.variant === 'mask') {
		node.classList.add('reveal-mask');
	} else if (opts.variant === 'line') {
		node.classList.add('reveal-line');
	}

	const observer = getObserver();
	const reduced =
		typeof window !== 'undefined' &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	if (!observer || reduced) {
		node.classList.add('is-visible');
		return {};
	}

	observer.observe(node);

	return {
		destroy() {
			observer.unobserve(node);
		}
	};
}
