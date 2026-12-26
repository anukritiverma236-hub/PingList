
import { createContext, useContext, useState } from 'react'
import axios from 'axios'

const AuthContext = createContext()

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth`

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pinglist-user')) || null
    } catch {
      return null
    }
  })

  const [token, setToken] = useState(
    () => localStorage.getItem('pinglist-token') || null
  )

  // Save login information
  const saveAuth = (data) => {
    localStorage.setItem('pinglist-token', data.token)
    localStorage.setItem('pinglist-user', JSON.stringify(data.user))

    setToken(data.token)
    setUser(data.user)
  }

  // Register new user
  const register = async (name, email, password) => {
    const response = await axios.post(`${API_URL}/register`, {
      name,
      email,
      password,
    })

    saveAuth(response.data)
    return response.data
  }

  // Login existing user
  const login = async (email, password) => {
    const response = await axios.post(`${API_URL}/login`, {
      email,
      password,
    })

    saveAuth(response.data)
    return response.data
  }

  // Logout user
  const logout = () => {
    localStorage.removeItem('pinglist-token')
    localStorage.removeItem('pinglist-user')

    setUser(null)
    setToken(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        register,
        login,
        logout,
        isAuthenticated: Boolean(token && user),
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
