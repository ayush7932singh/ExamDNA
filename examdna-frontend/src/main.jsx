/**
 * @license
 * Copyright (c) 2024 ExamDNA. All rights reserved.
 * This code is the property of ExamDNA. Unauthorized copying,
 * distribution, or modification is strictly prohibited.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
