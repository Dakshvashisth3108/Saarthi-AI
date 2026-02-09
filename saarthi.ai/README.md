# Saarthi AI

A production-ready Next.js web application for filing taxes and government forms, powered by Gemini AI.

## Project Structure

- **/app**: Contains the App Router pages and API routes.
  - **/chat**: AI Assistant interface.
  - **/tax**: Tax filing flow.
  - **/gov-form**: Government forms assistant.
  - **/api/gemini**: API route for Gemini integration.
- **/components**: Reusable UI components.
  - **/ui**: shadcn/ui components (Button, Card, Input, etc.).
  - **/layout**: Navbar, Footer, etc.
- **/lib**: Utility functions.

## Setup

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Set up environment variables:
    - Copy `.env.local.example` to `.env.local`.
    - Add your `GEMINI_API_KEY`.
4.  Run the development server:
    ```bash
    npm run dev
    ```

## Features

- **Multilingual AI Support**: Ready for Gemini integration.
- **Tax Filing**: Structured flow for uploading and processing Form 16.
- **Government Forms**: Search and fill assistance.
- **Validation**: Built-in form validation ready to be extended.

## Note on Landing Page

The `app/page.tsx` file serves as the landing page. If you have a pre-generated landing page from 21st.dev, please replace the contents of `app/page.tsx` with your code, ensuring you keep the `Navbar` and `Footer` if desired.
