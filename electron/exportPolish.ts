import { nativeImage } from 'electron';

/** Conservative whitespace minification: keep JavaScript newlines (ASI and
 * line comments) and preserve literal/template contents verbatim. */
export function compactSource(source: string, css = false): string {
  // Regex literals can contain quote tokens; template interpolation is a full
  // language of its own. Leave those scripts unchanged rather than risk data.
  if (!css && (source.includes('`') || /\/[^/\n]*['"]/.test(source))) return source;
  let output = '', quote = '', comment = '', escaped = false, lineStart = true;
  for (let i = 0; i < source.length; i++) {
    const c = source[i], next = source[i + 1];
    if (comment) {
      if (!css) output += c;
      if (comment === 'line' && c === '\n') { comment = ''; lineStart = true; }
      if (comment === 'block' && c === '*' && next === '/') { if (!css) output += '/'; i++; comment = ''; }
      continue;
    }
    if (quote) {
      output += c;
      if (escaped) escaped = false;
      else if (c === '\\') escaped = true;
      else if (c === quote) quote = '';
      continue;
    }
    if (c === '/' && next === '*') { comment = 'block'; if (css) output += ' '; else output += '/*'; i++; continue; }
    if (!css && c === '/' && next === '/') { comment = 'line'; output += '//'; i++; continue; }
    if (c === '"' || c === "'" || (!css && c === '`')) { quote = c; output += c; lineStart = false; continue; }
    if (css && /\s/.test(c)) {
      if (output && !/\s$/.test(output)) output += ' ';
    } else if (!css && lineStart && (c === ' ' || c === '\t')) {
      continue;
    } else {
      output += c;
      lineStart = c === '\n';
    }
  }
  return output.trim();
}

export function compactHtmlScripts(html: string): string {
  return html.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, (whole, open, body, close) =>
    /\b(?:type|src)\s*=/i.test(open) ? whole : open + compactSource(body) + close);
}

export function compressImage(data: Buffer, name: string): Buffer {
  if (!/\.(png|jpe?g)$/i.test(name)) return data;
  if (/\.png$/i.test(name) && data.includes(Buffer.from('acTL'))) return data; // Preserve animated PNGs.
  const image = nativeImage.createFromBuffer(data);
  if (image.isEmpty()) return data;
  const compressed = /\.png$/i.test(name) ? image.toPNG() : image.toJPEG(82);
  return compressed.length < data.length ? compressed : data;
}
