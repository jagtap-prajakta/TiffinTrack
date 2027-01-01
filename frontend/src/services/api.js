
const API_URL = 'http://127.0.0.1:8000'

export async function apiRequest(endpoint, method = 'GET', data = null, token = null) {
    const headers = {
        'Content-Type': 'application/json'
    }

    if (token) {
        headers['Authorization'] = `Bearer ${token}`
    }

    const options = {
        method,
        headers
    }

    if (data !== null) {
        options.body = JSON.stringify(data)
    }

    const response = await fetch(`${API_URL}${endpoint}`, options)
    const result = await response.json().catch(() => ({}))

    if (!response.ok) {
        const errorMessage = result.detail
            || Object.values(result).flat().map(item =>
                typeof item === 'object' ? JSON.stringify(item) : item
            ).join(' ')

        throw new Error(errorMessage || 'Something went wrong.')
    }

    return result
}
