# Deployment Guide for Saarthi AI

This project is built with Next.js, TailwindCSS, and shadcn/ui. It is ready for deployment on Vercel.

## Prerequisites

- A Vercel account.
- A GitHub/GitLab/Bitbucket repository.
- A Google Gemini API Key.

## Environment Variables

The application requires the following environment variables.

| Variable | Description | Required |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Your Google Gemini Pro API Key. Get it from Google AI Studio. | Yes |

## Steps to Deploy

1.  **Push to Git**: Push your code to a git repository.
2.  **Import to Vercel**:
    -   Go to Vercel Dashboard -> Add New -> Project.
    -   Import your repository.
3.  **Configure Project**:
    -   **Framework Preset**: Next.js (detected automatically).
    -   **Root Directory**: `./` (default).
    -   **Build Command**: `next build` (default).
    -   **Output Directory**: `.next` (default).
4.  **Set Environment Variables**:
    -   Expand "Environment Variables".
    -   Add `GEMINI_API_KEY` with your actual key.
5.  **Deploy**: Click "Deploy".

## Post-Deployment Verification

1.  Visit the deployment URL.
2.  Navigate to `/chat`.
3.  Test the chat interface with a simple "Hello".
4.  Verify that the "Voice Input" button appears (on supported browsers).
5.  Test the "Upload Document" feature with a dummy file named `form16.pdf`.

## Troubleshooting

-   **404 on API Routes**: Ensure your file structure is `app/api/gemini/route.ts`.
-   **500 Error on Chat**: Check Vercel Function Logs. Most likely `GEMINI_API_KEY` is missing or invalid.
-   **Build Failures**: Check the "Build Logs" in Vercel for TypeScript or ESLint errors.

## Local Development

To run locally:

1.  `cp .env.local.example .env.local`
2.  Add your API key to `.env.local`.
3.  `npm run dev`
