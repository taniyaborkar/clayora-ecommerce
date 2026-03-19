import { useState, useEffect, useCallback } from 'react'
import { productService } from '@/services/productService'

export function useProducts(initialParams = {}) {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [params, setParams] = useState(initialParams)

    const fetch = useCallback(async() => {
        setLoading(true)
        setError(null)
        try {
            const result = await productService.getListing(params)
            setData(result)
        } catch (err) {
            setError(err.response ?.data ?.message || 'Failed to load products.')
        } finally {
            setLoading(false)
        }
    }, [params])

    useEffect(() => { fetch() }, [fetch])

    return { data, loading, error, setParams, refetch: fetch }
}

export function useFeaturedProducts() {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        productService.getFeatured()
            .then(setProducts)
            .catch(() => setProducts([]))
            .finally(() => setLoading(false))
    }, [])

    return { products, loading }
}

export function useProduct(slug) {
    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        if (!slug) return
        setLoading(true)
        productService.getBySlug(slug)
            .then(setProduct)
            .catch((err) => setError(err.response ?.data ?.message || 'Product not found.'))
            .finally(() => setLoading(false))
    }, [slug])

    return { product, loading, error }
}