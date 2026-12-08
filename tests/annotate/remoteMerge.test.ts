// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import type { StrokeAnnotation } from '../../src/annotate/types';
import { mountTestSurface } from '../harness/surface';

// Another device's save, merged into a page while the pen is on it.

const line = (id: string, y: number): StrokeAnnotation => ({ id, kind: 'stroke', tool: 'pen', color: '#1e1e1e', width: 3, points: [{ x: 100, y }, { x: 300, y }] });

describe('a page replaced by a merge while it is being drawn on', () => {
	beforeEach(() => {
		document.body.innerHTML = '';
	});

	it('keeps the stroke being written, and lands it on the merged page', () => {
		const surface = mountTestSurface(800, 450);
		surface.controller.seedPage(1, [line('ours', 100)]);
		surface.controller.setTool('pen');
		surface.pointer('pointerdown', 100, 200, { pointerType: 'pen' });
		surface.pointer('pointermove', 200, 205, { pointerType: 'pen' });

		surface.controller.replacePage(1, [line('ours', 100), line('theirs', 150)]);

		surface.pointer('pointermove', 300, 210, { pointerType: 'pen' });
		surface.pointer('pointerup', 300, 210, { pointerType: 'pen', buttons: 0 });
		const ids = surface.annotations().map((a) => a.id);
		expect(ids.slice(0, 2)).toEqual(['ours', 'theirs']);
		expect(ids).toHaveLength(3);
	});

	it('ends an erase, which would put the page back as it was before the merge', () => {
		const surface = mountTestSurface(800, 450);
		surface.controller.seedPage(1, [line('ours', 100)]);
		surface.controller.setTool('eraser');
		surface.pointer('pointerdown', 50, 300, { pointerType: 'pen' });

		surface.controller.replacePage(1, [line('ours', 100), line('theirs', 150)]);

		surface.pointer('pointerup', 50, 300, { pointerType: 'pen', buttons: 0 });
		expect(surface.annotations().map((a) => a.id)).toEqual(['ours', 'theirs']);
	});
});
