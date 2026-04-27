import api from './api'

export const eventsApi = {
  getEvents: (params = {}) => api.get('/events/', { params }),
  
  getEvent: (id) => api.get(`/events/${id}`),
  
  createEvent: (eventData) => api.post('/events/', eventData),
  
  updateEvent: (id, eventData) => api.put(`/events/${id}`, eventData),
  
  deleteEvent: (id) => api.delete(`/events/${id}`)
}
