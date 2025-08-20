

const express = require('express');
const puppeteer = require('puppeteer');
const cors = require('cors');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');

const app = express();
const port = 3001;

// --- MIDDLEWARE ---
app.use(cors()); 
app.use(express.json({ limit: '50mb' }));

// --- HELPER FUNCTIONS ---

/**
 * A simple HTML escaper to prevent injection issues in the template.
 * @param {string} unsafe - The string to escape.
 * @returns {string} The escaped string.
 */
const escapeHtml = (unsafe) => {
    if (typeof unsafe !== 'string') return '';
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
};

/**
 * Generates the complete HTML content for the PDF based on provided examples.
 * @param {object} data - The data object from the client.
 * @returns {string} A complete HTML string for Puppeteer to render.
 */
const getHtmlForPdf = (data) => {
    const { questions, title, format } = data;

    const fontPath = path.join(__dirname, 'fonts', 'NotoSansDevanagari-Regular.ttf');
    const fontUrl = `file://${fontPath.replace(/\\/g, '/')}`;
    
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
    const hindiLetters = ['अ', 'ब', 'स', 'द'];

    const questionsHtml = questions.map((q, index) => {
        const question_en = escapeHtml(q.question_en);
        const question_hi = escapeHtml(q.question_hi);
        const options_en_html = (q.options_en || []).map((opt, i) =>
            `<div class="option"><span class="option-letter">${String.fromCharCode(65 + i)}.</span><span>${escapeHtml(opt)}</span></div>`
        ).join('');

        const options_hi_html = (q.options_hi || []).map((opt, i) =>
            `<div class="option hi"><span class="option-letter">${hindiLetters[i]}.</span><span>${escapeHtml(opt)}</span></div>`
        ).join('');

        if (format === 'bilingual') {
            return `
                <div class="mcq-card bilingual-card">
                    <div class="question-column hi">
                        <div class="question-header">
                            <span class="question-number">${index + 1}. ${question_hi}</span>
                        </div>
                        <div class="options-container">${options_hi_html}</div>
                    </div>
                    <div class="question-column">
                        <div class="question-header">
                            <span class="question-number">${index + 1}. ${question_en}</span>
                        </div>
                        <div class="options-container">${options_en_html}</div>
                    </div>
                </div>
            `;
        } else { // english format
            return `
                <div class="mcq-card">
                    <div class="question-header">
                        <span class="question-number">${index + 1}. ${question_en}</span>
                    </div>
                    <div class="options-container">${options_en_html}</div>
                </div>
            `;
        }
    }).join('');

    const finalQuestionsHtml = format === 'english'
        ? `<div class="english-container">${questionsHtml}</div>`
        : questionsHtml;

    const omrSheetHtml = `
        <div class="omr-sheet-page new-page">
            <div class="page-header">
                <h1>OMR Answer Sheet</h1>
            </div>
            <div class="omr-grid">
                ${questions.map((_, index) => `
                    <div class="omr-row">
                        <div class="omr-q-number">${index + 1}.</div>
                        <div class="omr-bubble">A</div>
                        <div class="omr-bubble">B</div>
                        <div class="omr-bubble">C</div>
                        <div class="omr-bubble">D</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    const answerKeyHtml = `
        <div class="answer-key-page new-page">
            <div class="page-header">
                 <h1>Answer Key</h1>
            </div>
            <div class="answer-key-grid">
                ${questions.map((q, index) => `
                    <div class="answer-key-item">${index + 1}. (${escapeHtml(q.answer)})</div>
                `).join('')}
            </div>
        </div>
    `;

    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>${escapeHtml(title)}</title>
            <style>
                @font-face {
                    font-family: 'Noto Sans Devanagari';
                    src: url('${fontUrl}') format('truetype');
                }
                body {
                    font-family: Arial, sans-serif;
                    font-size: 10pt;
                    line-height: 1.5;
                    color: #000;
                    margin: 0;
                }
                .new-page { page-break-before: always; }
                .main-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding-bottom: 8px;
                    margin-bottom: 20px;
                    border-bottom: 1px solid #000;
                }
                .main-header span { font-size: 11pt; }
                .main-header .center { font-weight: bold; }
                .hi { font-family: 'Noto Sans Devanagari', sans-serif; }
                
                .mcq-card { break-inside: avoid; margin-bottom: 16px; }

                /* English 2-Column Layout */
                .english-container { column-count: 2; column-gap: 20px; }

                /* Bilingual 2-Column Layout */
                .bilingual-card {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 16px;
                }

                .question-header { margin-bottom: 8px; }
                .question-number { font-weight: normal; }
                .options-container { display: flex; flex-direction: column; gap: 4px; padding-left: 20px; }
                .option { display: flex; gap: 6px; }
                
                /* OMR & Answer Key */
                .page-header { text-align: center; margin-bottom: 24px; }
                .page-header h1 { font-size: 16pt; margin: 0; }
                .omr-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px 16px; }
                .omr-row { display: flex; align-items: center; gap: 8px; break-inside: avoid; }
                .omr-q-number { font-weight: normal; width: 30px; text-align: right; }
                .omr-bubble { height: 18px; width: 18px; border: 1px solid #000; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 8pt; }
                
                .answer-key-grid { display: grid; grid-template-columns: repeat(15, 1fr); gap: 8px; }
                .answer-key-item { break-inside: avoid; font-size: 9pt; }
            </style>
        </head>
        <body>
            <div class="main-header">
                <span>TEST YOURSELF - Question Bank</span>
                <span class="center">${escapeHtml(title)}</span>
                <span>${today}</span>
            </div>
            ${finalQuestionsHtml}
            ${omrSheetHtml}
            ${answerKeyHtml}
        </body>
        </html>
    `;
};


// --- API ENDPOINT ---
app.post('/generate-pdf', async (req, res) => {
    console.log("Received request to generate PDF...");
    let browser;
    try {
        const { questions, title = 'Practice Test', format = 'bilingual' } = req.body;

        if (!questions || !Array.isArray(questions) || questions.length === 0) {
            console.error("Validation Error: No questions provided.");
            return res.status(400).json({ error: 'No questions provided' });
        }

        console.log(`Generating PDF for "${title}" with ${questions.length} questions. Format: ${format}`);
        
        browser = await puppeteer.launch({
            headless: "new",
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();

        console.log("Generating HTML content...");
        const htmlContent = getHtmlForPdf({ questions, title, format });

        console.log("Setting page content in Puppeteer...");
        await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

        console.log("Generating PDF buffer...");
        const pdfBuffer = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: { top: '0.5in', right: '0.5in', bottom: '0.5in', left: '0.5in' },
            footerTemplate: `<div style="font-size: 8pt; text-align: right; width: 100%; padding-right: 0.5in;">Page: <span class="pageNumber"></span></div>`,
            displayHeaderFooter: true
        });

        console.log("PDF generated successfully. Sending response.");
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${title.replace(/[^\w]/g, '_')}.pdf"`);
        res.send(pdfBuffer);

    } catch (error) {
        console.error('FATAL Error generating PDF:', error);
        res.status(500).json({ error: 'Failed to generate PDF on the server.', details: error.message });
    } finally {
        if (browser) {
            await browser.close();
            console.log("Puppeteer browser instance closed.");
        }
    }
});

