import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
  timeout: 60000, // 60s — AI calls can take time
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      err.message ||
      'An unexpected error occurred.'
    return Promise.reject(new Error(message))
  }
)

export const analyzeResume = async (formData) => {
  const { data } = await api.post('/analysis/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export const getHistory = async (limit = 20, skip = 0) => {
  const { data } = await api.get('/analysis/history', { params: { limit, skip } })
  return data
}

export const getAnalysis = async (id) => {
  const { data } = await api.get(`/analysis/${id}`)
  return data
}

export const deleteAnalysis = async (id) => {
  await api.delete(`/analysis/${id}`)
}

export default api
