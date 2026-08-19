# InvestIQ — AI Investment Research Platform (CLONE)

A modern React + Vite frontend for an AI-powered investment research platform. The application provides a clean, responsive interface for starting company research and handling the research workflow.

## ✨ Features

- Modern dark financial research interface
- Responsive landing page
- Company research input
- Quick company example chips
- Smooth page transitions and animations
- Reusable React components
- Backend unavailable state with return navigation
- Responsive design for different screen sizes

## 🔄 Application Flow

Landing Page
↓
Research Page
↓
Enter Company / Select Example
↓
Research Request
↓
Backend Unavailable
↓
Return to Research

## 🛠️ Tech Stack

- React 18
- Vite
- JavaScript
- Tailwind CSS
- Framer Motion
- Lucide React
- Clsx

## 📁 Project Structure

```text
frontend/
├── components/
│   ├── AppShell.jsx
│   ├── BackendUnavailable.jsx
│   ├── BootSplash.jsx
│   ├── CompanyInput.jsx
│   ├── GlassCard.jsx
│   ├── LandingPage.css
│   └── LandingPage.jsx
│
├── lib/
│   ├── mockAgent.js
│   └── types.js
│
├── src/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
├── public/
├── index.html
├── package.json
├── package-lock.json
├── tailwind.config.js
└── vite.config.js
