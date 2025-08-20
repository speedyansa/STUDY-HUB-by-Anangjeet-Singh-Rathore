

import { render } from 'preact';
import { useState, useEffect, useCallback, useMemo, useRef } from 'preact/hooks';
import { html } from 'htm/preact';

// --- DYNAMIC IMPORTS & AI INITIALIZATION ---
let GoogleGenAIModule = null;
const getGoogleGenAI = async () => {
    if (GoogleGenAIModule) return GoogleGenAIModule.GoogleGenAI;
    GoogleGenAIModule = await import('@google/genai');
    return GoogleGenAIModule.GoogleGenAI;
};

// The AI is initialized on-demand after the user provides an API key.
let ai = null;
const initializeAi = async (apiKey) => {
    if (!apiKey) {
        ai = null;
        return false;
    }
    try {
        const GoogleGenAI = await getGoogleGenAI();
        ai = new GoogleGenAI({ apiKey });
        return true;
    } catch (e) {
        console.error("Failed to initialize GoogleGenAI:", e);
        ai = null;
        return false;
    }
};

const Icons = {
    sparkles: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon"><path d="M12 2a7.42 7.42 0 0 0-6 3.55a5.57 5.57 0 0 0-3.5 4.54a5.57 5.57 0 0 0 4.54 3.5A7.42 7.42 0 0 0 12 22a7.42 7.42 0 0 0 6-3.55a5.57 5.57 0 0 0 3.5-4.54a5.57 5.57 0 0 0-4.54-3.5A7.42 7.42 0 0 0 12 2Z"></path><path d="M12 8v8"></path><path d="M8 12h8"></path></svg>`,
    uploadCloud: html`<svg xmlns="http://www.w3.org/2000/svg" className="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></svg>`,
    download: html`<svg xmlns="http://www.w3.org/2000/svg" className="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>`,
    play: html`<svg xmlns="http://www.w3.org/2000/svg" className="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>`,
    check: html`<svg xmlns="http://www.w3.org/2000/svg" className="icon icon-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    save: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon icon-save"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>`,
    edit: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon icon-edit-sm"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`,
    trash: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon icon-trash-sm"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`,
    flag: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon icon-flag-sm"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>`,
    folder: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon icon-folder"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>`,
    add: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`,
    share: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>`,
    archive: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon"><polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5"></rect><line x1="10" y1="12" x2="14" y2="12"></line></svg>`,
    camera: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>`,
    arrowLeft: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>`,
    arrowRight: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`,
    arrowUp: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>`,
    book: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
    analytics: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon"><path d="M3 3v18h18"/><path d="M18.7 8a2 2 0 0 1 0 2.8l-5.2 5.2a2 2 0 0 1-2.8 0l-1.4-1.4a2 2 0 0 1 0-2.8l5.2-5.2a2 2 0 0 1 2.8 0z"/></svg>`,
    bulb: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon"><path d="M12 2a7 7 0 1 0 4.93 12.07M12 2v4M17.07 7.07l-2.83 2.83M7.07 7.07l2.83 2.83M2 12h4m12 0h4m-4.93 4.93l2.83 2.83M7.07 16.93l-2.83 2.83M12 22v-4"/><path d="M9 16.2V22"/><path d="M15 16.2V22"/></svg>`,
    fileText: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><line x1="10" y1="9" x2="8" y2="9"></line></svg>`,
    cards: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v16"></path></svg>`,
    search: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
    move: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon"><polyline points="5 9 2 12 5 15"></polyline><polyline points="9 5 12 2 15 5"></polyline><polyline points="15 19 12 22 9 19"></polyline><polyline points="19 9 22 12 19 15"></polyline><line x1="2" y1="12" x2="22" y2="12"></line><line x1="12" y1="2" x2="12" y2="22"></line></svg>`,
    cog: html`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon"><path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58a.5.5 0 0 0 .12-.61l-1.92-3.32a.5.5 0 0 0-.58-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.5.5 0 0 0-.5-.44H9.64a.5.5 0 0 0-.5.44l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.5.5 0 0 0-.58.22L2.3 9.81a.5.5 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.5.5 0 0 0-.12.61l1.92 3.32a.5.5 0 0 0 .58.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54a.5.5 0 0 0 .5.44h4.72c.27 0 .49-.2.5-.44l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96a.5.5 0 0 0 .58-.22l1.92-3.32a.5.5 0 0 0-.12-.61l-2.01-1.58z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
};

// --- ADVANCED ERROR HANDLING & REPORTING ---
const reportError = (error, context = {}) => {
    const reportId = `fe-err-${Date.now()}`;
    const errorData = {
        reportId,
        message: error?.message ?? String(error),
        stack: error?.stack ?? (new Error()).stack,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        context,
    };
    console.error(`[STUDY HUB Crash Report]`, JSON.stringify(errorData, null, 2));
};

// --- UTILITY FUNCTIONS ---
const parsePageRange = (rangeString, maxPage) => {
    const pages = new Set();
    if (!rangeString) return pages;

    const parts = rangeString.split(',');
    for (const part of parts) {
        const trimmedPart = part.trim();
        if (/^\d+$/.test(trimmedPart)) {
            const num = parseInt(trimmedPart, 10);
            if (num > 0 && num <= maxPage) pages.add(num);
        } else if (/^\d+-\d+$/.test(trimmedPart)) {
            let [start, end] = trimmedPart.split('-').map(Number);
            if (start > end) [start, end] = [end, start]; // Swap if in wrong order
            if (start > 0 && end <= maxPage) {
                for (let i = start; i <= end; i++) {
                    pages.add(i);
                }
            }
        }
    }
    return pages;
};

const sanitizeForPdf = (str) => {
    if (typeof str !== 'string') return '';
    let sanitized = str.replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl');
    sanitized = sanitized.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, '');
    sanitized = sanitized.replace(/\uFFFD/g, '');
    sanitized = sanitized.replace(/[ \t]+/g, ' ');
    return sanitized.trim();
};

const loadScript = (src, integrity, crossOrigin) => {
    return new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) {
            resolve();
            return;
        }
        const script = document.createElement('script');
        script.src = src;
        if (integrity) script.integrity = integrity;
        if (crossOrigin) script.crossOrigin = crossOrigin;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
        document.head.appendChild(script);
    });
};

const loadPdfJs = async () => {
    if (typeof window.pdfjsLib !== 'undefined') return window.pdfjsLib;
    const version = '3.11.174';
    const base = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${version}/build/`;
    await loadScript(`${base}pdf.min.js`);
    const pdfjs = window.pdfjsLib;
    pdfjs.GlobalWorkerOptions.workerSrc = `${base}pdf.worker.min.js`;
    return pdfjs;
};

let ChartJsModule = null;
const loadChartJs = async () => {
    if (ChartJsModule) return ChartJsModule.default;
    ChartJsModule = await import('chart.js/auto');
    return ChartJsModule.default;
};

const migrateMcqData = (mcq) => {
    if (!mcq) return null;
    if (!mcq.id) {
        mcq.id = `mcq_${Date.now()}_${Math.random()}`;
    }
    if (mcq.options && !mcq.options_en) {
        return {
            ...mcq,
            options_en: mcq.options,
            options_hi: mcq.options_hi || ['', '', '', ''],
            options: undefined, // remove old key
        };
    }
    return {
      ...mcq,
      options_hi: mcq.options_hi || ['', '', '', ''] // Ensure hi options array exists
    };
};

const extractStructuredTextFromImage = async (base64ImageData) => {
    if (!ai) {
        throw new Error("AI not initialized. Please set your API Key.");
    }

    const prompt = `**ROLE & GOAL:**
You are an expert document analyst AI. Your task is to process the provided image of a document page with extreme accuracy and structure.

**INSTRUCTIONS:**
1.  **Layout Analysis:** First, analyze the visual layout of the page. Identify all structural elements like titles, headings, subheadings, paragraphs, lists, tables, columns, and any other distinct blocks.
2.  **Contextual Transcription (OCR/HTR):** Transcribe ALL text from the image, including headers and footers. If you encounter handwriting (Handwritten Text Recognition), use your best judgment to transcribe it accurately. Correct any obvious spelling or transcription errors based on the surrounding context of the document.
3.  **Structured Markdown Output:** Format your entire output as clean, well-structured Markdown.
    *   Use '#' for titles/headings (e.g., '# Title', '## Heading').
    *   Use bullet points ('* ' or '- ') for lists.
    *   Use Markdown table syntax for any tables.
    *   Preserve the original layout as much as possible, including columns if present.
    *   **CRITICAL:** Do NOT add any conversational text, commentary, apologies, or any text that is not part of the document's content. Your entire response MUST BE ONLY the structured Markdown content extracted from the image.`;

    const imagePart = {
        inlineData: {
            mimeType: 'image/jpeg',
            data: base64ImageData,
        },
    };

    const textPart = { text: prompt };

    const responseStream = await ai.models.generateContentStream({
        model: 'gemini-2.5-pro',
        contents: { parts: [imagePart, textPart] },
    });

    let structuredText = '';
    for await (const chunk of responseStream) {
        structuredText += chunk.text;
    }

    return structuredText;
};


