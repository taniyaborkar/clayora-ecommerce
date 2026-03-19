import { useEffect } from 'react'

/**
 * Sets document.title and meta[name="description"] for SEO.
 * @param {string} title   - Page title (appended with " | Clayora")
 * @param {string} [desc]  - Meta description override
 */
export function useSeoMeta(title, desc) {
    useEffect(() => {
        document.title = title ? `${title} | Clayora` : 'Clayora – Premium Ceramic Artistry'
        if (desc) {
            const el = document.querySelector('meta[name="description"]')
            if (el) el.setAttribute('content', desc)
        }
    }, [title, desc])
}