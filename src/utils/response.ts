import getLoginState from "./token"

export type ApiResponse<T> = {
	code: number
	data: T
	msg: string
}

export type ApiFetchOptions = {
	method?: "GET" | "POST"
	headers?: Record<string, string>
	body?: unknown
}

async function ApiFetch<T>(url: string, options: ApiFetchOptions = {}): Promise<ApiResponse<T>> {
	try {
		const token = getLoginState()
		const init: RequestInit = {
			method: options.method ?? "GET",
			headers: {
				...options.headers,
				...(token && { Authorization: `Bearer ${token}` }),
			},
		}

		if (options.body !== undefined) {
			init.body = typeof options.body === "string" ? options.body : JSON.stringify(options.body)
			init.headers = {
				"Content-Type": "application/json",
				...options.headers,
				...(token && { Authorization: `Bearer ${token}` }),
			}
		}

		const response = await fetch(url, init)
		const text = await response.text()

		if (response.ok) {
			try {
				return JSON.parse(text) as ApiResponse<T>
			} catch {
				return {
					code: 1,
					data: null as T,
					msg: "Invalid JSON response"
				}
			}
		}

		const parsed = JSON.parse(text) as Partial<ApiResponse<T>>
		if (parsed && typeof parsed === "object") {
			return {
				code: parsed.code ?? 1,
				data: (parsed.data as T) ?? (null as T),
				msg: parsed.msg ?? response.statusText ?? "Request failed"
			}
		}

		return {
			code: 1,
			data: null as T,
			msg: response.statusText || "Request failed"
		}
	} catch (err) {
		return {
			code: 1,
			data: null as T,
			msg: (err as Error).message || "Network error"
		}
	}
}

export default ApiFetch