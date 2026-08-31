import request from './request'

export const getProducts = () => request.get('/products')
export const getProductById = (id) => request.get(`/products/${id}`)
