
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Suspense } from 'react'
import App from './App.tsx'
import './index.css'

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Suspense fallback={<div className="flex h-screen w-screen items-center justify-center">Loading...</div>}>
      <App />
    </Suspense>
  </BrowserRouter>
);
