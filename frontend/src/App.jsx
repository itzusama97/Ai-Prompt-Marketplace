import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

// Context
import { AuthProvider } from './context/AuthContext'
import { PromptProvider } from './context/PromptContext'
import { ThemeProvider } from './context/ThemeContext'
import { NotificationProvider } from './context/NotificationContext'

// Components
import Navbar from './components/Navbar'

// Pages
import Home from './pages/Home'
import Explore from './pages/Explore'
import PromptDetail from './pages/PromptDetail'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import PurchaseSuccess from './pages/PurchaseSuccess'
import PurchaseCancelled from './pages/PurchaseCancelled'
import CreatePrompt from './pages/CreatePrompt'
import EditPrompt from './pages/EditPrompt'

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <PromptProvider>
            <NotificationProvider>
              <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
                <Navbar />
                <main className="pt-16">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/explore" element={<Explore />} />
                    <Route path="/prompt/:id" element={<PromptDetail />} />
                    <Route path="/purchase-success" element={<PurchaseSuccess />} />
                    <Route path="/purchase-cancelled" element={<PurchaseCancelled />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/create" element={<CreatePrompt />} />
                    <Route path="/edit/:id" element={<EditPrompt />} />
                    <Route path="/purchase-success" element={<PurchaseSuccess />} />
                    <Route path="/purchase-cancelled" element={<PurchaseCancelled />} />
                  </Routes>
                </main>
                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 4000,
                    style: {
                      background: '#363636',
                      color: '#fff',
                    },
                    success: {
                      duration: 3000,
                      iconTheme: {
                        primary: '#10b981',
                        secondary: '#fff',
                      },
                    },
                  }}
                />
              </div>
            </NotificationProvider>
          </PromptProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  )
}

export default App