// --- Reusable Components (defined outside App to prevent re-creation) ---
const ApiKeyModal = ({ isOpen, onClose, onSave, initialKey }) => {
    const [key, setKey] = useState(initialKey || '');
    const [isValidating, setIsValidating] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            setKey(initialKey || '');
            setError('');
            setIsValidating(false);
        }
    }, [isOpen, initialKey]);

    const handleValidateAndSave = async (e) => {
        e.preventDefault();
        if (!key.trim()) {
            setError('API Key cannot be empty.');
            return;
        }
        setIsValidating(true);
        setError('');
        try {
            const GoogleGenAI = await getGoogleGenAI();
            const tempAi = new GoogleGenAI({ apiKey: key });
            // A small, fast, and cheap request to validate the key
            await tempAi.models.generateContent({ model: 'gemini-2.5-flash', contents: 'Hi' });
            onSave(key);
            onClose();
        } catch (err) {
            console.error('API Key validation failed:', err);
            setError('Invalid API Key. Please check the key and try again.');
        } finally {
            setIsValidating(false);
        }
    };

    if (!isOpen) return null;

    return html`
        <div className="modal-overlay" onClick=${onClose}>
            <div className="modal-content" onClick=${e => e.stopPropagation()}>
                <form onSubmit=${handleValidateAndSave}>
                    <h2>Google Gemini API Key</h2>
                    <p>Please enter your API key to use the AI features. Your key is stored securely in your browser's local storage and is never sent to any other servers.</p>
                    <div className="form-group">
                        <label for="api-key-input">API Key</label>
                        <input id="api-key-input" type="password" autocomplete="off" value=${key} onInput=${(e) => setKey(e.target.value)} required />
                    </div>
                    ${error && html`<div class="error-message" style="margin-bottom: 1rem; padding: 0.75rem;">${error}</div>`}
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick=${onClose} disabled=${isValidating}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled=${isValidating}>
                            ${isValidating ? html`<div class="loader-small"></div> Validating...` : 'Save & Validate Key'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
};


const BackToTopButton = ({ isVisible }) => {
    const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
    return html`
        <button 
            onClick=${scrollToTop} 
            className="back-to-top-btn ${isVisible ? 'visible' : ''}" 
            title="Back to Top"
            aria-label="Back to Top"
        >
            ${Icons.arrowUp}
        </button>
    `;
};

const FloatingBackButton = ({ onClick }) => html`<button onClick=${onClick} className="floating-back-btn" title="Go Back">${Icons.arrowLeft}</button>`;
const FloatingForwardButton = ({ onClick }) => html`<button onClick=${onClick} className="floating-forward-btn" title="Go Forward">${Icons.arrowRight}</button>`;
const FloatingHomeButton = ({ onClick }) => html`<button onClick=${onClick} className="floating-home-btn" title="Go Home">🏠</button>`;

const FloatingActions = ({ actions }) => {
    const [isOpen, setIsOpen] = useState(false);
    return html`
        <div className="fab-container ${isOpen ? 'open' : ''}">
            ${actions.map((action, index) => html`
                <button key=${index} className="fab-button fab-option" onClick=${() => { action.onClick(); setIsOpen(false); }} title=${action.label} disabled=${action.disabled}>
                    ${action.icon}
                </button>
            `)}
            <button className="fab-button fab-main" onClick=${() => setIsOpen(!isOpen)} title="Actions">
                <div class="icon">${Icons.add}</div>
            </button>
        </div>
    `;
};

const NumberInputModal = ({ isOpen, onClose, onSubmit, title, label, defaultValue = 10 }) => {
    const [value, setValue] = useState(defaultValue);
    useEffect(() => { if(isOpen) setValue(defaultValue); }, [isOpen, defaultValue]);
    if (!isOpen) return null;
    const handleSubmit = (e) => { e.preventDefault(); onSubmit(value); onClose(); };
    return html`
        <div className="modal-overlay" onClick=${onClose}>
            <div className="modal-content" onClick=${e => e.stopPropagation()}>
                <form onSubmit=${handleSubmit}>
                    <h2>${title}</h2>
                    <div className="form-group">
                        <label for="modal-number-input">${label}</label>
                        <input id="modal-number-input" type="number" min="1" max="100" value=${value} onInput=${(e) => setValue(Number(e.target.value))} required />
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick=${onClose}>Cancel</button>
                        <button type="submit" className="btn-primary">Generate</button>
                    </div>
                </form>
            </div>
        </div>
    `;
};

const PdfFormatModal = ({ isOpen, onClose, onSubmit }) => {
    if (!isOpen) return null;
    const handleSelect = (format) => { onSubmit(format); onClose(); };
    return html`
        <div className="modal-overlay" onClick=${onClose}>
            <div className="modal-content" onClick=${e => e.stopPropagation()}>
                <h2>Choose PDF Format</h2>
                <p>Select the layout for your generated PDF document.</p>
                <div className="modal-actions" style="justify-content: center; gap: 1.5rem;">
                    <button type="button" className="btn-primary" onClick=${() => handleSelect('english')}>English Only</button>
                    <button type="button" className="btn-primary" onClick=${() => handleSelect('bilingual')}>Bilingual (EN/HI)</button>
                </div>
                 <div className="modal-actions" style="margin-top: 0.5rem; justify-content: flex-end;">
                     <button type="button" className="btn-secondary" onClick=${onClose}>Cancel</button>
                </div>
            </div>
        </div>
    `;
};

const FolderModal = ({ isOpen, onClose, onSubmit }) => {
    const [name, setName] = useState('');
    useEffect(() => { if(isOpen) setName(''); }, [isOpen]);
    if (!isOpen) return null;
    const handleSubmit = (e) => { e.preventDefault(); if (name.trim()) { onSubmit(name.trim()); onClose(); } };
    return html`
        <div className="modal-overlay" onClick=${onClose}>
            <div className="modal-content" onClick=${e => e.stopPropagation()}>
                <form onSubmit=${handleSubmit}>
                    <h2>Create New Folder</h2>
                    <div className="form-group"><label for="folder-name-input">Folder Name</label><input id="folder-name-input" type="text" value=${name} onInput=${e => setName(e.target.value)} required /></div>
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick=${onClose}>Cancel</button>
                        <button type="submit" className="btn-primary">Create</button>
                    </div>
                </form>
            </div>
        </div>
    `;
};

const McqEditModal = ({ isOpen, onClose, mcq, onSave }) => {
    const [formData, setFormData] = useState(null);

    useEffect(() => {
        if (isOpen && mcq) {
            setFormData({ ...mcq, options_en: [...(mcq.options_en || ['', '', '', ''])], options_hi: [...(mcq.options_hi || ['', '', '', ''])] });
        } else {
            setFormData(null);
        }
    }, [isOpen, mcq]);

    if (!isOpen || !formData) return null;

    const handleChange = (e) => { const { name, value } = e.target; setFormData(prev => ({ ...prev, [name]: value })); };
    const handleOptionChange = (lang, index, value) => { setFormData(prev => { const newOptions = [...prev[`options_${lang}`]]; newOptions[index] = value; return { ...prev, [`options_${lang}`]: newOptions }; }); };
    const handleSubmit = (e) => { e.preventDefault(); onSave(formData); };

    return html`
        <div className="modal-overlay" onClick=${onClose}>
            <div className="modal-content" style=${{maxWidth: '900px', width: '90%'}} onClick=${e => e.stopPropagation()}>
                <form onSubmit=${handleSubmit}>
                    <h2>Edit Question</h2>
                    <div className="form-group"><label>Question (English)</label><textarea name="question_en" value=${formData.question_en} onInput=${handleChange}></textarea></div>
                    <div className="form-group"><label>Question (Hindi)</label><textarea name="question_hi" value=${formData.question_hi} onInput=${handleChange}></textarea></div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                        <div className="form-group">
                            <label>Options (English)</label>
                            ${formData.options_en.map((opt, i) => html`<input key=${i} type="text" value=${opt} onInput=${(e) => handleOptionChange('en', i, e.target.value)} placeholder="Option ${String.fromCharCode(65 + i)}" />`)}
                        </div>
                        <div className="form-group">
                            <label>Options (Hindi)</label>
                            ${formData.options_hi.map((opt, i) => html`<input key=${i} type="text" value=${opt} onInput=${(e) => handleOptionChange('hi', i, e.target.value)} placeholder="विकल्प ${String.fromCharCode(65 + i)}" />`)}
                        </div>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem;">
                        <div className="form-group">
                            <label>Correct Answer</label>
                            <select name="answer" value=${formData.answer} onInput=${handleChange}><option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option></select>
                        </div>
                        <div className="form-group">
                            <label>Difficulty</label>
                            <select name="difficulty" value=${formData.difficulty} onInput=${handleChange}><option value="Easy">Easy</option><option value="Medium">Medium</option><option value="Hard">Hard</option></select>
                        </div>
                        <div className="form-group"><label>Topic</label><input type="text" name="topic" value=${formData.topic} onInput=${handleChange} /></div>
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick=${onClose}>Cancel</button>
                        <button type="submit" className="btn-primary">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    `;
};


// Main App Component
const App = () => {
    // State variables
    const [pdfFile, setPdfFile] = useState(null);
    const [pdfDoc, setPdfDoc] = useState(null);
    const [selectedPages, setSelectedPages] = useState(new Set());
    const [pageInput, setPageInput] = useState('');
    const [extractedText, setExtractedText] = useState('');
    const [conceptExplanation, setConceptExplanation] = useState('');
    const [isImageBasedPdf, setIsImageBasedPdf] = useState(false);
    const [mcqs, setMcqs] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const [error, setError] = useState('');
    const [toastMessage, setToastMessage] = useState('');
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
    const [isScrollButtonVisible, setIsScrollButtonVisible] = useState(false);
    
    // Page navigation state
    const [currentPage, setCurrentPage] = useState('home');
    const [pageHistory, setPageHistory] = useState(['home']);
    const [forwardHistory, setForwardHistory] = useState([]);
    
    // API Key State
    const [apiKey, setApiKey] = useState('');
    const [isApiKeyInitialized, setIsApiKeyInitialized] = useState(false);
    const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

    // Question Bank State
    const [questionBank, setQuestionBank] = useState({ folders: [], questions: [] });

    // Test Mode State
    const [timePerQuestion, setTimePerQuestion] = useState(60);
    const [timeLeft, setTimeLeft] = useState(0);
    const [currentTestQuestionIndex, setCurrentTestQuestionIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState({});
    const [testSession, setTestSession] = useState(null);
    const [testDifficulty, setTestDifficulty] = useState('all');
    const [hasResumableTest, setHasResumableTest] = useState(null);
    
    // Modals state
    const [isMcqModalOpen, setIsMcqModalOpen] = useState(false);
    const [isFullPaperMcqModalOpen, setIsFullPaperMcqModalOpen] = useState(false);

    const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

    // --- THEMING ---
    const toggleTheme = () => setTheme(prev => (prev === 'light' ? 'dark' : 'light'));

    // --- NAVIGATION ---
    const navigateTo = (page, replace = false) => {
        if (replace) setPageHistory(prev => [...prev.slice(0, -1), page]);
        else setPageHistory(prev => [...prev, page]);
        setCurrentPage(page);
        setForwardHistory([]);
        window.scrollTo(0, 0);
    };

    const goBack = () => {
        if (pageHistory.length <= 1) return;
        const newHistory = [...pageHistory];
        const current = newHistory.pop();
        const previous = newHistory[newHistory.length - 1];
        setPageHistory(newHistory);
        setCurrentPage(previous);
        setForwardHistory(prev => [current, ...prev]);
        window.scrollTo(0, 0);
    };

    const goForward = () => {
        if (forwardHistory.length <= 0) return;
        const [nextPage, ...restForward] = forwardHistory;
        setForwardHistory(restForward);
        setPageHistory(prev => [...prev, nextPage]);
        setCurrentPage(nextPage);
        window.scrollTo(0, 0);
    };
    
    // --- API KEY HANDLING ---
    const onSaveApiKey = (key) => {
        localStorage.setItem('gemini_api_key', key);
        setApiKey(key);
        initializeAi(key).then(setIsApiKeyInitialized);
        showToast("API Key saved successfully!");
    };
    
    // --- EFFECTS ---
    useEffect(() => {
        const storedKey = localStorage.getItem('gemini_api_key');
        if (storedKey) {
            setApiKey(storedKey);
            initializeAi(storedKey).then(setIsApiKeyInitialized);
        } else {
            setIsApiKeyModalOpen(true); // Prompt for key on first visit
        }

        const handleGlobalError = (event) => { event.preventDefault(); reportError(event.error); setError('An unexpected error occurred.'); };
        const handlePromiseRejection = (event) => { event.preventDefault(); reportError(event.reason); setError('An unexpected async error occurred.'); };
        window.addEventListener('error', handleGlobalError);
        window.addEventListener('unhandledrejection', handlePromiseRejection);
        
        const checkScroll = () => setIsScrollButtonVisible(window.scrollY > 300);
        window.addEventListener('scroll', checkScroll);

        try {
            const storedBank = localStorage.getItem('questionBank');
            if (storedBank) {
                const parsedBank = JSON.parse(storedBank);
                parsedBank.questions = (parsedBank.questions || []).map(migrateMcqData).filter(Boolean);
                if (!parsedBank.folders || parsedBank.folders.length === 0) {
                   parsedBank.folders = [{ id: 'default', name: 'General' }];
                }
                setQuestionBank(parsedBank);
            } else {
                setQuestionBank({ folders: [{ id: 'default', name: 'General' }], questions: [] });
            }
        } catch (e) {
            reportError(e, { function: 'loadQuestionBank' });
            setQuestionBank({ folders: [{ id: 'default', name: 'General' }], questions: [] });
        }

        try {
            const savedTest = localStorage.getItem('inProgressTest');
            if (savedTest) {
                const parsedTest = JSON.parse(savedTest);
                if (parsedTest.questions) {
                   parsedTest.questions = parsedTest.questions.map(migrateMcqData).filter(Boolean);
                } else if(parsedTest.testQuestions) { // Legacy
                    parsedTest.questions = parsedTest.testQuestions.map(migrateMcqData).filter(Boolean);
                    delete parsedTest.testQuestions;
                }
                setHasResumableTest(parsedTest);
            }
        } catch (e) { reportError(e, { function: 'loadInProgressTest' }); }

        const hash = window.location.hash;
        if (hash.startsWith('#test=')) {
            try {
                const encodedData = hash.substring(6);
                const decodedData = decodeURIComponent(escape(atob(encodedData)));
                let sharedQuestions = JSON.parse(decodedData);
                if (Array.isArray(sharedQuestions)) {
                    sharedQuestions = sharedQuestions.map(migrateMcqData).filter(Boolean);
                    if (sharedQuestions.length > 0 && confirm(`A shared test with ${sharedQuestions.length} questions was found. Start the test now?`)) {
                        handleStartTest(sharedQuestions, `Shared Test`);
                    }
                }
            } catch (e) {
                reportError(e, { function: 'parseSharedTestLink', encodedData: hash.substring(6) });
                alert("The shared test link is invalid or corrupted.");
            } finally {
                history.replaceState(null, document.title, window.location.pathname + window.location.search);
            }
        }

        return () => {
            window.removeEventListener('error', handleGlobalError);
            window.removeEventListener('unhandledrejection', handlePromiseRejection);
            window.removeEventListener('scroll', checkScroll);
        };
    }, []);

    useEffect(() => {
        document.body.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const showToast = (message) => {
        setToastMessage(message);
        setTimeout(() => setToastMessage(''), 3000);
    };
    
    const saveTestProgress = useCallback(() => {
        if (currentPage !== 'test' || !testSession) return;
        const stateToSave = { ...testSession, userAnswers, timeLeft, currentTestQuestionIndex };
        try { localStorage.setItem('inProgressTest', JSON.stringify(stateToSave)); }
        catch (e) { reportError(e, { function: 'saveTestProgress' }); }
    }, [currentPage, testSession, userAnswers, timeLeft, currentTestQuestionIndex]);

    useEffect(() => { if (currentPage === 'test') saveTestProgress(); }, [userAnswers, currentTestQuestionIndex]);

    useEffect(() => {
        let timerId;
        if (currentPage === 'test' && timeLeft > 0) {
            if (timeLeft % 5 === 0) saveTestProgress();
            timerId = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
        } else if (currentPage === 'test' && timeLeft <= 0 && testSession) {
            handleFinishTest();
        }
        return () => clearInterval(timerId);
    }, [currentPage, timeLeft, testSession]);


    // --- PDF & OCR HANDLING ---
    const handleApiRequest = async (apiCall, context = {}) => {
        if (!apiKey || !isApiKeyInitialized) {
            setError('Please set your Google Gemini API key to use AI features.');
            setIsApiKeyModalOpen(true);
            return null;
        }
        try {
            return await apiCall();
        } catch (err) {
            reportError(err, { function: 'handleApiRequest', context });
            let userMessage = "An error occurred while communicating with the AI. Please try again.";
            if (err.message && (err.message.includes('API_KEY_INVALID') || err.message.includes('permission denied'))) {
                userMessage = 'Your API key is invalid or has expired. Please update it in the settings.';
                setIsApiKeyInitialized(false);
                setIsApiKeyModalOpen(true);
            }
            setError(userMessage);
            return null;
        }
    };

    const getTextFromPages = async (pdfDoc, pages) => {
        const sortedPages = Array.from(pages).sort((a, b) => a - b);
        if (sortedPages.length === 0) return "";
    
        setLoadingMessage('Analyzing document structure...');
        const firstPageForCheck = await pdfDoc.getPage(sortedPages[0]);
        const textContent = await firstPageForCheck.getTextContent();
        
        const isLikelyImageBased = textContent.items.length < 20;

        if (!isLikelyImageBased) {
            setLoadingMessage('Text-based PDF detected. Extracting text...');
            let fullText = '';
            for (const [index, pageNum] of sortedPages.entries()) {
                setLoadingMessage(`Extracting text from page ${index + 1} of ${sortedPages.length}...`);
                const page = await pdfDoc.getPage(pageNum);
                const content = await page.getTextContent();
                fullText += `[START OF PAGE ${pageNum}]\n${content.items.map(item => item.str).join(' ')}\n[END OF PAGE ${pageNum}]\n\n`;
            }
            return fullText.trim();
        }

        setLoadingMessage('Image-based PDF detected. Using Smart OCR...');
        try {
            let structuredText = '';
            for (const [index, pageNum] of sortedPages.entries()) {
                setLoadingMessage(`Analyzing page layout and text for page ${index + 1} of ${sortedPages.length}...`);
                const page = await pdfDoc.getPage(pageNum);
                const viewport = page.getViewport({ scale: 1.5 }); // Good balance for quality/performance
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d');
                canvas.height = viewport.height;
                canvas.width = viewport.width;
                if (!context) continue;
                await page.render({ canvasContext: context, viewport }).promise;
                
                const imageDataUrl = canvas.toDataURL('image/jpeg');
                const base64ImageData = imageDataUrl.split(',')[1];
                
                const pageText = await handleApiRequest(
                    () => extractStructuredTextFromImage(base64ImageData), 
                    { function: 'extractStructuredTextFromImage', page: pageNum }
                );
    
                if (pageText) {
                    structuredText += `[START OF PAGE ${pageNum}]\n${pageText}\n[END OF PAGE ${pageNum}]\n\n`;
                } else {
                     structuredText += `[START OF PAGE ${pageNum}]\n-- Error extracting text from this page. --\n[END OF PAGE ${pageNum}]\n\n`;
                }
            }
            return structuredText.trim();
        } catch (err) {
            reportError(err, { function: 'getTextFromPages.Multimodal' });
            throw new Error("Smart OCR process failed. Check your API key and connection.");
        }
    };

    const processPdfFile = async (file) => {
        if (file.type !== 'application/pdf') { setError('Please upload a PDF file.'); return; }
        if (file.size > MAX_FILE_SIZE) { setError(`File is too large (max 50MB).`); return; }

        setError(''); setPdfFile(file); setSelectedPages(new Set());
        setPageInput(''); setExtractedText(''); setIsImageBasedPdf(false); setMcqs([]);
        setConceptExplanation(''); setIsLoading(true); setLoadingMessage('Processing PDF...');

        try {
            const pdfjsLib = await loadPdfJs();
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            setPdfDoc(pdf);

            const firstPageForCheck = await pdf.getPage(1);
            const textContent = await firstPageForCheck.getTextContent();
            if (textContent.items.length < 20) setIsImageBasedPdf(true);
            
            // Don't render previews here, just set the doc and navigate
            navigateTo('pdfProcessor');
        } catch (err) {
            reportError(err, { function: 'processPdfFile', fileName: file.name });
            setError('Failed to process the PDF. It might be corrupted.');
            goBack();
        } finally {
            setIsLoading(false); setLoadingMessage('');
        }
    };
    
    const extractTextFromSelectedPages = useCallback(async () => {
        if (!pdfDoc || selectedPages.size === 0) { setExtractedText(''); return; }
        setIsLoading(true);
        try {
            const text = await getTextFromPages(pdfDoc, selectedPages);
            setExtractedText(text);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false); setLoadingMessage('');
        }
    }, [pdfDoc, selectedPages]);

    useEffect(() => { extractTextFromSelectedPages(); }, [extractTextFromSelectedPages]);

    // --- AI & GENERATION ---
    const cleanAndParseJson = (text) => {
        let jsonStr = text;
        const match = jsonStr.match(/```(?:json)?\s*([\s\S]*?)\s*```|(\[[\s\S]*\])|({[\s\S]*})/);
        if (match) jsonStr = match[1] || match[2] || match[3];
        try {
            return JSON.parse(jsonStr);
        } catch (e) {
            if (jsonStr.trim().startsWith('[')) {
                const lastCompleteObjectPos = jsonStr.lastIndexOf('},');
                if (lastCompleteObjectPos > 0) {
                    const recoveredJsonStr = jsonStr.substring(0, lastCompleteObjectPos + 1) + ']';
                    try { return JSON.parse(recoveredJsonStr); } catch (recoveryError) {}
                }
            }
            reportError(e, { function: 'cleanAndParseJson', rawText: text, cleanedText: jsonStr });
            throw new Error("Failed to parse the JSON response from the AI.");
        }
    };

    const handleGenerateMcqs = async (count, isFullPaper = false) => {
        if (!apiKey || !isApiKeyInitialized) {
            setError('Please set your Google Gemini API key to use AI features.');
            setIsApiKeyModalOpen(true);
            return;
        }
    
        setIsLoading(true);
        setError('');
        setMcqs([]);
        let tempMcqs = [];
    
        let sourceText = '';
        try {
            if (isFullPaper) {
                if (!pdfDoc) { throw new Error('Please upload a PDF first.'); }
                if (isImageBasedPdf) { throw new Error('Full paper generation is not available for scanned documents.'); }
                sourceText = await getTextFromPages(pdfDoc, new Set(Array.from({ length: pdfDoc.numPages }, (_, i) => i + 1)));
            } else {
                sourceText = extractedText;
            }
    
            if (sourceText.length < 50) {
                throw new Error('Not enough text extracted to generate questions.');
            }
    
            let processedSourceText = sourceText;
            const maxChars = 75000;
            if (sourceText.length > maxChars) {
                processedSourceText = sourceText.substring(0, maxChars);
            }
    
            const fact_based_count = Math.round(count * 0.95);
            const conceptual_count = count - fact_based_count;
    
            const prompt = `**ROLE & GOAL:**
