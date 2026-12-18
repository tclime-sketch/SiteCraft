import { useState } from 'react';
import { useEditorStore } from '../../store/editorStore';

type Provider = 'openrouter' | 'groq' | 'gemini' | 'opencode';

function extractJson(text: string): any {
  let t = (text || '').trim();
  // strip code fences
  t = t.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  const tryParse = (s: string) => {
    try { return JSON.parse(s); } catch {}
    // remove JS comments (/* */ and //) that models sometimes add
    const noComments = s
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|[^:\"]|^)\/\/.*$/gm, '$1');
    try { return JSON.parse(noComments); } catch {}
    // remove trailing commas
    const noTrailing = noComments.replace(/,\s*([}\]])/g, '$1');
    return JSON.parse(noTrailing);
  };

  const extractBalancedObject = (s: string): string | null => {
    const start = s.indexOf('{');
    if (start < 0) return null;
    let depth = 0;
    let inStr = false;
    let esc = false;
    for (let i = start; i < s.length; i++) {
      const ch = s[i];
      if (inStr) {
        if (esc) { esc = false; continue; }
        if (ch === '\\') { esc = true; continue; }
        if (ch === '"') inStr = false;
        continue;
      }
      if (ch === '"') { inStr = true; continue; }
      if (ch === '{') depth++;
      if (ch === '}') {
        depth--;
        if (depth === 0) return s.slice(start, i + 1);
      }
    }
    return s.slice(start); // fallback
  };

  try { return tryParse(t); } catch {}
  const balanced = extractBalancedObject(t);
  if (balanced) {
    try { return tryParse(balanced); } catch {}
  }
  // fallback to first/last brace
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start >= 0 && end > start) {
    return tryParse(t.slice(start, end + 1));
  }
  throw new Error('The model did not return valid JSON.');
}

