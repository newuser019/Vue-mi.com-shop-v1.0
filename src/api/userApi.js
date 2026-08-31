import request from './request'

export const getUsers = () => request.get('/users')
export const getUserById = (id) => request.get(`/users/${id}`)
export const updateUser = (id, data) => request.patch(`/users/${id}`, data)
export const createUser = (data) => request.post('/users', data)