// --- NEW STREAMING ENDPOINT ---
app.post('/generate-questions-stream', async (req, res) => {
    console.log("SSE connection initiated for question generation.");
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    try {
        const { prompt, apiKey } = req.body;

        if (!prompt || !apiKey) {
            throw new Error("Prompt and API Key are required.");
        }

        console.log("Attempting to generate content from Gemini API with resilient parser...");
        const ai = new GoogleGenAI({ apiKey });

        const stream = await ai.models.generateContentStream({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
            },
        });

        let jsonBuffer = '';
        console.log("Successfully connected to Gemini stream. Waiting for data...");

        for await (const chunk of stream) {
            const rawChunkText = chunk.text;

            if (rawChunkText) {
                console.log("Received raw data chunk from AI:", rawChunkText);
            }

            jsonBuffer += rawChunkText;

            // Process buffer to find and emit complete JSON objects
            while (true) {
                const startIndex = jsonBuffer.indexOf('{');
                if (startIndex === -1) {
                    // No start of a JSON object found, wait for more data.
                    break;
                }

                // We have a start, now find the matching end brace.
                let openBraces = 0;
                let endIndex = -1;
                for (let i = startIndex; i < jsonBuffer.length; i++) {
                    if (jsonBuffer[i] === '{') {
                        openBraces++;
                    } else if (jsonBuffer[i] === '}') {
                        openBraces--;
                    }
                    if (openBraces === 0) {
                        endIndex = i;
                        break;
                    }
                }
                
                // If we found a complete, brace-matched object
                if (endIndex !== -1) {
                    const potentialJson = jsonBuffer.substring(startIndex, endIndex + 1);
                    try {
                        // Validate if the brace-matched string is valid JSON
                        const jsonData = JSON.parse(potentialJson);
                        res.write(`data: ${JSON.stringify(jsonData)}\n\n`);
                        console.log('Sent valid JSON object to client.');
                        
                        // IMPORTANT: remove the processed part from the buffer
                        jsonBuffer = jsonBuffer.substring(endIndex + 1);
                    } catch (e) {
                        // The string between { and } was not valid JSON.
                        // This indicates a malformed response from the AI.
                        // Discard the invalid segment to avoid an infinite loop.
                        console.warn('Found a brace-matched string that is not valid JSON. Discarding invalid segment:', potentialJson);
                        jsonBuffer = jsonBuffer.substring(endIndex + 1);
                    }
                } else {
                    // We have an open object, but it's not closed yet.
                    // Break the loop and wait for more data.
                    break;
                }
            }
        }
        
        console.log("Gemini stream finished.");
        
    } catch (error) {
        // This will catch errors from the API call itself (e.g., auth, billing)
        console.error(">>> FATAL ERROR during Gemini stream generation <<<");
        console.error(error);
        res.write(`event: error\ndata: ${JSON.stringify({ 
            message: "An error occurred on the server while communicating with the AI. Check server logs for details.",
            error: error.message
        })}\n\n`);
    } finally {
        res.end();
        console.log("SSE connection closed.");
    }
});

app.listen(port, () => {
    console.log(`PDF generation microservice is running on http://localhost:${port}`);
});