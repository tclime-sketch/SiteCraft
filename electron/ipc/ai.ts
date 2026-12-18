export type AiProvider = 'openrouter' | 'groq' | 'gemini' | 'opencode';

export type AiGeneratePayload = {
  provider: AiProvider;
  apiKey: string;
  model: string;
  prompt: string;
  serverUrl?: string;
};

export type AiGenerateResult = {
  ok: boolean;
  text?: string;
  error?: string;
};

function buildMessages(prompt: string) {
  const system = `You are the AI website generator inside SiteCraft.
SiteCraft is a drag-and-drop block website builder with free-form canvas (absolute x,y). Sites can have multiple pages (first page = Home/index.html). Internal links use "page:<pageId>".

Return ONLY valid JSON. No markdown. No comments. No explanation.

JSON shape:
{"version":2,"activePageId":"p_home","pages":[{"id":"p_home","name":"Home","page":{"backgroundColor":"#ffffff","backgroundImageSrc":"","backgroundImageFileName":"","backgroundSize":"cover","backgroundMusicSrc":"","backgroundMusicFileName":"","backgroundMusicAutoplay":false,"backgroundMusicLoop":true,"backgroundMusicVolume":50},"blocks":[{"id":"b1","type":"hero","x":40,"y":40,"width":900,"animation":"fade-in","props":{"title":"Business Name","subtitle":"Short tagline","buttonLabel":"Contact","buttonUrl":"page:p_contact","bgColor":"#1e40af","textColor":"#ffffff","align":"center"}},{"id":"b2","type":"text","x":40,"y":320,"width":700,"props":{"text":"Welcome text here.","align":"left","fontSize":18,"color":"#1f2937"}}]}]}

Rules:
- Every block needs: id,type,x,y,width,props. Optional animation: none/fade-in/slide-up/zoom-in.
- Use supported types only (many available). Common: heading,text,button,hero,banner,sectionTitle,textDivider,box,card,iconText,featureList,servicesList,pricing,stats,testimonial,faq,contactForm,contactDetails,newsletter,footer,navLinks,image,video,embed,map,callNowButton,whatsappButton,emailButton,directionsButton,shareButtons,priceMenu,infoList,announcementBar,ctaBanner,list,quote,spacer,divider,backToTop,navbar,logoBlock,heroSplit,cardGrid,tabsBlock,accordionBlock,productCard,productGrid,countdownTimer,trustBadges,qrCodeBlock,copyToClipboard,imageSlider,bookingButton,reservationForm,openingHoursToday,locationCard.
- Layout: x 40-120, y increasing, width 280-1000.
- Use page:<pageId> for internal page links.
- If image/file unknown use empty src/fileName "".
- IMPORTANT: blocks must NOT be empty. Always generate real content blocks.`;
  return [
    { role: 'system', content: system },
    { role: 'user', content: prompt },
  ];
}

async function callOpenAICompatible(url: string, apiKey: string, model: string, prompt: string, extraHeaders?: Record<string, string>): Promise<AiGenerateResult> {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      ...(extraHeaders || {}),
    },
    body: JSON.stringify({
      model,
      messages: buildMessages(prompt),
      temperature: 0.7,
    }),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || data?.error || data?.message || `HTTP ${res.status}`;
    return { ok: false, error: String(msg) };
  }
  const text = data?.choices?.[0]?.message?.content;
  if (!text) return { ok: false, error: 'No response text from model.' };
  return { ok: true, text: String(text) };
}

async function callGemini(apiKey: string, model: string, prompt: string): Promise<AiGenerateResult> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const msgs = buildMessages(prompt);
  const system = msgs[0].content;
  const user = msgs[1].content;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { temperature: 0.7 },
    }),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || data?.error || `HTTP ${res.status}`;
    return { ok: false, error: String(msg) };
  }
  const text = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('');
  if (!text) return { ok: false, error: 'No response text from model.' };
  return { ok: true, text: String(text) };
}

