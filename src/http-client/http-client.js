export class HttpClient {
    static #baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8000/'

    static async get(path) {
        const response = await fetch(this.baseURL + path)
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`)
        }
        return await response.json()
    }
    
    static async post(path, data) {
        const response = await fetch(this.baseURL + path, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`)
        }
        return await response.json()
    }
}