export default function AIBuilderModal({ onClose }: { onClose: () => void }) {
  const loadProject = useEditorStore((s) => s.loadProject);
  const [provider, setProvider] = useState<Provider>(() => (localStorage.getItem('sitecraft-ai-provider') as Provider) || 'openrouter');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('sitecraft-ai-key') || '');
  const [model, setModel] = useState(() => localStorage.getItem('sitecraft-ai-model') || 'google/gemma-3-4b-it');
  const [serverUrl, setServerUrl] = useState(() => localStorage.getItem('sitecraft-ai-server-url') || 'http://localhost:4096');
  const [prompt, setPrompt] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [rawResponse, setRawResponse] = useState<string>('');

  const isOpenCode = provider === 'opencode';

  const onGenerate = async () => {
    if (!window.api?.generateAiSite) {
      setStatus('AI generation is available in the desktop app.');
      return;
    }
    if (!isOpenCode && !apiKey.trim()) { setStatus('Please enter your API key.'); return; }
    if (!prompt.trim()) { setStatus('Please describe the site you want.'); return; }

    localStorage.setItem('sitecraft-ai-provider', provider);
    localStorage.setItem('sitecraft-ai-key', apiKey);
    localStorage.setItem('sitecraft-ai-model', model);
    localStorage.setItem('sitecraft-ai-server-url', serverUrl);

    const ok = window.confirm('Generate a new site with AI and replace the current project?');
    if (!ok) return;

    setLoading(true);
    setStatus(isOpenCode ? 'Generating site with OpenCode... this can take a moment.' : 'Generating site with AI... this can take a moment.');
    try {
      const result = await window.api.generateAiSite({
        provider,
        apiKey: apiKey.trim(),
        model: model.trim() || 'google/gemma-3-4b-it',
        prompt: prompt.trim(),
        serverUrl: serverUrl.trim(),
      });
      if (!result.ok || !result.text) {
        setStatus(`Error: ${result.error || 'Unknown error'}`);
        return;
      }
      setRawResponse(result.text);
      const project = extractJson(result.text);
      if (!project || ( !Array.isArray(project.pages) && !Array.isArray(project.blocks) )) {
        throw new Error('JSON is not a valid SiteCraft project.');
      }
      const pages = Array.isArray(project.pages) ? project.pages : [{ blocks: project.blocks || [] }];
      const blockCount = pages.reduce((n: number, p: any) => n + (Array.isArray(p?.blocks) ? p.blocks.length : 0), 0);
      loadProject(project);
      if (blockCount === 0) {
        setStatus('AI returned a project, but it has no blocks. Try a more detailed prompt or another model. (See AI response below.)');
        return;
      }
      setStatus(`Site generated (${pages.length} page(s), ${blockCount} block(s)). You can now edit it.`);
      setTimeout(() => onClose(), 900);
    } catch (err) {
      setStatus(`Error: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="preview-overlay" onMouseDown={onClose}>
      <div className="preview-shell ai-modal-shell" onMouseDown={(e) => e.stopPropagation()}>
        <div className="preview-topbar">
          <div>
            <span className="preview-title">AI Site Builder</span>
            <span className="preview-subtitle">Describe your site and let AI create a first version.</span>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>

        <div className="ai-modal-body">
          <div className="ai-modal-grid">
            <label className="prop-field">
              <span className="prop-label">Provider</span>
              <select className="prop-input" value={provider} onChange={(e) => setProvider(e.target.value as Provider)}>
                <option value="openrouter">OpenRouter</option>
                <option value="groq">Groq</option>
                <option value="gemini">Gemini</option>
                <option value="opencode">OpenCode (local server)</option>
              </select>
            </label>

            <label className="prop-field">
              <span className="prop-label">Model (default: google/gemma-3-4b-it)</span>
              <input className="prop-input" value={model} onChange={(e) => setModel(e.target.value)} placeholder={isOpenCode ? 'opencode/iceman-free or provider/model' : 'google/gemma-3-4b-it'} />
            </label>
          </div>

          {isOpenCode ? (
            <div className="ai-modal-grid">
              <label className="prop-field">
                <span className="prop-label">OpenCode server URL</span>
                <input className="prop-input" value={serverUrl} onChange={(e) => setServerUrl(e.target.value)} placeholder="http://localhost:4096" />
              </label>
              <label className="prop-field">
                <span className="prop-label">Server password (optional)</span>
                <input className="prop-input" type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Only if your OpenCode server uses a password" />
              </label>
            </div>
          ) : (
            <label className="prop-field">
              <span className="prop-label">API key (stored locally on your computer)</span>
              <input className="prop-input" type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Paste your API key..." />
            </label>
          )}

          <label className="prop-field">
            <span className="prop-label">What site do you want?</span>
            <textarea
              className="prop-input prop-textarea"
              rows={8}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Example: A modern landing page for a coffee shop called Luna Coffee, with hero, menu, about section, testimonials, contact details and a footer. Use warm colors."
            />
          </label>

          <div className="ai-modal-actions">
            <button type="button" className="btn btn-primary" onClick={onGenerate} disabled={loading}>
              {loading ? 'Generating...' : 'Generate site'}
            </button>
            <span className="prop-help">Tip: if you leave model empty, it uses <code>google/gemma-3-4b-it</code>.</span>
          </div>

          {status && <div className="ai-modal-status">{status}</div>}

          {rawResponse && (
            <details className="ai-raw-details">
              <summary>Show AI response (debug)</summary>
              <pre className="ai-raw-pre">{rawResponse}</pre>
            </details>
          )}

          <div className="ai-modal-note">
            <strong>Notes:</strong> The AI already receives SiteCraft context (how the app/pages/blocks work), so you can just describe the site you want. It creates a starting draft you can edit after.
            {isOpenCode ? (
              <> For OpenCode, start the local server first (e.g. <code>opencode serve</code>) and use a model available in OpenCode (example: <code>opencode/iceman-free</code>).</>
            ) : (
              <> For Gemini, use a Gemini model name (e.g. <code>gemini-2.0-flash</code>) if the default doesn’t work.</>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