async function callOpenCode(serverUrl: string, apiKey: string, model: string, prompt: string): Promise<AiGenerateResult> {
  const base = (serverUrl || 'http://localhost:4096').trim().replace(/\/+$/, '');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiKey) headers['Authorization'] = `Basic ${Buffer.from(`opencode:${apiKey}`).toString('base64')}`;

  const modelRef = (() => {
    const m = (model || '').trim();
    if (!m) return undefined;
    if (m.includes('/')) {
      const [providerID, ...rest] = m.split('/');
      return { providerID, id: rest.join('/') };
    }
    // fallback: assume opencode provider
    return { providerID: 'opencode', id: m };
  })();

  const createRes = await fetch(`${base}/api/session`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      title: 'SiteCraft AI Builder',
      ...(modelRef ? { model: modelRef } : {}),
    }),
  });
  const created: any = await createRes.json().catch(() => ({}));
  if (!createRes.ok) {
    const msg = created?.message || created?.error || created?._tag || `HTTP ${createRes.status}`;
    return { ok: false, error: `OpenCode session error: ${String(msg)}` };
  }
  const sessionID = created?.id || created?.data?.id;
  if (!sessionID) return { ok: false, error: 'OpenCode did not return a session ID.' };

  // Ensure model is set (some servers ignore model on create)
  if (modelRef) {
    await fetch(`${base}/api/session/${encodeURIComponent(sessionID)}/model`, {
      method: 'POST', headers, body: JSON.stringify(modelRef),
    }).catch(() => null);
  }

  const msgs = buildMessages(prompt);
  const fullPrompt = `${msgs[0].content}\n\nUSER REQUEST:\n${msgs[1].content}`;

  const promptRes = await fetch(`${base}/api/session/${encodeURIComponent(sessionID)}/prompt`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ text: fullPrompt }),
  });
  const promptData: any = await promptRes.json().catch(() => ({}));
  if (!promptRes.ok) {
    const msg = promptData?.message || promptData?.error || `HTTP ${promptRes.status}`;
    return { ok: false, error: `OpenCode prompt error: ${String(msg)}` };
  }

  // The prompt endpoint may return the assistant message; also try fetching messages as fallback.
  const extractText = (msg: any): string => {
    const parts = Array.isArray(msg?.parts) ? msg.parts : [];
    const texts = parts.filter((p: any) => p?.type === 'text' && typeof p?.text === 'string').map((p: any) => p.text);
    if (texts.length) return texts.join('\n').trim();
    if (typeof msg?.text === 'string') return msg.text;
    return '';
  };

  // prompt response shapes can vary; try common ones
  const direct = extractText(promptData) || extractText(promptData?.message) || extractText(promptData?.data) || extractText(promptData?.data?.message);
  if (direct) return { ok: true, text: direct };

  const listRes = await fetch(`${base}/api/session/${encodeURIComponent(sessionID)}/message`, { headers });
  const listData: any = await listRes.json().catch(() => ([]));
  const items: any[] = Array.isArray(listData) ? listData : (Array.isArray(listData?.items) ? listData.items : Array.isArray(listData?.data) ? listData.data : []);
  // find last assistant message with text
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    const role = item?.info?.role || item?.role || item?.data?.info?.role;
    if (role && role !== 'assistant') continue;
    const text = extractText(item) || extractText({ parts: item?.parts }) || extractText(item?.data) || extractText({ parts: item?.data?.parts });
    if (text) return { ok: true, text };
  }
  return { ok: false, error: 'OpenCode returned no assistant text. Make sure the OpenCode server is running and the model is available.' };
}

export async function generateAiSite(payload: AiGeneratePayload): Promise<AiGenerateResult> {
  const provider = payload.provider;
  const apiKey = (payload.apiKey || '').trim();
  const model = (payload.model || '').trim() || 'google/gemma-3-4b-it';
  const prompt = (payload.prompt || '').trim();
  const serverUrl = (payload.serverUrl || '').trim();

  if (provider !== 'opencode' && !apiKey) return { ok: false, error: 'API key is required.' };
  if (!prompt) return { ok: false, error: 'Prompt is required.' };

  try {
    if (provider === 'openrouter') {
      return await callOpenAICompatible('https://openrouter.ai/api/v1/chat/completions', apiKey, model, prompt, {
        'HTTP-Referer': 'https://sitecraft.local',
        'X-Title': 'SiteCraft',
      });
    }
    if (provider === 'groq') {
      return await callOpenAICompatible('https://api.groq.com/openai/v1/chat/completions', apiKey, model, prompt);
    }
    if (provider === 'gemini') {
      // For Gemini, default model name may differ; use as provided.
      const geminiModel = model.includes('/') ? model.split('/').pop()! : model;
      return await callGemini(apiKey, geminiModel, prompt);
    }
    if (provider === 'opencode') {
      return await callOpenCode(serverUrl || 'http://localhost:4096', apiKey, model, prompt);
    }
    return { ok: false, error: 'Unknown provider.' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const cause = (err as any)?.cause;
    const causeMsg = cause instanceof Error ? cause.message : (cause ? String(cause) : '');
    const extra = causeMsg && causeMsg !== msg ? ` (${causeMsg})` : '';
    if (provider === 'opencode' && /fetch failed|ECONNREFUSED|ENOTFOUND|ECONNRESET|UND_ERR/i.test(msg + ' ' + causeMsg)) {
      return { ok: false, error: `Could not connect to OpenCode server at ${(payload.serverUrl || 'http://localhost:4096').trim()}. Make sure \`opencode serve\` is running. Details: ${msg}${extra}` };
    }
    return { ok: false, error: `${msg}${extra}` };
  }
}
