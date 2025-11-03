import React, { useEffect, useState } from 'react'
import { getMe, getPosts, createPost, updatePost, deletePost, signin, signup, logout } from './services/api.js'

function Signin({ onSignedIn }) {
  const [user_id, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(''); setBusy(true)
    const res = await signin({ user_id, password })
    setBusy(false)
    if (res.error) setError(res.error)
    else onSignedIn(res.user)
  }
  return (
    <div className="card p-4 form-card">
      <h3>Sign in</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <label className="form-label">User ID</label>
          <input className="form-control" value={user_id} onChange={e=>setUserId(e.target.value)} />
        </div>
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input type="password" className="form-control" value={password} onChange={e=>setPassword(e.target.value)} />
        </div>
        <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
    </div>
  )
}

function Signup({ onSignedUp }) {
  const [user_id, setUserId] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(''); setBusy(true)
    const res = await signup({ user_id, name, password })
    setBusy(false)
    if (res.error) setError(res.error)
    else setMessage('Account created. Please sign in.')
    onSignedUp()
  }
  return (
    <div className="card p-4 form-card">
      <h3>Sign up</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}
      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <label className="form-label">User ID</label>
          <input className="form-control" value={user_id} onChange={e=>setUserId(e.target.value)} />
        </div>
        <div className="mb-3">
          <label className="form-label">Name</label>
          <input className="form-control" value={name} onChange={e=>setName(e.target.value)} />
        </div>
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input type="password" className="form-control" value={password} onChange={e=>setPassword(e.target.value)} />
        </div>
        <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Creating...' : 'Create account'}</button>
      </form>
    </div>
  )
}

function PostForm({ initial, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initial?.title || '')
  const [body, setBody] = useState(initial?.body || '')
  const submit = (e)=>{ e.preventDefault(); onSubmit({ title, body }) }
  return (
    <form onSubmit={submit} className="card p-3 mb-3 form-card">
      <div className="mb-2">
        <input className="form-control" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
      </div>
      <div className="mb-2">
        <textarea className="form-control" rows={4} placeholder="Write something..." value={body} onChange={e=>setBody(e.target.value)} />
      </div>
      <div className="d-flex gap-2">
        <button className="btn btn-success" type="submit">{initial ? 'Save' : 'Post'}</button>
        {onCancel && <button className="btn btn-outline-secondary" type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  )
}

function PostList({ posts, currentUserId, onEdit, onDelete }) {
  return (
    <div className="vstack gap-3">
      {posts.map(post => (
        <div key={post.blog_id} className="card p-3">
          <h5 className="post-title">{post.title}</h5>
          <div className="post-meta muted mb-2">by {post.creator_name} · {new Date(post.date_created).toLocaleString()}</div>
          <p className="mb-2" style={{whiteSpace:'pre-wrap'}}>{post.body}</p>
          {currentUserId === post.creator_user_id && (
            <div className="d-flex gap-2">
              <button className="btn btn-sm btn-outline-primary" onClick={()=>onEdit(post)}>Edit</button>
              <button className="btn btn-sm btn-outline-danger" onClick={()=>onDelete(post)}>Delete</button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(null)
  const [posts, setPosts] = useState([])
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(true)
  const refreshPosts = async () => {
    setLoading(true)
    const res = await getPosts()
    setPosts(res.posts || [])
    setLoading(false)
  }

  useEffect(() => {
    (async () => {
      const me = await getMe()
      if (me.user) setUser(me.user)
      await refreshPosts()
    })()
  }, [])

  useEffect(() => { refreshPosts() }, [user])

  const handleCreate = async (data) => {
    const res = await createPost(data)
    if (res.post) {
      setEditing(null)
      await refreshPosts()
    }
  }

  const handleUpdate = async (data) => {
    const res = await updatePost(editing.blog_id, data)
    if (res.post) {
      setEditing(null)
      setPosts(prev => prev.map(p => p.blog_id === res.post.blog_id ? res.post : p))
    }
  }

  const handleDelete = async (post) => {
    const ok = confirm('Delete this post?')
    if (!ok) return
    const res = await deletePost(post.blog_id)
    if (res.success) setPosts(prev => prev.filter(p => p.blog_id !== post.blog_id))
  }

  const handleLogout = async () => {
    await logout()
    setUser(null)
  }

  return (
    <div className="container app-container py-4">
      <nav className="navbar navbar-expand-lg navbar-light bg-light rounded-3 mb-4 px-3">
        <span className="navbar-brand brand">CS-312 Blog</span>
        <div className="ms-auto d-flex align-items-center gap-2">
          {user ? (
            <>
              <span className="muted">Hi, <strong>{user.name}</strong></span>
              <button className="btn btn-sm btn-outline-secondary" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <span className="muted small">Want to create a post? <strong>Please sign in or create an account to start blogging!</strong></span>
          )}
        </div>
      </nav>

      {!user && (
        <div className="row g-4">
          <div className="col-12 col-lg-6">
            <Signin onSignedIn={setUser} />
          </div>
          <div className="col-12 col-lg-6">
            <Signup onSignedUp={()=>{}} />
          </div>
        </div>
      )}

      {user && (
        <div className="mb-4">
          {editing ? (
            <PostForm initial={editing} onSubmit={handleUpdate} onCancel={()=>setEditing(null)} />
          ) : (
            <PostForm onSubmit={handleCreate} />
          )}
        </div>
      )}

      {loading ? (
        <div className="empty">Loading posts...</div>
      ) : posts.length === 0 ? (
        <div className="empty">No posts yet. Be the first to write one!</div>
      ) : (
        <PostList
          posts={posts}
          currentUserId={user?.user_id}
          onEdit={(p)=>setEditing(p)}
          onDelete={handleDelete}
        />
      )}
    </div>
  )
}


