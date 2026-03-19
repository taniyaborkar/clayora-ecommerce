import { useState, useEffect } from 'react'
import { categoryService } from '@/services/categoryService'

export function useCategories() {
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        categoryService.getAll()
            .then(setCategories)
            .catch(() => setCategories([]))
            .finally(() => setLoading(false))
    }, [])

    return { categories, loading }
}