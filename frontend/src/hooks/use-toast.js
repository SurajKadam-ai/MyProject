import { useState, useCallback } from 'react'

// Simple toast implementation for our ATS system
let toastId = 0

export const useToast = () => {
  const [toasts, setToasts] = useState([])

  const toast = useCallback(({ title, description, variant = 'default' }) => {
    const id = toastId++
    const newToast = {
      id,
      title,
      description,
      variant,
      timestamp: new Date()
    }

    setToasts(prev => [...prev, newToast])

    // Auto remove toast after 5 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 5000)

    // Show browser notification for important toasts
    if (variant === 'destructive') {
      console.error(`Toast Error: ${title} - ${description}`)
    } else {
      console.log(`Toast: ${title} - ${description}`)
    }

    // For now, we'll show alerts since we don't have a toast component
    if (variant === 'destructive') {
      alert(`Error: ${title}\n${description}`)
    } else {
      // Only show success alerts, skip others to avoid spam
      if (title.toLowerCase().includes('success')) {
        alert(`${title}\n${description}`)
      }
    }

    return id
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return {
    toast,
    dismissToast,
    toasts
  }
}

export default useToast