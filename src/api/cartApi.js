import { getUserById, updateUser } from './userApi'

export const fetchCart = async (userId) => {
    const user = await getUserById(userId)
    return user.cart || []
}

export const saveCart = async (userId, cart) => {
    await updateUser(userId, { cart })
}
