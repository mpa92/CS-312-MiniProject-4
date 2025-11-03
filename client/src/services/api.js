// Use same-origin paths; Vite dev proxy forwards /api to backend in dev,
// and Express serves the built app alongside /api in production.
const BASE = ''

async function req(path, options={}) {
  const res = await fetch(BASE + path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers||{}) },
    ...options
  })
  try {
    return await res.json()
  } catch {
    return { error: 'Invalid response' }
  }
}

export const getMe = () => req('/api/me')
export const signin = (body) => req('/api/signin', { method:'POST', body: JSON.stringify(body) })
export const signup = (body) => req('/api/signup', { method:'POST', body: JSON.stringify(body) })
export const logout = () => req('/api/logout', { method:'POST' })
export const getPosts = () => req('/api/posts')
export const createPost = (body) => req('/api/posts', { method:'POST', body: JSON.stringify({ title: body.title, body: body.body }) })
export const updatePost = (id, body) => req(`/api/posts/${id}`, { method:'PUT', body: JSON.stringify({ title: body.title, body: body.body }) })
export const deletePost = (id) => req(`/api/posts/${id}`, { method:'DELETE' })


