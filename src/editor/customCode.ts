export function customCodeDocument(props: any): string {
  const css = String(props.css || '').replace(/<\/style/gi, '<\\/style');
  const js = String(props.js || '').replace(/<\/script/gi, '<\\/script');
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: https:; font-src data: https:; connect-src 'none'; form-action 'none'; base-uri 'none'"><style>body{margin:0}${css}</style></head><body>${String(props.html || '')}<script>${js}</script></body></html>`;
}