You are an expert examiner and an experienced university professor with 20 years of experience designing questions for high-stakes competitive examinations in India. Your task is to generate a set of high-quality, bilingual (English and Hindi) Multiple-Choice Questions (MCQs) based ONLY on the provided source text.

**CRITICAL INSTRUCTIONS (MUST BE FOLLOWED):**

1.  **Strict Grounding:** Every single part of every question, including all options (correct and incorrect), MUST be derived exclusively from the provided source text below. Do not use any external knowledge.

2.  **Question Count:** Generate EXACTLY ${count} questions. This is a strict constraint.

3.  **Cognitive Level Distribution (Exam Emulation):**
    *   **95% of the questions (~${fact_based_count} questions)** must be **Level 1: Factual Recall & Comprehension**. These questions test the user's ability to remember and understand specific facts, definitions, names, dates, and processes directly stated in the text.
    *   **5% of the questions (~${conceptual_count} questions)** must be **Level 2: Application & Analysis**. These questions require the user to apply a concept from the text to a hypothetical situation, analyze relationships between different parts of the text, infer cause-and-effect, or identify the main idea of a complex paragraph.

4.  **Distractor Quality:** For every question, the incorrect options (distractors) must be highly plausible and relevant to the source text. They should target common misconceptions and require careful reading to eliminate. Avoid creating obviously wrong or nonsensical options.
    
5.  **Bilingual Accuracy:** Provide accurate Hindi translations for the question and all four options. If a good translation is not possible, you may leave the Hindi field as an empty string ("").

