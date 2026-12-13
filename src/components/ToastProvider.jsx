import { Toaster } from 'react-hot-toast'

export default function ToastProvider() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        duration: 4000,
        style: { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '14px', color: '#17212B', border: '1px solid #E5EAF0', borderRadius: '8px' },
        success: { iconTheme: { primary: '#16845B', secondary: '#fff' } },
        error: { iconTheme: { primary: '#DC4545', secondary: '#fff' } },
      }}
    />
  )
}
