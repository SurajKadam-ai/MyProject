// Utility function for showing refresh notifications
export const showRefreshNotification = (message = 'Latest updates are now displayed 🔄') => {
  // Show success message
  const notification = document.createElement('div')
  notification.innerHTML = message
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #10b981;
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 1000;
    font-weight: 500;
    font-size: 14px;
    animation: slideIn 0.3s ease-out;
  `

  // Add animation keyframes if not already added
  if (!document.querySelector('#refreshAnimation')) {
    const style = document.createElement('style')
    style.id = 'refreshAnimation'
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `
    document.head.appendChild(style)
  }

  document.body.appendChild(notification)

  // Remove notification after 3 seconds
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification)
    }
  }, 3000)
}

// Export some preset messages for different contexts
export const REFRESH_MESSAGES = {
  candidates: 'Latest candidate updates are now displayed 🔄',
  applications: 'Latest application updates are now displayed 🔄',
  mappings: 'Latest job mapping updates are now displayed 🔄',
  general: 'Latest updates are now displayed 🔄'
}