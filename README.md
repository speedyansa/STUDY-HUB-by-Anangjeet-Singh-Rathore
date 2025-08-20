# Study Hub - AI-Powered Learning Toolkit

Study Hub is a modern, offline-first, AI-powered study application designed for students preparing for competitive exams. It leverages the Google Gemini API to generate bilingual (English/Hindi) practice questions from user-provided PDF documents and offers a comprehensive suite of tools for practice, testing, and performance analysis.

This project uses a dual-environment setup:
1.  **Client (Frontend):** A sophisticated single-page application built with Preact and HTM, running entirely in the user's browser. It handles all user interactions, state management, and data persistence via `localStorage`.
2.  **Server (Backend):** A lightweight Node.js/Express microservice whose sole responsibility is to generate high-quality, professional-grade PDFs from question data sent by the client.

## Features

-   **Secure API Key Management:** User's Gemini API key is stored securely in `localStorage` and never leaves the browser.
-   **Offline Capability:** The entire question bank, test history, and in-progress tests are persisted locally.
-   **Advanced PDF Processing:** Extracts text from standard PDFs. For scanned (image-based) documents, it uses a powerful multimodal AI model (`gemini-2.5-pro`) to perform intelligent layout analysis and text extraction, preserving structure like tables and lists.
-   **AI-Powered MCQ Generation:** Uses `gemini-2.5-flash` to create challenging, bilingual MCQs with detailed metadata.
-   **Full-Fledged Test Environment:** Timed tests, progress resumption, detailed reviews, and AI-powered explanations.
-   **Practice Library:** A complete question bank with folder organization, search, editing, and bulk actions.
-   **Analytics Dashboard:** Visualizes test performance with charts and detailed topic breakdowns.
-   **Server-Side PDF Export:** Generates professional PDFs with questions, a printable OMR sheet, and an answer key.

## Project Architecture

The application is intentionally designed to be client-dominant. The frontend is a complete, standalone application that could be hosted on any static web server. The backend is a stateless microservice that only performs the CPU-intensive task of PDF generation using Puppeteer (a headless browser), which is difficult and inefficient to do on the client.

-   **Frontend:** `index.html`, `index.css`, `index.js`
-   **Backend:** `server.js`, `package.json`

---

## Getting Started

Follow these instructions to get the development environment up and running on your local machine.

### Prerequisites

-   [Node.js](https://nodejs.org/) (v18 or later) and npm
-   A modern web browser (like Chrome, Firefox, or Edge)
-   A Google Gemini API Key. You can get one from [Google AI Studio](https://aistudio.google.com/app/apikey).

### 1. Backend Setup (PDF Microservice)

The backend server listens for requests from the frontend to generate PDFs.

1.  **Open a terminal** in the project's root directory.

2.  **Install dependencies:**
    ```bash
    npm install
    ```
    This will install Express, CORS, and Puppeteer. Note: Puppeteer is a large download as it includes a version of Chromium.

3.  **Run the server:**
    ```bash
    node server.js
    ```
    You should see the following output, indicating the server is ready:
    ```
    PDF generation server listening on http://localhost:3001
    ```
    This terminal window must remain open while you use the application.

### 2. Frontend Setup

The frontend is a simple static site that can be served by any local web server.

1.  **Open a second terminal** in the same project root directory.

2.  If you have a preferred local server (like `live-server` or Python's `http.server`), you can use it. The easiest way for most developers is to use the `serve` package.

3.  **Install `serve` globally (if you haven't already):**
    ```bash
    npm install -g serve
    ```

4.  **Start the frontend server:**
    ```bash
    serve .
    ```
    This will serve the current directory's contents. It will give you a URL, typically `http://localhost:3000`.

5.  **Open the application:**
    Open your web browser and navigate to the URL provided by the `serve` command (e.g., `http://localhost:3000`).

### 3. Using the Application

1.  **Enter API Key:** On first launch, the app will prompt you for your Google Gemini API key. Enter it into the modal. The key will be validated and saved to your browser's `localStorage`.
2.  **Upload PDF:** On the home page, drag-and-drop or click to upload a PDF file.
3.  **Select Pages:** On the processor screen, select the pages you want to use for generating questions.
4.  **Generate MCQs:** Use the floating action button to generate questions from your selected pages.
5.  **Practice:** Start a test, save questions to your library, or download the set as a professional-grade PDF, complete with an OMR sheet and an answer key.