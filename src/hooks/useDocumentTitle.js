import { useEffect } from 'react'

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | University Events` : 'University Event Management System'
  }, [title])
}
