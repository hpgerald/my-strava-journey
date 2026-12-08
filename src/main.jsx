import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { DataProvider } from './context/DataContext.jsx'

import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/inter'
import './styles/tokens.css'
import './styles/components.css'
import './styles/yearinsport.css'
import './styles/sports.css'
import './styles/records.css'
import './styles/where.css'
import './styles/timeline.css'
import './styles/goals.css'
import './styles/meaning.css'
import './styles/evidence.css'
import './styles/book.css'
import './styles/print-fonts.css'
import './styles/studio.css'
import './styles/layout3.css'
import './styles/mountains.css'
import './styles/story.css'
import './styles/mobile.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <DataProvider>
        <App />
      </DataProvider>
    </HashRouter>
  </React.StrictMode>
)
