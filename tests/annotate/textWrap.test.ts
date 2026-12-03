import { describe, expect, it } from 'vitest';
import { wrapText } from '../../src/annotate/textWrap';

// Every character one unit wide.
const measure = (line: string) => line.length;

describe('typed text wrapped to the page', () => {
	it('leaves a line that fits alone', () => {
		expect(wrapText('kurz', 10, measure)).toBe('kurz');
	});

	it('breaks at the last space that fits, and keeps the writer\'s own breaks', () => {
		expect(wrapText('a quick brown fox, unquestionably fast\nand done', 20, measure)).toBe(
			'a quick brown fox,\nunquestionably fast\nand done',
		);
	});

	it('breaks a word longer than a line into pieces', () => {
		expect(wrapText('abcdefghij', 4, measure)).toBe('abcd\nefgh\nij');
	});

	it('never makes a line wider than the room', () => {
		const text = 'The quick brown fox jumps over the lazy dog, and then over an extraordinarily long fence.';
		for (const line of wrapText(text, 25, measure).split('\n')) expect(line.length).toBeLessThanOrEqual(25);
		expect(wrapText(text, 25, measure).replace(/\n/g, ' ').replace(/\s+/g, ' ')).toBe(text);
	});
});
