import React from 'react'
import { HashRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AppShell from './components/layout/AppShell'
import CallLogsPage from './pages/CallLogsPage'
import UsersPage from './pages/UsersPage'
import RecentPage from './pages/RecentPage'
import DevicesPage from './pages/DevicesPage'

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<CallLogsPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/recent" element={<RecentPage />} />
            <Route path="/devices" element={<DevicesPage />} />
          </Routes>
        </AppShell>
      </HashRouter>
    </QueryClientProvider>
  )
}
