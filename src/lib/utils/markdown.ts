/**
 * Micro Markdown parser for Terminal UI.
 * Pure function renderMarkdown(raw: string): string.
 * Escapes unsafe HTML characters before parsing.
 * Outputs plain HTML tags with no classes or inline styles.
 */

function escapeHtml(str: string): string {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function isHorizontalRule(trimmed: string): boolean {
	return /^([-*_])(?:\s*\1){2,}$/.test(trimmed);
}

function isTableSeparator(trimmed: string): boolean {
	if (!trimmed.includes('-')) return false;
	if (!trimmed.includes('|')) {
		return /^:?-{3,}:?$/.test(trimmed);
	}
	const cells = splitTableRow(trimmed);
	return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function splitTableRow(trimmed: string): string[] {
	let line = trimmed;
	if (line.startsWith('|')) line = line.slice(1);
	if (line.endsWith('|') && !line.endsWith('\\|')) line = line.slice(0, -1);

	const cells: string[] = [];
	let current = '';
	for (let i = 0; i < line.length; i++) {
		if (line[i] === '\\' && line[i + 1] === '|') {
			current += '|';
			i++;
		} else if (line[i] === '|') {
			cells.push(current.trim());
			current = '';
		} else {
			current += line[i];
		}
	}
	cells.push(current.trim());
	return cells;
}

function getMinHeadingLevel(lines: string[]): number {
	let inFence = false;
	let minLevel = 6;
	for (const rawLine of lines) {
		const trimmed = rawLine.trim();
		if (trimmed.startsWith('```')) {
			inFence = !inFence;
			continue;
		}
		if (inFence) continue;
		const match = trimmed.match(/^(#{1,6})\s+/);
		if (match) {
			minLevel = Math.min(minLevel, match[1].length);
		}
	}
	return minLevel;
}

export function renderMarkdown(raw: string): string {
	if (!raw || !raw.trim()) return '';

	// 1. Escape HTML first
	const escaped = escapeHtml(raw);

	// 2. Line-by-line block parsing
	const lines = escaped.split(/\r?\n/);
	const minHeadingLevel = getMinHeadingLevel(lines);
	const headingShift = minHeadingLevel < 3 ? 3 - minHeadingLevel : 0;
	const output: string[] = [];

	let inFence = false;
	const fenceLines: string[] = [];

	let currentListType: 'ul' | 'ol' | null = null;
	let inBlockquote = false;
	const blockquoteLines: string[] = [];

	function closeList() {
		if (currentListType === 'ul') {
			output.push('</ul>');
			currentListType = null;
		} else if (currentListType === 'ol') {
			output.push('</ol>');
			currentListType = null;
		}
	}

	function closeBlockquote() {
		if (inBlockquote) {
			const bqContent = blockquoteLines
				.map((line) => parseInline(line))
				.join('<br>');
			output.push(`<blockquote><p>${bqContent}</p></blockquote>`);
			blockquoteLines.length = 0;
			inBlockquote = false;
		}
	}

	function flushFence() {
		while (fenceLines.length > 0 && fenceLines[fenceLines.length - 1].trim() === '') {
			fenceLines.pop();
		}
		const formattedLines = fenceLines.map((l) => `<span>${l}</span>`).join('\n');
		output.push(`<pre tabindex="0"><code>${formattedLines}</code></pre>`);
		fenceLines.length = 0;
	}

	for (let i = 0; i < lines.length; i++) {
		const rawLine = lines[i];
		const trimmed = rawLine.trim();

		// Fenced code start/end
		if (trimmed.startsWith('```')) {
			if (!inFence) {
				closeList();
				closeBlockquote();
				inFence = true;
				fenceLines.length = 0;
			} else {
				inFence = false;
				flushFence();
			}
			continue;
		}

		if (inFence) {
			fenceLines.push(rawLine);
			continue;
		}

		// Empty line
		if (!trimmed) {
			closeList();
			closeBlockquote();
			continue;
		}

		// Blockquote: starts with &gt; (since > was escaped)
		if (trimmed.startsWith('&gt; ') || trimmed === '&gt;') {
			closeList();
			inBlockquote = true;
			blockquoteLines.push(trimmed.startsWith('&gt; ') ? trimmed.slice(5) : '');
			continue;
		} else {
			closeBlockquote();
		}

		// GFM pipe table: header line + separator line
		if (
			trimmed.includes('|') &&
			i + 1 < lines.length &&
			isTableSeparator(lines[i + 1].trim())
		) {
			closeList();
			const headers = splitTableRow(trimmed);
			const colCount = headers.length;
			const theadCells = headers.map((cell) => `<th>${parseInline(cell)}</th>`).join('');
			const bodyRows: string[] = [];

			// Advance past separator line
			i += 2;
			while (i < lines.length) {
				const rowTrimmed = lines[i].trim();
				if (
					!rowTrimmed ||
					!rowTrimmed.includes('|') ||
					rowTrimmed.startsWith('```') ||
					rowTrimmed.startsWith('&gt;') ||
					/^#{1,6}\s+/.test(rowTrimmed) ||
					isHorizontalRule(rowTrimmed)
				) {
					i--;
					break;
				}
				const cells = splitTableRow(rowTrimmed);
				const normalized = Array.from({ length: colCount }, (_, idx) => cells[idx] ?? '');
				const rowHtml = normalized.map((cell) => `<td>${parseInline(cell)}</td>`).join('');
				bodyRows.push(`<tr>${rowHtml}</tr>`);
				i++;
			}

			const tbody = bodyRows.length > 0 ? `\n<tbody>\n${bodyRows.join('\n')}\n</tbody>` : '';
			output.push(`<div><table>\n<thead><tr>${theadCells}</tr></thead>${tbody}\n</table></div>`);
			continue;
		}

		// Horizontal rule: ---, ***, ___
		if (isHorizontalRule(trimmed)) {
			closeList();
			output.push('<hr>');
			continue;
		}

		// Headings: adaptively demoted below h2 ("Program Notes") while preserving hierarchy
		const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
		if (headingMatch) {
			closeList();
			const level = headingMatch[1].length;
			const targetLevel = Math.min(6, Math.max(3, level + headingShift));
			const content = parseInline(headingMatch[2]);
			output.push(`<h${targetLevel}>${content}</h${targetLevel}>`);
			continue;
		}

		// Unordered list: - or *
		const ulMatch = trimmed.match(/^[-*]\s+(.*)$/);
		if (ulMatch) {
			if (currentListType === 'ol') {
				closeList();
			}
			if (currentListType !== 'ul') {
				output.push('<ul>');
				currentListType = 'ul';
			}
			const content = parseInline(ulMatch[1]);
			output.push(`<li>${content}</li>`);
			continue;
		}

		// Ordered list: 1. or \d+.
		const olMatch = trimmed.match(/^\d+\.\s+(.*)$/);
		if (olMatch) {
			if (currentListType === 'ul') {
				closeList();
			}
			if (currentListType !== 'ol') {
				output.push('<ol>');
				currentListType = 'ol';
			}
			const content = parseInline(olMatch[1]);
			output.push(`<li>${content}</li>`);
			continue;
		}

		// Paragraph
		closeList();
		const pContent = parseInline(trimmed);
		output.push(`<p>${pContent}</p>`);
	}

	if (inFence) {
		flushFence();
	}

	closeList();
	closeBlockquote();

	return output.join('\n');
}

function isSafeEscapedUrl(url: string, protocol: 'http' | 'mailto'): boolean {
	if (/(&quot;|&#39;|&lt;|&gt;|[\s"'<>])/i.test(url)) {
		return false;
	}
	if (protocol === 'http') {
		return /^https?:\/\/[^\s"'<>]+$/i.test(url);
	}
	return /^mailto:[^\s"'<>]+$/i.test(url);
}

function formatTextStyles(text: string): string {
	// Bold: **text**
	let styled = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

	// Italic: *text* requiring non-space adjacent characters
	styled = styled.replace(/(?<!\*)\*(?!\s|\*)([^*\n]+?)(?<=\S)\*(?!\*)/g, '<em>$1</em>');

	return styled;
}

function parseInline(text: string): string {
	// 1. Extract inline code first so contents are never parsed as bold, italic, or links
	const tokens: string[] = [];
	const inlineCodeRegex = /`([^`\n]+)`/g;
	let parsed = text.replace(inlineCodeRegex, (_match, codeContent) => {
		const id = tokens.length;
		tokens.push(`<code>${codeContent}</code>`);
		return `<<MD_TOKEN_${id}>>`;
	});

	// 2. Extract safe links ([text](url)) before bold/italic so URLs are never altered
	parsed = parsed.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, linkText, linkUrl) => {
		const trimmedUrl = (linkUrl as string).trim();
		const styledText = formatTextStyles(linkText as string);

		if (isSafeEscapedUrl(trimmedUrl, 'http')) {
			const id = tokens.length;
			tokens.push(
				`<a href="${trimmedUrl}" rel="noopener noreferrer" target="_blank">${styledText}</a>`
			);
			return `<<MD_TOKEN_${id}>>`;
		}

		if (isSafeEscapedUrl(trimmedUrl, 'mailto')) {
			const id = tokens.length;
			tokens.push(`<a href="${trimmedUrl}" rel="noopener noreferrer">${styledText}</a>`);
			return `<<MD_TOKEN_${id}>>`;
		}

		return match;
	});

	// 3. Parse bold and italic on remaining prose
	parsed = formatTextStyles(parsed);

	// 4. Restore extracted tokens (links and inline code)
	parsed = parsed.replace(/<<MD_TOKEN_(\d+)>>/g, (_match, id) => {
		return tokens[Number.parseInt(id, 10)] ?? '';
	});

	return parsed;
}