6.  **JSON Structure:** Each object MUST have these exact keys: "question_en", "question_hi", "options_en", "options_hi", "answer", "difficulty", "topic", "examiner_note".

**MANDATORY OUTPUT FORMAT:**
-   Your entire response MUST be a stream of JSON objects, one per line (JSONL format).
-   **DO NOT** include any conversational text, explanations, apologies, markdown formatting (like \`\`\`json or \`\`\`), or any characters whatsoever outside of the JSON objects themselves.
-   The response must be PURE JSONL, with each JSON object on a new line.

**EXAMPLE OF CORRECT OUTPUT:**
{"question_en": "What is the capital of France?", "question_hi": "फ्रांस की राजधानी क्या है?", "options_en": ["Berlin", "Madrid", "Paris", "Rome"], "options_hi": ["बर्लिन", "मैड्रिड", "पेरिस", "रोम"], "answer": "C", "difficulty": "Easy", "topic": "Geography", "examiner_note": "A simple factual recall question."}
{"question_en": "Who wrote 'Hamlet'?", "question_hi": "'हैमलेट' किसने लिखा?", "options_en": ["Charles Dickens", "William Shakespeare", "Leo Tolstoy", "Mark Twain"], "options_hi": ["चार्ल्स डिकेंस", "विलियम शेक्सपियर", "लियो टॉल्स्टॉय", "मार्क ट्वेन"], "answer": "B", "difficulty": "Easy", "topic": "Literature", "examiner_note": "A classic literature knowledge question."}

---
PROVIDED TEXT:
${processedSourceText}
---`;
    
            setLoadingMessage('Connecting to generation stream...');
            navigateTo('mcqDisplay');
    
            const response = await fetch('http://localhost:3001/generate-questions-stream', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt, apiKey }),
            });
    
            if (!response.ok || !response.body) {
                const errorText = await response.text();
                throw new Error(`Server error: ${response.status} ${response.statusText}. ${errorText}`);
            }
    
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
    
            setLoadingMessage('AI is crafting your questions... (Receiving stream)');
    
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
    
                buffer += decoder.decode(value, { stream: true });
    
                const parts = buffer.split('\n\n');
                buffer = parts.pop() || '';
    
                for (const part of parts) {
                    if (part.startsWith('data: ')) {
                        const data = part.substring(6);
                        try {
                            const mcq = JSON.parse(data);
                            const validatedMcq = {
                                ...mcq,
                                id: `mcq_${Date.now()}_${Math.random()}`,
                                question_hi: mcq.question_hi || '',
                                options_hi: mcq.options_hi && mcq.options_hi.length === 4 ? mcq.options_hi : ['', '', '', ''],
                                examiner_note: mcq.examiner_note || "No note provided."
                            };
                            tempMcqs.push(validatedMcq);
                            setMcqs([...tempMcqs]); // Update state with a new array to trigger re-render
                            setLoadingMessage(`${tempMcqs.length} of ${count} questions generated...`);
                        } catch (e) {
                            reportError(e, { function: 'handleGenerateMcqs.streamParse', rawData: data });
                        }
                    } else if (part.startsWith('event: error')) {
                        const errorData = part.substring(12);
                        const errorObj = JSON.parse(errorData);
                        throw new Error(`Stream error from server: ${errorObj.message}`);
                    }
                }
            }
            if(tempMcqs.length === 0){
                setError("The AI did not return any valid questions. Please check the source text and try again.");
                navigateTo('pdfProcessor'); // Go back if nothing was generated
            }
        } catch (err) {
            reportError(err, { function: 'handleGenerateMcqs.stream' });
            setError(`Generation failed: ${err.message}`);
            navigateTo('pdfProcessor'); // Go back on error
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    };

    const handleGenerateExplanation = async (mcqToExplain, sourceText) => {
        const sourceTextPromptPart = sourceText ? `---**Source Document Text (for context):**\n${sourceText}` : '';
        const prompt = `You are an expert tutor. Your task is to provide a comprehensive, clear, and helpful explanation for the provided multiple-choice question.

**INSTRUCTIONS:**
1.  **Analyze the Question:** Thoroughly analyze the question, the correct answer, and all incorrect options.
2.  **Use Provided Context:** If a "Source Document Text" is provided, first try to find the answer and justification within it. If you use information from the document, you MUST identify the source page number where the information was found (e.g., from "[START OF PAGE X]").
3.  **Use Google Search:** Use Google Search to verify facts, enrich the explanation with up-to-date information, and provide deeper context. You MUST provide the URLs of the web sources you used.
4.  **MANDATORY JSON OUTPUT:** Your entire output MUST be a single, valid JSON object. Do not add any text before or after the JSON. The object MUST have these exact keys: "explanation" (string) and "source_page" (string).
    - **"explanation" (string):** This MUST be a Markdown-formatted string. It must contain:
        a. A brief, one-sentence summary of the correct answer, with the correct option in bold. For example: "The correct answer is **A. Smt. Sumitra Singh**."
        b. A section header titled "**Detailed Analysis of Options:**".
        c. An unordered list (using asterisks *) where each list item analyzes one option (A, B, C, and D). Start each item with the option in bold (e.g., "**Option A:**"). Explain why the option is correct or incorrect based on the provided text or search results.
    - **"source_page" (string):** The page number from the source document where the information was found (e.g., "Page 5", "Pages 8-9"). If the information is not in the document or no document was provided, use "N/A".

---
**QUESTION TO EXPLAIN:**
Question (EN): ${mcqToExplain.question_en}
Options (EN): A) ${mcqToExplain.options_en[0]}, B) ${mcqToExplain.options_en[1]}, C) ${mcqToExplain.options_en[2]}, D) ${mcqToExplain.options_en[3]}
Correct Answer: ${mcqToExplain.answer}. ${mcqToExplain.options_en[mcqToExplain.answer.charCodeAt(0) - 65]}
---
${sourceTextPromptPart}
---
**EXAMPLE of the "explanation" field content:**
"The correct answer is **A. Smt. Sumitra Singh**.

**Detailed Analysis of Options:**
*   **Option A:** This is correct. Multiple sources confirm she was the first woman Speaker of the Rajasthan Legislative Assembly, serving from 2004 to 2009.
*   **Option B:** This is incorrect. While she was the Governor of Rajasthan, she was never the Speaker of the Legislative Assembly.
*   **Option C:** This is incorrect. She was the first woman Chief Minister of Rajasthan, not the Speaker.
*   **Option D:** This is incorrect. She served as a minister and later as a Governor, but not as the Speaker."`;
    
        const response = await handleApiRequest(() => ai.models.generateContent({
            model: 'gemini-2.5-flash', contents: prompt, config: { tools: [{ googleSearch: {} }] }
        }), { promptName: 'generateExplanation' });
    
        if (!response) return { text: "Sorry, explanation generation failed.", page: null, sources: [] };
        
        const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        try {
            const parsed = cleanAndParseJson(response.text);
            return { text: parsed.explanation, page: parsed.source_page, sources };
        } catch (e) {
            // Fallback for non-JSON response
            return { text: response.text, page: "N/A", sources };
        }
    };

    // --- QUESTION BANK ---
    const updateAndSaveBank = (newBank) => {
        setQuestionBank(newBank);
        try { localStorage.setItem('questionBank', JSON.stringify(newBank)); }
        catch (e) { reportError(e, { function: 'updateAndSaveBank' }); setError("Could not save to question bank."); }
    };
    
    // --- TEST & PERFORMANCE ---
    const clearSavedTest = () => { localStorage.removeItem('inProgressTest'); setHasResumableTest(null); };

    const handleStartTest = (sourceQuestions, sourceName, sourceText = '') => {
        if (sourceQuestions.length === 0) return;
        const filteredList = testDifficulty === 'all' ? sourceQuestions : sourceQuestions.filter(q => q.difficulty === testDifficulty);
        if (filteredList.length === 0) { alert(`No questions found with '${testDifficulty}' difficulty.`); return; }
        const newSession = { questions: filteredList, sourceName: sourceName || 'Practice Test', sourceText };
        setTestSession(newSession); setCurrentTestQuestionIndex(0); setUserAnswers({});
        setTimeLeft(filteredList.length * timePerQuestion); clearSavedTest(); navigateTo('test');
    };
    
    const saveTestResult = useCallback(() => {
        if (!testSession) return;
        const totalTime = testSession.questions.length * timePerQuestion;
        const timeTaken = totalTime - timeLeft;
        const finalScore = testSession.questions.reduce((correctCount, mcq, index) => (userAnswers[index] === mcq.answer ? correctCount + 1 : correctCount), 0);

        const newHistoryEntry = {
            id: Date.now(), date: new Date().toISOString(), score: finalScore,
            totalQuestions: testSession.questions.length, timeTaken,
            pdfName: testSession.sourceName, mcqs: [...testSession.questions],
            userAnswers: {...userAnswers}, sourceText: testSession.sourceText
        };

        try {
            let history = JSON.parse(localStorage.getItem('testHistory') || '[]').map(entry => ({...entry, mcqs: (entry.mcqs || []).map(migrateMcqData).filter(Boolean)}));
            history.unshift(newHistoryEntry);
            localStorage.setItem('testHistory', JSON.stringify(history.slice(0, 50)));
        } catch (e) { reportError(e, { function: 'saveTestResult' }); }
    }, [testSession, timePerQuestion, timeLeft, userAnswers]);

    const handleFinishTest = useCallback(() => { saveTestResult(); clearSavedTest(); navigateTo('testReview'); }, [saveTestResult]);

    const resumeTest = () => {
        if (!hasResumableTest) return;
        const sessionToResume = { questions: hasResumableTest.questions, sourceName: hasResumableTest.sourceName || 'Resumed Test', sourceText: hasResumableTest.sourceText || '' };
        setTestSession(sessionToResume); setUserAnswers(hasResumableTest.userAnswers);
        setTimeLeft(hasResumableTest.timeLeft); setCurrentTestQuestionIndex(hasResumableTest.currentTestQuestionIndex);
        setHasResumableTest(null); navigateTo('test');
    };
    
    // --- UTILITIES ---
    const handleShareTest = () => {
        if (mcqs.length === 0) return;
        try {
            const data = JSON.stringify(mcqs);
            const encodedData = btoa(unescape(encodeURIComponent(data)));
            const url = `${window.location.origin}${window.location.pathname}#test=${encodedData}`;
            navigator.clipboard.writeText(url);
            showToast("Test link copied to clipboard!");
        } catch (e) { reportError(e, { function: 'handleShareTest' }); setError("Could not create shareable link."); }
    };

    const handleGeneratePdf = async (questionsToPrint, title = "Practice Test", format = 'bilingual') => {
        if (isGeneratingPdf || questionsToPrint.length === 0) return;
        setIsGeneratingPdf(true);
        setLoadingMessage('Contacting PDF generation server...');
        setError('');

        try {
            // The backend server is expected to be running on localhost:3001
            const response = await fetch('http://localhost:3001/generate-pdf', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    questions: questionsToPrint,
                    title: title,
                    format: format,
                }),
            });

            setLoadingMessage('Downloading PDF...');

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `Server responded with status ${response.status}`);
            }

            const blob = await response.blob();
            const downloadUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = downloadUrl;
            a.download = `${title.replace(/[^\w]/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(downloadUrl);
            a.remove();
            
            showToast('PDF downloaded successfully!');

        } catch (err) {
            reportError(err, { function: 'handleGeneratePdf' });
            setError(`Could not generate PDF. Please ensure the backend server is running. Error: ${err.message}`);
        } finally {
            setIsGeneratingPdf(false);
            setLoadingMessage('');
        }
    };
    
    // --- RENDER LOGIC ---
    const renderContent = () => {
        const pageProps = {
            navigateTo, goBack, showToast, setError,
            pdfFile, pdfDoc, selectedPages, setSelectedPages, pageInput, setPageInput,
            extractedText, mcqs, setMcqs, handleGenerateMcqs,
            questionBank, updateAndSaveBank, testSession, userAnswers, handleStartTest,
            testDifficulty, setTestDifficulty, timePerQuestion, setTimePerQuestion,
        };
        const score = testSession ? testSession.questions.reduce((correct, mcq, index) => (userAnswers[index] === mcq.answer ? correct + 1 : correct), 0) : 0;

        switch (currentPage) {
            case 'home': return html`<${HomePage} onFileSelect=${processPdfFile} navigateTo=${navigateTo} onResumeTest=${resumeTest} resumableTestState=${hasResumableTest} onDiscardTest=${clearSavedTest} />`;
            case 'pdfProcessor': return html`<${PdfProcessorPage} ...${pageProps} isImageBasedPdf=${isImageBasedPdf} isMcqModalOpen=${isMcqModalOpen} setIsMcqModalOpen=${setIsMcqModalOpen} isFullPaperMcqModalOpen=${isFullPaperMcqModalOpen} setIsFullPaperMcqModalOpen=${setIsFullPaperMcqModalOpen} />`;
            case 'mcqDisplay': return html`<${McqDisplayPage} mcqs=${mcqs} pdfFile=${pdfFile} onStartTest=${handleStartTest} onShareTest=${handleShareTest} onGeneratePdf=${handleGeneratePdf} isGeneratingPdf=${isGeneratingPdf || isLoading} questionBank=${questionBank} onSaveToBank=${updateAndSaveBank} showToast=${showToast} testDifficulty=${testDifficulty} onTestDifficultyChange=${setTestDifficulty} timePerQuestion=${timePerQuestion} onTimePerQuestionChange=${setTimePerQuestion} handleGenerateExplanation=${handleGenerateExplanation} extractedText=${extractedText} />`;
            case 'test':
                 const currentQuestion = testSession?.questions[currentTestQuestionIndex];
                 if (!testSession || !currentQuestion) return html`<div class="page-container"><p>Loading test...</p></div>`;
                 return html`<${TestPage} session=${testSession} currentQuestion=${currentQuestion} currentIndex=${currentTestQuestionIndex} setCurrentIndex=${setCurrentTestQuestionIndex} timeLeft=${timeLeft} userAnswers=${userAnswers} setUserAnswers=${setUserAnswers} onFinish=${handleFinishTest} onExit=${() => { if(confirm('Exit? Progress will be saved.')) navigateTo('home', true) }} />`;
            case 'testReview': return html`<${TestReviewPage} session=${testSession} setSession=${setTestSession} userAnswers=${userAnswers} score=${score} onRetake=${() => handleStartTest(testSession.questions, testSession.sourceName, testSession.sourceText)} onFinishReview=${() => navigateTo('home', true)} handleGenerateExplanation=${handleGenerateExplanation} />`;
            case 'questionBank': return html`<${QuestionBankPage} bank=${questionBank} onBankUpdate=${updateAndSaveBank} showToast=${showToast} onStartTest=${handleStartTest} onGeneratePdf=${handleGeneratePdf} isGeneratingPdf=${isGeneratingPdf || isLoading} handleGenerateExplanation=${handleGenerateExplanation} />`;
            case 'analytics': return html`<${AnalyticsPage} />`;
            default:
                reportError(new Error("Page not found"), { page: currentPage });
                return html`<div>Page not found</div>`;
        }
    }

    return html`
        <div className="app-container" data-page=${currentPage}>
            ${(isLoading || isGeneratingPdf) && html`<div className="global-loader"><div className="loader"></div><p>${loadingMessage}</p></div>`}
             <header>
                <div className="header-content" onClick=${() => navigateTo('home', true)} style="cursor: pointer;">
                    <h1>
                        <div class="header-logo-container">
                            <svg class="header-logo" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
                                <path class="logo-path" fill="none" stroke-width="3" d="M27,11C27,6,22,4,18,4S9,6,9,11s9,7,9,7S27,16,27,11z M9,25c0,5,5,7,9,7s9-2,9-7s-9-7-9-7S9,20,9,25z"></path>
                                <circle class="logo-spark" cx="18" cy="18" r="3"></circle>
                            </svg>
                        </div>
                        STUDY HUB
                    </h1>
                </div>
                 <div className="header-right-group">
                    <button onClick=${() => setIsApiKeyModalOpen(true)} className="theme-toggle-btn" title="API Key Settings" aria-label="API Key Settings">
                        ${Icons.cog}
                    </button>
                    <button onClick=${toggleTheme} className="theme-toggle-btn" aria-label="Toggle dark mode">
                        ${theme === 'light' ? '🌙' : '☀️'}
                    </button>
                </div>
            </header>
            
            ${toastMessage && html`<div className="toast-notification">${toastMessage}</div>`}
            ${error && html`<div className="error-message" style="white-space: pre-wrap;">${error}</div>`}

            <div className="page-transition-wrapper">${renderContent()}</div>
            
            <${BackToTopButton} isVisible=${isScrollButtonVisible} />
            ${pageHistory.length > 1 && currentPage !== 'test' && html`<${FloatingBackButton} onClick=${goBack} />`}
            ${forwardHistory.length > 0 && currentPage !== 'test' && html`<${FloatingForwardButton} onClick=${goForward} />`}
            ${currentPage !== 'home' && html`<${FloatingHomeButton} onClick=${() => navigateTo('home', true)} />`}
            <${ApiKeyModal} isOpen=${isApiKeyModalOpen} onClose=${() => setIsApiKeyModalOpen(false)} onSave=${onSaveApiKey} initialKey=${apiKey} />
            <footer class="app-footer">Developed by Anangjeet Singh Rathore</footer>
        </div>
    `;
};


// --- PAGE COMPONENTS ---

const HomePage = ({ onFileSelect, navigateTo, onResumeTest, resumableTestState, onDiscardTest }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        try {
            const history = JSON.parse(localStorage.getItem('testHistory') || '[]');
            const bank = JSON.parse(localStorage.getItem('questionBank') || '{"questions": []}');
            if (history.length > 0 || bank.questions.length > 0) {
                const lastTest = history[0];
                setStats({
                    lastScore: lastTest ? `${lastTest.score}/${lastTest.totalQuestions}` : 'N/A',
                    lastScorePercent: lastTest ? (lastTest.score / lastTest.totalQuestions) * 100 : 0,
                    questionCount: bank.questions.length
                });
            }
        } catch (e) {
             reportError(e, { function: 'HomePage.loadStats' });
        }
    }, [resumableTestState]); // Rerun if test is discarded to update stats potentially

    const handleFileChange = (e) => { const target = e.target; if (target.files?.[0]) onFileSelect(target.files[0]); };
    const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
    const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };
    const handleDrop = (e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer?.files?.[0]) onFileSelect(e.dataTransfer.files[0]); };

    return html`
        <div className="page-container page-home">
            <div className="home-header">
                <h2>Welcome to your Study Hub</h2>
                <p>Your integrated toolkit for focused learning and achievement.</p>
            </div>

             ${resumableTestState && html`
                <div className="resume-test-banner">
                    <p>You have an unfinished test from <strong>${resumableTestState.sourceName || 'a previous session'}</strong> (${resumableTestState.questions.length} questions).</p>
                    <div className="resume-actions">
                        <button className="resume-btn" onClick=${onResumeTest}>Resume Test</button>
                        <button className="discard-btn" onClick=${onDiscardTest}>Discard</button>
                    </div>
                </div>
            `}

            ${stats && html`
                <div class="quick-stats-container">
                    <h3>Quick Stats</h3>
                    <div class="stat-cards-grid home-stats">
                        <div class="stat-card"><h4>Last Score</h4><p>${stats.lastScore}</p></div>
                        <div class="stat-card"><h4>Questions Saved</h4><p>${stats.questionCount}</p></div>
                    </div>
                </div>
            `}

            <div className="home-cards">
                <label for="file-upload" className="home-card file-upload-card ${isDragging ? 'drag-over' : ''}" onDragOver=${handleDragOver} onDragLeave=${handleDragLeave} onDrop=${handleDrop}>
                    <input id="file-upload" type="file" onChange=${handleFileChange} accept="application/pdf" style=${{ display: 'none' }} />
                    ${Icons.fileText}
                    <h3>Start a New Session</h3>
                    <p>Upload a PDF to generate MCQs, summaries, and more.</p>
                </label>
                <div className="home-card" onClick=${() => navigateTo('questionBank')}>
                    ${Icons.book}
                    <h3>Practice Library</h3>
                    <p>Access your saved questions and build custom tests.</p>
                </div>
                <div className="home-card" onClick=${() => navigateTo('analytics')}>
                    ${Icons.analytics}
                    <h3>Track Your Progress</h3>
                    <p>Review test history and performance analytics.</p>
                </div>
            </div>
        </div>
    `;
};

const LazyPagePreview = ({ pdfDoc, pageNum, isSelected, onClick }) => {
    const [imageSrc, setImageSrc] = useState(null);
    const containerRef = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !imageSrc) {
                        // Render the page when it becomes visible
                        const renderPage = async () => {
                            try {
                                const page = await pdfDoc.getPage(pageNum);
                                const viewport = page.getViewport({ scale: 0.5 });
                                const canvas = document.createElement('canvas');
                                const context = canvas.getContext('2d');
                                canvas.height = viewport.height;
                                canvas.width = viewport.width;
                                if (context) {
                                    await page.render({ canvasContext: context, viewport }).promise;
                                    setImageSrc(canvas.toDataURL());
                                }
                            } catch (e) {
                                console.error(`Failed to render page ${pageNum}`, e);
                            }
                        };
                        renderPage();
                        observer.unobserve(containerRef.current); // Stop observing once rendered
                    }
                });
            },
            { rootMargin: '200px' } // Pre-render pages 200px before they enter the viewport
        );

        if (containerRef.current) {
            observer.observe(containerRef.current);
        }

        return () => {
            if (containerRef.current) {
                observer.unobserve(containerRef.current);
            }
        };
    }, [pdfDoc, pageNum, imageSrc]);

    return html`
        <div 
            ref=${containerRef}
            key=${pageNum} 
            class="page-item ${isSelected ? 'selected' : ''}" 
            onClick=${onClick}
        >
            ${imageSrc ? html`
                <img src=${imageSrc} alt="Page ${pageNum}" />
            ` : html`
                <div class="page-item-placeholder">
                    <div class="loader-small"></div>
                </div>
            `}
            <div class="page-number">${pageNum}</div>
            ${isSelected && html`<div class="checkmark">${Icons.check}</div>`}
        </div>
    `;
};


const PdfProcessorPage = ({ 
    pdfFile, pdfDoc, selectedPages, setSelectedPages, 
    pageInput, setPageInput, showToast, handleGenerateMcqs, 
    isImageBasedPdf, isMcqModalOpen, setIsMcqModalOpen,
    isFullPaperMcqModalOpen, setIsFullPaperMcqModalOpen
}) => {
    const PAGE_SELECTION_LIMIT = 10;
    
    if (!pdfDoc) {
      return html`<div class="page-container"><p>Loading document...</p></div>`;
    }

    const togglePage = (pageNumber) => {
        const newSelection = new Set(selectedPages);
        if (newSelection.has(pageNumber)) {
            newSelection.delete(pageNumber);
        } else if (newSelection.size < PAGE_SELECTION_LIMIT) {
            newSelection.add(pageNumber);
        } else {
            showToast(`You can select a maximum of ${PAGE_SELECTION_LIMIT} pages for on-demand generation.`);
        }
        setSelectedPages(newSelection);
    };

    const handlePageInputChange = (e) => {
        const inputVal = e.target.value;
        setPageInput(inputVal);
        const parsedPages = parsePageRange(inputVal, pdfDoc.numPages);
        if (parsedPages.size > PAGE_SELECTION_LIMIT) {
            showToast(`Input limited to ${PAGE_SELECTION_LIMIT} pages. Please shorten your selection.`);
        }
        const limitedPages = new Set(Array.from(parsedPages).slice(0, PAGE_SELECTION_LIMIT));
        setSelectedPages(limitedPages);
    };
    
    useEffect(() => {
        const pageString = Array.from(selectedPages).sort((a, b) => a - b).join(', ');
        if(pageString !== pageInput) {
            setPageInput(pageString);
        }
    }, [selectedPages]);


    const fabActions = [
        { label: 'Generate MCQs from Selection', icon: Icons.fileText, onClick: () => setIsMcqModalOpen(true), disabled: selectedPages.size === 0 },
        { label: 'Generate Full Paper Test', icon: Icons.book, onClick: () => setIsFullPaperMcqModalOpen(true), disabled: isImageBasedPdf }
    ];
    
    const pageCount = pdfDoc.numPages;

    return html`
        <div className="page-container page-pdf-processor">
            <h2 className="page-title">Document Processor</h2>
            <p className="page-subtitle">File: <strong>${pdfFile?.name}</strong>. Select up to ${PAGE_SELECTION_LIMIT} pages to generate materials.</p>
            ${isImageBasedPdf && html`<div class="warning-message" style="margin-bottom: 2rem;"><strong>Scanned Document Detected:</strong> This PDF appears to be image-based. A powerful AI model will be used for layout analysis and text extraction, which can be slower but more accurate than standard OCR. Full paper generation is disabled.</div>`}
            
            <div class="pdf-processor-layout">
                <aside class="pdf-processor-sidebar">
                    <div class="content-section">
                        <h4>Selection Control</h4>
                        <div class="form-group">
                            <label for="page-range-input">Enter pages or ranges (e.g., 1-3, 5)</label>
                             <input id="page-range-input" type="text" value=${pageInput} onInput=${handlePageInputChange} placeholder="Click pages or type here" />
                        </div>
                        <p>Selected pages: ${selectedPages.size} / ${PAGE_SELECTION_LIMIT}</p>
                        <p class="page-numbers-display">${Array.from(selectedPages).sort((a,b)=>a-b).join(', ') || 'None'}</p>
                        <button class="btn-secondary" style=${{width: '100%', marginTop: '1rem'}} onClick=${() => setSelectedPages(new Set())} disabled=${selectedPages.size === 0}>Clear Selection</button>
                    </div>
                </aside>
                <main class="pdf-processor-main">
                    <div class="page-grid">
                        ${Array.from({ length: pageCount }, (_, index) => {
                            const pageNum = index + 1;
                            return html`
                                <${LazyPagePreview}
                                    key=${pageNum}
                                    pdfDoc=${pdfDoc}
                                    pageNum=${pageNum}
                                    isSelected=${selectedPages.has(pageNum)}
                                    onClick=${() => togglePage(pageNum)}
                                />
                            `;
                        })}
                    </div>
                </main>
            </div>

            <${NumberInputModal} isOpen=${isMcqModalOpen} onClose=${() => setIsMcqModalOpen(false)} onSubmit=${(count) => handleGenerateMcqs(count, false)} title="Generate MCQs from Selection" label="How many MCQs to generate?" />
            <${NumberInputModal} isOpen=${isFullPaperMcqModalOpen} onClose=${() => setIsFullPaperMcqModalOpen(false)} onSubmit=${(count) => handleGenerateMcqs(count, true)} title="Generate Full Paper Test" label="How many questions for the test?" defaultValue=${50} />
            <${FloatingActions} actions=${fabActions} />
        </div>
    `;
};

const renderExplanationMarkdown = (markdown) => {
    if (!markdown) return '';
    
    // Process markdown into HTML elements
    const lines = markdown.split('\n');
    let html = '';
    let inList = false;

    for (const line of lines) {
        const trimmedLine = line.trim();
        if (trimmedLine.startsWith('* ')) {
            if (!inList) {
                html += '<ul>';
                inList = true;
            }
            html += `<li>${line.substring(line.indexOf('* ') + 2)}</li>`;
        } else {
            if (inList) {
                html += '</ul>';
                inList = false;
            }
            if (trimmedLine.length > 0) {
                html += `<p>${line}</p>`;
            } else {
                html += '<br/>'; // For spacing
            }
        }
    }

    if (inList) {
        html += '</ul>';
    }

    // Now, apply inline formatting to the whole block
    return html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
};

const McqCard = ({ mcq, index, mode = 'display', userAnswers = {}, onExplain, explanationState, isSelected, onSelect, onToggleFlag, onEdit, onDelete, onMove, onSave, primaryLanguage = 'en' }) => {
    const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
    const [isExplanationVisible, setIsExplanationVisible] = useState(false);
    const { explanation, isLoading } = explanationState || {};

    const isPrimaryHi = primaryLanguage === 'hi';
    
    const hindiLetters = ['अ', 'ब', 'स', 'द'];
    const isCorrect = userAnswers[index] === mcq.answer;

    const primaryQuestion = isPrimaryHi ? mcq.question_hi : mcq.question_en;
    const secondaryQuestion = isPrimaryHi ? mcq.question_en : mcq.question_hi;
    
    const handleExplainClick = () => {
        setIsExplanationVisible(prev => !prev);
        if (!isExplanationVisible && !explanation) { // Fetch only if not already visible and not fetched
            onExplain();
        }
    };
    
    return html`
        <div className="mcq-card ${mode === 'review' ? (isCorrect ? 'review-correct' : 'review-incorrect') : ''} ${isSelected ? 'selected-for-bulk' : ''}">
            <div className="mcq-header">
                <div className="mcq-header-left">
                    ${onSelect && html`<input type="checkbox" class="selection-checkbox" checked=${isSelected} onChange=${onSelect} title="Select question"/>`}
                    <span class="question-number-badge">Q.${index + 1}</span>
                    <span class="mcq-tag topic-tag">${mcq.topic}</span>
                    <span class="mcq-tag difficulty-tag difficulty-${mcq.difficulty?.toLowerCase()}">${mcq.difficulty}</span>
                </div>
                <div className="mcq-actions">
                    ${onToggleFlag && html`<button onClick=${onToggleFlag} class="mcq-action-btn ${mcq.isFlagged ? 'flagged' : ''}" title="Flag Question">${Icons.flag}</button>`}
                    ${onEdit && html`<button onClick=${onEdit} class="mcq-action-btn" title="Edit Question">${Icons.edit}</button>`}
                    ${onSave && html`<button onClick=${onSave} class="mcq-action-btn" title="Save to Library">${Icons.save}</button>`}
                    ${onMove && html`<button onClick=${onMove} class="mcq-action-btn" title="Move to Folder">${Icons.move}</button>`}
                    ${onDelete && html`<button onClick=${onDelete} class="mcq-action-btn" title="Delete Question">${Icons.trash}</button>`}
                </div>
            </div>
            
            <p className="question-text">${primaryQuestion}</p>
            <p className="question-text question-text-hi">${secondaryQuestion}</p>

            <div className="options">
                ${mcq.options_en.map((opt_en, i) => {
                    const opt_hi = mcq.options_hi[i] || '';
                    const letter = String.fromCharCode(65 + i);

                    const primaryLetter = isPrimaryHi ? hindiLetters[i] : letter;
                    const primaryText = isPrimaryHi ? opt_hi : opt_en;
                    const secondaryLetter = isPrimaryHi ? letter : hindiLetters[i];
                    const secondaryText = isPrimaryHi ? opt_en : opt_hi;
                    
                    let optionClass = 'option';
                    if (mode === 'review') {
                        if (letter === mcq.answer) optionClass += ' correct';
                        if (letter === userAnswers[index] && !isCorrect) optionClass += ' incorrect';
                        if (letter === userAnswers[index]) optionClass += ' user-answer';
                    }
                    if (isAnswerRevealed && letter === mcq.answer) {
                        optionClass += ' correct-answer-revealed';
                    }
                    return html`
                        <div key=${i} className=${optionClass}>
                            <div className="option-letter">${primaryLetter}.</div>
                            <div className="option-content-bilingual">
                                <div className="option-text-container">
                                    <span className="option-text-primary">${primaryText}</span>
                                    <span className="option-text-secondary">${secondaryLetter}. ${secondaryText}</span>
                                </div>
                            </div>
                        </div>
                    `;
                })}
            </div>

            ${mode === 'review' && html`
                <div className="answer-section">
                    <strong>Correct Answer: ${mcq.answer}</strong>
                    <p style="margin: 0.5rem 0 0 0;">${mcq.options_en[mcq.answer.charCodeAt(0) - 65]}</p>
                </div>
            `}
            
            <div class="mcq-card-footer">
                ${(mode === 'display' || mode === 'bank') && html`
                    <button class="explanation-btn" onClick=${() => setIsAnswerRevealed(prev => !prev)}>
                        ${isAnswerRevealed ? 'Hide Answer' : 'Reveal Answer'}
                    </button>
                `}
                 ${onExplain && html`
                    <button onClick=${handleExplainClick} class="explanation-btn" disabled=${isLoading}>
                        ${isLoading ? html`<div class="loader-small"></div> Generating...` : isExplanationVisible ? 'Hide Explanation' : 'Show AI Explanation & Verification'}
                    </button>
                `}
            </div>

            ${isExplanationVisible && explanation && html`
                <div class="explanation-box">
                    <h4>Examiner's Note</h4>
                    <p><em>${mcq.examiner_note}</em></p>
                    <h4 style="margin-top: 1rem;">Tutor Explanation</h4>
                    <div dangerouslySetInnerHTML=${{ __html: renderExplanationMarkdown(explanation.text) }}></div>
                    ${explanation.page && explanation.page !== 'N/A' && html`<p><strong>Source Document Reference:</strong> ${explanation.page}</p>`}
                    ${explanation.sources?.length > 0 && html`
                        <div class="sources-list">
                            <h5>Verified with Web Sources:</h5>
                            <ul>${explanation.sources.map(s => html`<li><a href=${s.web?.uri} target="_blank" rel="noopener noreferrer">${s.web?.title || s.web?.uri}</a></li>`)}</ul>
                        </div>
                    `}
                </div>
            `}
        </div>
    `;
};

const McqDisplayPage = ({ mcqs, pdfFile, onStartTest, onShareTest, onGeneratePdf, isGeneratingPdf, questionBank, onSaveToBank, showToast, testDifficulty, onTestDifficultyChange, timePerQuestion, onTimePerQuestionChange, handleGenerateExplanation, extractedText }) => {
    const [explanations, setExplanations] = useState({});
    const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

    const handleFormatSelectAndGenerate = (format) => {
        onGeneratePdf(mcqs, pdfFile?.name || 'Practice Test', format);
    };

    const saveAllToBank = () => {
        const questionsToAdd = mcqs.map(mcq => ({
            ...mcq,
            id: `mcq_${Date.now()}_${Math.random()}`,
            folderId: 'default',
            isFlagged: false,
        }));
        const newBank = {
            ...questionBank,
            questions: [...questionBank.questions, ...questionsToAdd]
        };
        onSaveToBank(newBank);
        showToast(`${questionsToAdd.length} questions saved to General folder.`);
    };

    const fetchExplanation = async (index) => {
        if (explanations[index]?.explanation) return; // Don't re-fetch
        setExplanations(prev => ({ ...prev, [index]: { isLoading: true } }));
        const explanationData = await handleGenerateExplanation(mcqs[index], extractedText);
        setExplanations(prev => ({ ...prev, [index]: { isLoading: false, explanation: explanationData } }));
    };

    return html`
        <div className="page-container">
            <h2 className="page-title">Generated Questions</h2>
            <p className="page-subtitle">${mcqs.length} MCQs generated from ${pdfFile?.name || 'your document'}.</p>

            <div className="content-section" style="padding: 1rem;">
                <div className="bulk-actions">
                    <span>Ready to practice?</span>
                    <button onClick=${() => onStartTest(mcqs, pdfFile?.name, extractedText)} className="btn-primary">${Icons.play} Start Test</button>
                    <button onClick=${saveAllToBank} className="btn-secondary">${Icons.save} Save All to Library</button>
                    <button onClick=${onShareTest} className="btn-secondary">${Icons.share} Share Test</button>
                    <button onClick=${() => setIsPdfModalOpen(true)} className="btn-secondary" disabled=${isGeneratingPdf}>
                        ${isGeneratingPdf ? html`<div class="loader-small"></div> Generating...` : html`${Icons.download} Download as PDF`}
                    </button>
                </div>
            </div>

            <div className="mcq-list" style="margin-top: 2rem;">
                ${mcqs.map((mcq, index) => html`
                    <${McqCard}
                        key=${index}
                        mcq=${mcq}
                        index=${index}
                        mode="display"
                        onExplain=${() => fetchExplanation(index)}
                        explanationState=${explanations[index]}
                    />
                `)}
            </div>
            <${PdfFormatModal} isOpen=${isPdfModalOpen} onClose=${() => setIsPdfModalOpen(false)} onSubmit=${handleFormatSelectAndGenerate} />
        </div>
    `;
};

const TestPage = ({ session, currentQuestion, currentIndex, setCurrentIndex, timeLeft, userAnswers, setUserAnswers, onFinish, onExit }) => {
    if (!session || !currentQuestion) return html`<div className="page-container"><p>Loading test...</p></div>`;
    const formatTime = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    const handleSelectOption = (optionLetter) => setUserAnswers(prev => ({ ...prev, [currentIndex]: optionLetter }));
    const progress = ((currentIndex + 1) / session.questions.length) * 100;
    const hindiLetters = ['अ', 'ब', 'स', 'द'];

    return html`
        <div className="page-container page-test">
            <div class="test-progress-bar-container"><div class="test-progress-bar" style="width: ${progress}%"></div></div>
            <div className="test-header">
                <div className="progress">Question ${currentIndex + 1} of ${session.questions.length}</div>
                <div className="timer">${formatTime(timeLeft)}</div>
                <button onClick=${onExit} className="exit-test-btn">Exit Test</button>
            </div>
            <div className="test-main">
                <div className="test-question-card content-section">
                    <p class="question-text">${currentQuestion.question_en}</p>
                    <p class="question-text question-text-hi">${currentQuestion.question_hi}</p>
                    <div class="test-options">
                        ${currentQuestion.options_en.map((option, i) => {
                            const optionLetter = String.fromCharCode(65 + i);
                            const isSelected = userAnswers[currentIndex] === optionLetter;
                            return html`
                                <label key=${i} class="test-option ${isSelected ? 'selected' : ''}">
                                    <input type="radio" name="option" value=${optionLetter} checked=${isSelected} onChange=${() => handleSelectOption(optionLetter)} />
                                    <div class="option-content-bilingual">
                                        <span class="option-letter">${optionLetter}.</span>
                                        <div class="option-text-container">
                                            <span class="option-text-primary">${option}</span>
                                            <span class="option-text-secondary">${hindiLetters[i]}. ${currentQuestion.options_hi[i]}</span>
                                        </div>
                                    </div>
                                </label>
                            `;
                        })}
                    </div>
                </div>
            </div>
            <div className="test-footer">
                <button onClick=${() => setCurrentIndex(p => Math.max(0, p - 1))} disabled=${currentIndex === 0} class="btn-secondary">Previous</button>
                <div class="test-footer-right">
                    ${currentIndex < session.questions.length - 1 && html`<button onClick=${() => setCurrentIndex(p => Math.min(session.questions.length - 1, p + 1))} class="btn-primary">Next</button>`}
                    <button onClick=${onFinish} class="btn-primary finish-btn">Finish Test</button>
                </div>
            </div>
        </div>
    `;
};

const TestReviewPage = ({ session, userAnswers, score, onRetake, onFinishReview, handleGenerateExplanation }) => {
    const [explanations, setExplanations] = useState({});

    if (!session) return html`<div class="page-container"><p>No test session to review.</p></div>`;

    const fetchExplanation = async (index) => {
        if (explanations[index]?.explanation) return;
        setExplanations(prev => ({ ...prev, [index]: { isLoading: true } }));
        const explanationData = await handleGenerateExplanation(session.questions[index], session.sourceText);
        setExplanations(prev => ({ ...prev, [index]: { isLoading: false, explanation: explanationData } }));
    };

    return html`
        <div className="page-container page-test-review">
            <div className="review-header">
                <h2>Test Complete!</h2>
                <p className="page-subtitle">You completed the test: <strong>${session.sourceName}</strong></p>
                <p className="final-score">${score} / ${session.questions.length}</p>
                <div className="review-actions">
                    <button onClick=${onRetake} className="btn-primary">Retake Test</button>
                    <button onClick=${onFinishReview} className="btn-secondary">Back to Home</button>
                </div>
            </div>
            <div className="mcq-list">
                ${session.questions.map((mcq, index) => html`
                    <${McqCard} 
                        key=${mcq.id || index}
                        mcq=${mcq}
                        index=${index}
                        mode="review"
                        userAnswers=${userAnswers}
                        onExplain=${() => fetchExplanation(index)}
                        explanationState=${explanations[index]}
                        primaryLanguage="hi"
                    />
                `)}
            </div>
        </div>
    `;
};

const QuestionBankPage = ({ bank, onBankUpdate, showToast, onStartTest, onGeneratePdf, isGeneratingPdf, handleGenerateExplanation }) => {
    const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'flagged', or folderId
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedQIds, setSelectedQIds] = useState(new Set());
    const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
    const [isMoveDropdownOpen, setIsMoveDropdownOpen] = useState(false);
    const [editingMcq, setEditingMcq] = useState(null);
    const [explanations, setExplanations] = useState({});
    const moveButtonRef = useRef(null);
    const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

    const filteredQuestions = useMemo(() => {
        let questions = bank.questions;
        if (activeFilter === 'flagged') {
            questions = questions.filter(q => q.isFlagged);
        } else if (activeFilter !== 'all') {
            questions = questions.filter(q => q.folderId === activeFilter);
        }
        if (searchTerm) {
            const lowerSearchTerm = searchTerm.toLowerCase();
            questions = questions.filter(q => 
                (q.question_en && q.question_en.toLowerCase().includes(lowerSearchTerm)) ||
                (q.topic && q.topic.toLowerCase().includes(lowerSearchTerm))
            );
        }
        return questions;
    }, [bank.questions, activeFilter, searchTerm]);

    const allVisibleSelected = useMemo(() => {
        if (filteredQuestions.length === 0) return false;
        return filteredQuestions.every(q => selectedQIds.has(q.id));
    }, [filteredQuestions, selectedQIds]);

    const handleSelectQuestion = (id) => {
        const newSelection = new Set(selectedQIds);
        if (newSelection.has(id)) newSelection.delete(id);
        else newSelection.add(id);
        setSelectedQIds(newSelection);
    };
    
    const handleSelectAll = () => {
        const visibleIds = new Set(filteredQuestions.map(q => q.id));
        if (allVisibleSelected) {
            // If all are selected, deselect them
            const newSelection = new Set(selectedQIds);
            visibleIds.forEach(id => newSelection.delete(id));
            setSelectedQIds(newSelection);
        } else {
            // Otherwise, select them all (add to existing selection)
            setSelectedQIds(new Set([...selectedQIds, ...visibleIds]));
        }
    };

    const handleCreateFolder = (name) => {
        const newFolder = { id: `folder_${Date.now()}`, name };
        onBankUpdate({ ...bank, folders: [...bank.folders, newFolder] });
        showToast(`Folder "${name}" created.`);
    };


    const handleDeleteSelected = () => {
        if (confirm(`Are you sure you want to delete ${selectedQIds.size} selected questions?`)) {
            const newBank = { ...bank, questions: bank.questions.filter(q => !selectedQIds.has(q.id)) };
            onBankUpdate(newBank);
            setSelectedQIds(new Set());
            showToast(`${selectedQIds.size} questions deleted.`);
        }
    };

    const handleMoveSelected = (folderId) => {
        const newQuestions = bank.questions.map(q => 
            selectedQIds.has(q.id) ? { ...q, folderId: folderId } : q
        );
        onBankUpdate({ ...bank, questions: newQuestions });
        showToast(`${selectedQIds.size} questions moved.`);
        setSelectedQIds(new Set());
        setIsMoveDropdownOpen(false);
    };
    
    const handleSaveEdit = (updatedMcq) => {
        const newQuestions = bank.questions.map(q => q.id === updatedMcq.id ? updatedMcq : q);
        onBankUpdate({ ...bank, questions: newQuestions });
        setEditingMcq(null);
        showToast("Question updated successfully.");
    };

    const fetchExplanation = async (mcq) => {
        if (explanations[mcq.id]?.explanation) return;
        setExplanations(prev => ({ ...prev, [mcq.id]: { isLoading: true } }));
        const explanationData = await handleGenerateExplanation(mcq, ''); // No source text from bank
        setExplanations(prev => ({ ...prev, [mcq.id]: { isLoading: false, explanation: explanationData } }));
    };
    
    const handleDeleteSingle = (id) => {
        if (confirm("Are you sure you want to delete this question?")) {
            onBankUpdate({ ...bank, questions: bank.questions.filter(q => q.id !== id) });
            showToast("Question deleted.");
        }
    };
    
    const handleToggleFlag = (id) => {
        const newQuestions = bank.questions.map(q => q.id === id ? {...q, isFlagged: !q.isFlagged} : q);
        onBankUpdate({...bank, questions: newQuestions});
    };

    const handleStartTestFromSelection = () => {
        const questionsToTest = bank.questions.filter(q => selectedQIds.has(q.id));
        onStartTest(questionsToTest, 'Custom Test from Library');
    };

    const handleGeneratePdfFromSelection = (format) => {
        const questionsToPrint = bank.questions.filter(q => selectedQIds.has(q.id));
        onGeneratePdf(questionsToPrint, 'Custom Test from Library', format);
    };


    return html`
        <div className="page-container page-question-bank">
            <div class="question-bank-layout">
                <aside class="qb-sidebar">
                    <div class="content-section" style="padding:1.5rem">
                        <h4 style="margin-top:0">Filters</h4>
                        <ul class="qb-filter-list">
                            <li class=${activeFilter === 'all' ? 'active' : ''} onClick=${() => setActiveFilter('all')}>${Icons.archive} All Questions <span class="folder-count">${bank.questions.length}</span></li>
                            <li class=${activeFilter === 'flagged' ? 'active' : ''} onClick=${() => setActiveFilter('flagged')}>${Icons.flag} Flagged <span class="folder-count">${bank.questions.filter(q=>q.isFlagged).length}</span></li>
                        </ul>
                        <h4 class="qb-sidebar-header">Folders</h4>
                        <ul class="qb-folder-list">
                            ${bank.folders.map(folder => html`
                                <li key=${folder.id} class=${activeFilter === folder.id ? 'active' : ''} onClick=${() => setActiveFilter(folder.id)}>
                                    <span class="folder-name">${Icons.folder} ${folder.name}</span>
                                    <span class="folder-count">${bank.questions.filter(q => q.folderId === folder.id).length}</span>
                                </li>
                            `)}
                        </ul>
                        <button class="btn-secondary qb-add-folder-btn" onClick=${() => setIsFolderModalOpen(true)}>${Icons.add} New Folder</button>
                    </div>
                </aside>

                <main class="qb-main">
                    <div class="qb-main-header">
                        <div class="qb-search-bar">
                             <input type="search" placeholder="Search questions or topics..." value=${searchTerm} onInput=${e => setSearchTerm(e.target.value)} />
                        </div>
                    </div>
                    
                    ${filteredQuestions.length > 0 && html`
                        <div class="bulk-actions">
                             <button class="btn-secondary" onClick=${handleSelectAll}>
                                ${allVisibleSelected ? 'Deselect All' : 'Select All'}
                            </button>
                            <span style="border-left: 1px solid var(--border-color); padding-left: 1rem; margin-left: 0.5rem;">
                                ${selectedQIds.size} selected
                            </span>
                            <div class="move-action-container" ref=${moveButtonRef}>
                                <button class="btn-secondary" onClick=${() => setIsMoveDropdownOpen(p => !p)} disabled=${selectedQIds.size === 0}>${Icons.move} Move</button>
                                ${isMoveDropdownOpen && html`
                                    <div class="move-dropdown">
                                        ${bank.folders.map(f => html`<div onClick=${() => handleMoveSelected(f.id)}>${f.name}</div>`)}
                                    </div>
                                `}
                            </div>
                            <button class="btn-secondary" onClick=${handleDeleteSelected} disabled=${selectedQIds.size === 0}>${Icons.trash} Delete</button>
                            <button class="btn-primary" onClick=${handleStartTestFromSelection} disabled=${selectedQIds.size === 0}>${Icons.play} Start Test</button>
                            <button class="btn-secondary" onClick=${() => setIsPdfModalOpen(true)} disabled=${isGeneratingPdf || selectedQIds.size === 0}>
                                ${isGeneratingPdf && selectedQIds.size > 0 ? html`<div class="loader-small"></div>` : Icons.download} PDF
                            </button>
                        </div>
                    `}

                    ${filteredQuestions.length > 0 ? html`
                        <div class="mcq-list">
                            ${filteredQuestions.map((mcq, index) => html`
                                <${McqCard}
                                    key=${mcq.id} mcq=${mcq} index=${index} mode="bank"
                                    isSelected=${selectedQIds.has(mcq.id)}
                                    onSelect=${() => handleSelectQuestion(mcq.id)}
                                    onToggleFlag=${() => handleToggleFlag(mcq.id)}
                                    onEdit=${() => setEditingMcq(mcq)}
                                    onDelete=${() => handleDeleteSingle(mcq.id)}
                                    onExplain=${() => fetchExplanation(mcq)}
                                    explanationState=${explanations[mcq.id]}
                                />
                            `)}
                        </div>
                    ` : html`
                        <div class="no-data-card" style="margin-top: 2rem;">
                            ${Icons.search}
                            <h2>No Questions Found</h2>
                            <p>${searchTerm ? 'Try adjusting your search term.' : 'Generate or save some questions to get started.'}</p>
                        </div>
                    `}
                </main>
            </div>
            <${FolderModal} isOpen=${isFolderModalOpen} onClose=${() => setIsFolderModalOpen(false)} onSubmit=${handleCreateFolder} />
            <${McqEditModal} isOpen=${!!editingMcq} onClose=${() => setEditingMcq(null)} mcq=${editingMcq} onSave=${handleSaveEdit} />
            <${PdfFormatModal} isOpen=${isPdfModalOpen} onClose=${() => setIsPdfModalOpen(false)} onSubmit=${handleGeneratePdfFromSelection} />
        </div>
    `;
};


const AnalyticsPage = () => {
    const trendsCanvasRef = useRef(null);
    const difficultyCanvasRef = useRef(null);
    const [history, setHistory] = useState([]);

    useEffect(() => {
        try {
            const storedHistory = localStorage.getItem('testHistory');
            setHistory(storedHistory ? JSON.parse(storedHistory) : []);
        } catch (e) {
            reportError(e, { function: 'AnalyticsPage.loadHistory' });
        }
    }, []);

    const analyticsData = useMemo(() => {
        if (history.length === 0) return null;

        let totalCorrect = 0;
        let totalAttempted = 0;
        let totalTime = 0;
        const difficultyCounts = { Easy: 0, Medium: 0, Hard: 0 };
        const topicData = {};

        history.forEach(test => {
            totalCorrect += test.score;
            totalAttempted += test.totalQuestions;
            totalTime += test.timeTaken;

            test.mcqs.forEach((mcq, index) => {
                const isCorrect = test.userAnswers[index] === mcq.answer;
                difficultyCounts[mcq.difficulty] = (difficultyCounts[mcq.difficulty] || 0) + 1;
                
                const topic = mcq.topic || 'Uncategorized';
                if (!topicData[topic]) {
                    topicData[topic] = { correct: 0, total: 0 };
                }
                topicData[topic].total++;
                if (isCorrect) topicData[topic].correct++;
            });
        });

        const topicBreakdown = Object.entries(topicData).map(([name, data]) => ({
            name, ...data, accuracy: data.total > 0 ? (data.correct / data.total) * 100 : 0
        })).sort((a,b) => b.total - a.total);

        const trends = history.slice(0, 10).reverse().map(test => ({
            date: new Date(test.date).toLocaleDateString(),
            accuracy: (test.score / test.totalQuestions) * 100
        }));

        return {
            stats: {
                totalTests: history.length,
                avgAccuracy: totalAttempted > 0 ? (totalCorrect / totalAttempted) * 100 : 0,
                avgTimePerQ: totalAttempted > 0 ? totalTime / totalAttempted : 0,
            },
            trends,
            difficulty: difficultyCounts,
            topicBreakdown,
        };
    }, [history]);

    useEffect(() => {
        if (!analyticsData) return;
        let trendsChart, difficultyChart;

        const createCharts = async () => {
            const Chart = await loadChartJs();
            const theme = document.body.getAttribute('data-theme');
            const textColor = theme === 'dark' ? '#F9FAFB' : '#1A202C';
            const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
            
            // Trends Chart
            if (trendsCanvasRef.current && analyticsData.trends.length > 0) {
                const trendsCtx = trendsCanvasRef.current.getContext('2d');
                trendsChart = new Chart(trendsCtx, {
                    type: 'line',
                    data: {
                        labels: analyticsData.trends.map(t => t.date),
                        datasets: [{
                            label: 'Accuracy %',
                            data: analyticsData.trends.map(t => t.accuracy),
                            borderColor: 'rgba(59, 130, 246, 1)',
                            backgroundColor: 'rgba(59, 130, 246, 0.1)',
                            fill: true,
                            tension: 0.3,
                        }]
                    },
                    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: textColor } } }, scales: { y: { beginAtZero: true, max: 100, ticks: { color: textColor }, grid: { color: gridColor } }, x: { ticks: { color: textColor }, grid: { color: gridColor } } } }
                });
            }

            // Difficulty Chart
            if (difficultyCanvasRef.current) {
                const difficultyCtx = difficultyCanvasRef.current.getContext('2d');
                difficultyChart = new Chart(difficultyCtx, {
                    type: 'doughnut',
                    data: {
                        labels: ['Easy', 'Medium', 'Hard'],
                        datasets: [{
                            label: 'Questions by Difficulty',
                            data: [analyticsData.difficulty.Easy, analyticsData.difficulty.Medium, analyticsData.difficulty.Hard],
                            backgroundColor: ['rgba(16, 185, 129, 0.7)', 'rgba(245, 158, 11, 0.7)', 'rgba(239, 68, 68, 0.7)'],
                            borderColor: ['#10B981', '#F59E0B', '#EF4444'],
                        }]
                    },
                    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top', labels: { color: textColor } } } }
                });
            }
        };
        
        createCharts();

        return () => {
            if (trendsChart) trendsChart.destroy();
            if (difficultyChart) difficultyChart.destroy();
        };
    }, [analyticsData]);

    if (!analyticsData) {
        return html`
            <div class="page-container">
                <div class="no-data-card">
                    ${Icons.analytics}
                    <h2>No Analytics Data</h2>
                    <p>Complete a test to start tracking your performance.</p>
                </div>
            </div>`;
    }

    const clearHistory = () => {
        if (confirm("Are you sure you want to delete all test history? This cannot be undone.")) {
            localStorage.removeItem('testHistory');
            setHistory([]);
        }
    }

    return html`
        <div class="page-container analytics-dashboard">
            <div class="dashboard-header">
                <div>
                    <h2 class="page-title">Performance Analytics</h2>
                    <p class="page-subtitle">Review your progress and identify areas for improvement.</p>
                </div>
                <button class="btn-secondary" onClick=${clearHistory}>${Icons.trash} Clear All History</button>
            </div>

            <div class="stat-cards-grid">
                <div class="stat-card"><h4>Total Tests Taken</h4><p>${analyticsData.stats.totalTests}</p></div>
                <div class="stat-card"><h4>Average Accuracy</h4><p>${analyticsData.stats.avgAccuracy.toFixed(1)}%</p></div>
                <div class="stat-card"><h4>Avg. Time / Question</h4><p>${analyticsData.stats.avgTimePerQ.toFixed(1)}s</p></div>
            </div>

            <div class="charts-grid">
                <div class="chart-container">
                    <h3>Accuracy Trend (Last 10 Tests)</h3>
                    <div class="chart-wrapper"><canvas ref=${trendsCanvasRef}></canvas></div>
                </div>
                <div class="chart-container">
                    <h3>Difficulty Breakdown</h3>
                    <div class="chart-wrapper"><canvas ref=${difficultyCanvasRef}></canvas></div>
                </div>
            </div>

            <div class="topic-breakdown content-section">
                <h3>Topic Performance</h3>
                <div class="topic-table-container">
                    <table>
                        <thead><tr><th>Topic</th><th>Accuracy</th><th>Correct / Total</th></tr></thead>
                        <tbody>
                            ${analyticsData.topicBreakdown.map(topic => html`
                                <tr>
                                    <td>${topic.name}</td>
                                    <td>
                                        <div class="accuracy-bar-container">
                                            <div class="accuracy-bar" style="width: ${topic.accuracy}%"></div>
                                            <span>${topic.accuracy.toFixed(0)}%</span>
                                        </div>
                                    </td>
                                    <td>${topic.correct} / ${topic.total}</td>
                                </tr>
                            `)}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
};

render(html`<${App} />`, document.getElementById('root'));