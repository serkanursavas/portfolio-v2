'use client'

import { createContext, useContext } from 'react'

// Gizli v2 adresinin öneki (ör. "/v2-xxxx"). Blogda boştur.
const LegacyBaseContext = createContext('')

export function LegacyBaseProvider({ base, children }) {
  return <LegacyBaseContext.Provider value={base}>{children}</LegacyBaseContext.Provider>
}

export const useLegacyBase = () => useContext(LegacyBaseContext)
