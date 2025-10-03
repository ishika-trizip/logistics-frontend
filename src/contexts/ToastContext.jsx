import React, { createContext, useContext } from 'react'
import { Toaster } from 'react-hot-toast'

const ToastContext = createContext()

export const use_toast = () => {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('use_toast must be used within a ToastProvider')
  }
  return context
}

export const ToastProvider = ({ children }) => {
  return (
    <ToastContext.Provider value={{}}>
      {children}
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        containerClassName=""
        containerStyle={{}}
        toastOptions={{
          // Default options
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          // Success variant
          success: {
            duration: 3000,
            style: {
              background: '#10b981',
              color: '#fff',
            },
            iconTheme: {
              primary: '#fff',
              secondary: '#10b981',
            },
          },
          // Error variant
          error: {
            duration: 5000,
            style: {
              background: '#ef4444',
              color: '#fff',
            },
            iconTheme: {
              primary: '#fff',
              secondary: '#ef4444',
            },
          },
          // Loading variant
          loading: {
            style: {
              background: '#6366f1',
              color: '#fff',
            },
          },
        }}
      />
    </ToastContext.Provider>
  )
}
