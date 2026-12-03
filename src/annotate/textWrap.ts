// Typed text broken into lines that fit a width, as a word processor would:
// at the last space that fits, or inside a word too long for a line of its
// own. The line breaks the writer typed are kept.
//
// The breaks are written into the text itself rather than worked out when it
// is drawn. A PDF's other readers draw the appearance this plugin writes,
// line by line, and only a text that already says where its lines end comes
// out the same there as here.

export function wrapText(text: string, maxWidth: number, measure: (line: string) => number): string {
	if (!(maxWidth > 0)) return text;
	return text
		.split('\n')
		.map((paragraph) => wrapParagraph(paragraph, maxWidth, measure).join('\n'))
		.join('\n');
}

function wrapParagraph(paragraph: string, maxWidth: number, measure: (line: string) => number): string[] {
	if (measure(paragraph) <= maxWidth) return [paragraph];
	const lines: string[] = [];
	let line = '';
	// Words with the spaces before them, so spacing the writer chose survives.
	for (const word of paragraph.match(/\s*\S+/g) ?? []) {
		const candidate = line + word;
		if (line === '' || measure(candidate) <= maxWidth) {
			line = candidate;
		} else {
			lines.push(line);
			line = word.trimStart();
		}
		// A word wider than a whole line goes on in pieces.
		while (measure(line) > maxWidth && line.length > 1) {
			let cut = line.length - 1;
			while (cut > 1 && measure(line.slice(0, cut)) > maxWidth) cut--;
			lines.push(line.slice(0, cut));
			line = line.slice(cut);
		}
	}
	lines.push(line);
	return lines;
}
