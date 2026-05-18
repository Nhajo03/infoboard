import axios from 'axios'

const BASE = 'http://localhost/infoboard/backend/index.php'

async function request(method, route, data = null) {
  const token = localStorage.getItem('token')
  const url   = `${BASE}?route=${encodeURIComponent(route)}`

  const headers = { 'Content-Type': 'application/json' }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
    headers['X-Token']       = token  // backup header
  }

  try {
    const res = await axios({ method, url, headers, data })
    return res
  } catch (err) {
    throw err
  }
}

const api = {
  get:    (route)       => request('GET',    route),
  post:   (route, data) => request('POST',   route, data),
  put:    (route, data) => request('PUT',    route, data),
  delete: (route)       => request('DELETE', route),
}

export default api
