/** Accept legacy single-page and v2 projects; reject malformed documents before
 * copying assets or changing the open editor. Unknown optional fields survive. */
export function validateProject(project: any): any {
  const object = (value: any) => value && typeof value === 'object' && !Array.isArray(value);
  if (!object(project)) throw new Error('Invalid project: expected a JSON object.');
  if (project.version !== undefined && ![1, 2].includes(project.version)) throw new Error('Unsupported project version.');
  const pages = Array.isArray(project.pages) ? project.pages : Array.isArray(project.blocks) ? [project] : null;
  if (project.meta !== undefined) {
    if (!object(project.meta)) throw new Error('Invalid project metadata.');
    if (project.meta.components !== undefined) {
      if (!Array.isArray(project.meta.components) || project.meta.components.length > 500) throw new Error('Invalid component library.');
      const ids = new Set<string>();
      for (const component of project.meta.components) {
        if (!object(component) || typeof component.id !== 'string' || ids.has(component.id) || typeof component.name !== 'string' || !component.name.trim() || !Array.isArray(component.blocks) || !component.blocks.length) throw new Error('Invalid component master.');
        ids.add(component.id);
        validateProject({ blocks: component.blocks });
      }
    }
  }
  if (!pages || !pages.length || pages.length > 200) throw new Error('Invalid project: expected 1–200 pages or a legacy blocks array.');
  const pageIds = new Set<string>(), blockIds = new Set<string>();
  for (const [index, page] of pages.entries()) {
    if (!object(page) || !Array.isArray(page.blocks)) throw new Error(`Invalid page ${index + 1}: missing blocks array.`);
    if (page.page !== undefined && !object(page.page)) throw new Error(`Invalid settings on page ${index + 1}.`);
    if (page.id !== undefined) {
      if (typeof page.id !== 'string' || !page.id || pageIds.has(page.id)) throw new Error('Invalid project: duplicate or invalid page ID.');
      pageIds.add(page.id);
    }
    if (page.blocks.length > 5000) throw new Error('Invalid project: too many widgets.');
    for (const block of page.blocks) {
      if (!object(block) || typeof block.type !== 'string' || !block.type || !object(block.props)) throw new Error(`Invalid widget on page ${index + 1}: type and props are required.`);
      if (block.id !== undefined) {
        if (typeof block.id !== 'string' || !block.id || blockIds.has(block.id)) throw new Error('Invalid project: duplicate or invalid widget ID.');
        blockIds.add(block.id);
      }
      for (const field of ['x', 'y', 'width']) {
        if (block[field] !== undefined && (typeof block[field] !== 'number' || !Number.isFinite(block[field]) || block[field] < 0)) throw new Error(`Invalid widget ${field}.`);
      }
    }
  }
  return project;
}

export function remapAsset(project: any, before: string, after: string): any {
  if (typeof project === 'string') {
    if (project === before) return after;
    if (project === `asset://${before}` || project === `assets/${before}` || project === `assets/${encodeURIComponent(before)}`) return `asset://${after}`;
    return project;
  }
  if (Array.isArray(project)) return project.map(item => remapAsset(item, before, after));
  if (project && typeof project === 'object') return Object.fromEntries(Object.entries(project).map(([key, value]) => [key, remapAsset(value, before, after)]));
  return project;
}
