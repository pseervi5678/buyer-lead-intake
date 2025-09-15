export type ParsedCSV = { headers: string[]; rows: string[][] };

// Minimal RFC4180-ish CSV parser supporting commas, quotes, double-quote escaping
export function parseCsv(input: string): ParsedCSV {
	const rows: string[][] = [];
	let row: string[] = [];
	let field = "";
	let i = 0;
	let inQuotes = false;
	while (i < input.length) {
		const ch = input[i];
		if (inQuotes) {
			if (ch === '"') {
				if (input[i + 1] === '"') {
					field += '"';
					i += 2;
					continue;
				} else {
					inQuotes = false;
					i++;
					continue;
				}
			} else {
				field += ch;
				i++;
			}
			continue;
		}

		if (ch === '"') {
			inQuotes = true;
			i++;
			continue;
		}
		if (ch === ',') {
			row.push(field);
			field = "";
			i++;
			continue;
		}
		if (ch === '\n') {
			row.push(field);
			rows.push(row);
			row = [];
			field = "";
			i++;
			continue;
		}
		if (ch === '\r') {
			// skip CR; handle CRLF
			i++;
			continue;
		}
		field += ch;
		i++;
	}
	// flush last field/row
	row.push(field);
	if (row.length > 1 || row[0] !== "") rows.push(row);

	if (rows.length === 0) return { headers: [], rows: [] };
	const headers = rows.shift() as string[];
	return { headers, rows };
}

export function toCsv(headers: string[], rows: Array<Record<string, any>>): string {
	const esc = (v: any) => {
		if (v === null || v === undefined) return "";
		const s = String(v);
		if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
		return s;
	};
	const out: string[] = [];
	out.push(headers.join(','));
	for (const r of rows) {
		out.push(headers.map((h) => esc(r[h])).join(','));
	}
	return out.join('\n');
}


