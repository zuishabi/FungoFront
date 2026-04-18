export type JwtPayload = {
	user_id: number
	user_name: string
	role: number
}

export default function getLoginState() {
	const token = localStorage.getItem("token") ?? sessionStorage.getItem("token")
	return token ?? ""
}

export function parseToken(token: string): JwtPayload | null {
	try {
		if (!token) return null
		
		const parts = token.split('.')
		if (parts.length !== 3) return null
		
		const payload = parts[1]
		const decoded = atob(payload)
		return JSON.parse(decoded) as JwtPayload
	} catch (error) {
		console.error('Failed to parse token:', error)
		return null
	}
}

export function getCurrentUser(): JwtPayload | null {
	const token = getLoginState()
	return parseToken(token)
}