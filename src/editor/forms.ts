export type FormField = { id: string; label: string; type: 'text' | 'email' | 'textarea' | 'select' | 'checkbox' | 'radio' | 'date'; required?: boolean; options?: string[]; message?: string };
const escape = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export function renderBuiltForm(props: any, id: string) {
  const fields: FormField[] = Array.isArray(props.fields) ? props.fields : [];
  return `<section class="sc-widget sw-form"><div class="sw-heading"><h3>${escape(props.title || 'Contact us')}</h3></div><form class="sw-form" data-sc-form data-endpoint="${escape(props.endpoint || '')}" data-email="${escape(props.email || '')}" data-success="${escape(props.successMessage || 'Thank you. Your message was sent.')}" data-error="${escape(props.errorMessage || 'Could not send. Please try again or contact us directly.')}">
    ${fields.map((field, index) => {
      const name = field.id.replace(/[^a-zA-Z0-9_-]/g, '') || `field-${index}`;
      const fid = `form-${id}-${name}`, required = field.required ? ' required' : '';
      const common = `id="${escape(fid)}" name="${escape(name)}"${field.type==='checkbox'?'':' class="sb-input"'}${required} data-validation-message="${escape(field.message || '')}"`;
      let input = field.type === 'textarea' ? `<textarea ${common}></textarea>` :
        field.type === 'select' ? `<select ${common}><option value="">Choose…</option>${(field.options || []).map(option => `<option>${escape(option)}</option>`).join('')}</select>` :
        field.type === 'radio' ? `<fieldset><legend>${escape(field.label)}${field.required ? ' *' : ''}</legend>${(field.options || []).map((option, i) => `<label><input id="${escape(fid)}-${i}" name="${name}" type="radio" value="${escape(option)}"${required} data-validation-message="${escape(field.message || '')}">${escape(option)}</label>`).join('')}</fieldset>` :
        `<input ${common} type="${['text','email','checkbox','date'].includes(field.type) ? field.type : 'text'}"${field.type === 'checkbox' ? ' value="yes"' : ''}>`;
      return field.type === 'radio' ? input : `<label class="sw-field" for="${escape(fid)}">${escape(field.label)}${field.required ? ' *' : ''}${input}</label>`;
    }).join('')}
    <button class="sw-button" type="submit">${escape(props.buttonLabel || 'Send message')}</button><p class="sw-status" role="status" aria-live="polite" data-form-status></p>
    ${!props.endpoint && !props.email ? '<p>Configure a form endpoint or email address in SiteCraft before publishing.</p>' : ''}
  </form></section>`;
}

/** Self-contained for dependency-free exported pages. */
export function initBuiltForms(root: ParentNode, editing = false) {
  const cleanups: (() => void)[] = [];
  root.querySelectorAll<HTMLFormElement>('[data-sc-form]').forEach(form => {
    let active = true;
    const status = (text: string) => { const el = form.querySelector('[data-form-status]'); if (el) el.textContent = text; };
    const input = (event: Event) => { if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement) event.target.setCustomValidity(''); };
    const invalid = (event: Event) => {
      const field = event.target as HTMLInputElement;
      if (field.dataset.validationMessage) field.setCustomValidity(field.dataset.validationMessage);
      if (form.querySelector('input:invalid,textarea:invalid,select:invalid') === field) status(field.validationMessage || 'Please check the required fields.');
    };
    let pending: AbortController | undefined;
    const submit = async (event: Event) => {
      event.preventDefault();
      if (pending) return;
      if (!form.reportValidity()) return;
      if (editing || document.documentElement.hasAttribute('data-live-preview')) { status('Preview only — no information has been sent.'); return; }
      const endpoint = form.dataset.endpoint || '', email = form.dataset.email || '';
      if (!endpoint && !email) { status('No destination configured. No information has been sent.'); return; }
      if (!endpoint) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { status('The configured email address is invalid.'); return; }
        const body = Array.from(new FormData(form).entries()).map(([key, value]) => `${key}: ${value}`).join('\n');
        location.href = `mailto:${encodeURIComponent(email)}?subject=Website%20message&body=${encodeURIComponent(body)}`;
        status('An email draft was requested. You still need to send it in your email app.');
        return;
      }
      if (!/^https:\/\//i.test(endpoint)) { status('Use an HTTPS form endpoint.'); return; }
      const button = form.querySelector<HTMLButtonElement>('[type="submit"]');
      if (button) button.disabled = true;
      status('Sending…');
      const abort = new AbortController();
      pending = abort;
      const timeout = setTimeout(()=>abort.abort(),20000);
      try {
        const response = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, credentials: 'omit', signal: abort.signal });
        if (!response.ok) throw new Error('Submission failed');
        if (active) { status(form.dataset.success || 'Sent.'); form.reset(); }
      } catch {
        if (active) status(form.dataset.error || 'Could not send. Please try again.');
      } finally { clearTimeout(timeout); pending = undefined; if (active && button) button.disabled = false; }
    };
    form.addEventListener('input', input); form.addEventListener('invalid', invalid, true); form.addEventListener('submit', submit);
    cleanups.push(() => { active = false; pending?.abort(); form.removeEventListener('input', input); form.removeEventListener('invalid', invalid, true); form.removeEventListener('submit', submit); });
  });
  return () => cleanups.forEach(cleanup => cleanup());
}
