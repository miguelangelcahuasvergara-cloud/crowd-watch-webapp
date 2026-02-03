interface Data {
	busCode: string | null
	routeCode?: string | null
	centerControlOperatorCode?: string | null
	location?: {
		latitude: number | null
		longitude: number | null
	} | null
	currentOccupancy?: number | null
	capacity?: number | null
	monitoringIsActivated?: boolean | null
	organizationCode?: string | null
	message?: string
	exception?: string
}

interface Error {
	busCode: string
	message: string
	exception: string
}

type DataCallback = (data: Data) => void
type ErrorCallback = (error: Error) => void

export class RouteStateService {
	private static eventSource: EventSource | null = null
	private static reconnectTimeout: number | null = null

	/**
	 * Connects to the SSE event stream.
	 * @param code The URL for the SSE event stream.
	 * @param onMessage Callback to handle new notifications.
	 * @param onError Callback to handle errors.
	 */
	public static connect(code: string, onMessage: DataCallback, onError?: ErrorCallback): void {
		this.disconnect()

		this.eventSource = new EventSource(`${import.meta.env.VITE_RTMH_BASE_URL}/route/${code}/route-state/stream`)

		this.eventSource.onmessage = (event) => {
			try {
				const _ = JSON.parse(event.data)
				if (_?.message) return
				const data: Data = {
					busCode: _.busCode,
					routeCode: _?.routeCode,
					centerControlOperatorCode: _.centerControlOperatorCode,
					location: _?.location
						? {
								latitude: parseFloat(_?.location?.latitude),
								longitude: parseFloat(_?.location?.longitude)
							}
						: null,
					currentOccupancy: _?.currentOccupancy,
					capacity: _?.capacity,
					monitoringIsActivated: _?.monitoringIsActivated,
					organizationCode: _?.organizationCode,
					message: _?.message,
					exception: _?.exception
				}
				onMessage(data)
			} catch (error) {
				console.error('Error parsing notification:', error)
			}
		}

		this.eventSource.onerror = (error) => {
			console.error('SSE Error:', error)
			if (onError) {
				const customError: Error = {
					busCode: 'unknown',
					message: 'SSE Error',
					exception: (error as ErrorEvent).message
				}
				onError(customError)
			}
			this.disconnect()
			this.reconnect(code, onMessage, onError)
		}
	}

	/**
	 * Disconnects from the SSE event stream.
	 */
	public static disconnect(): void {
		if (this.eventSource) {
			this.eventSource.close()
			this.eventSource = null
		}
		if (this.reconnectTimeout !== null) {
			clearTimeout(this.reconnectTimeout)
			this.reconnectTimeout = null
		}
	}

	/**
	 * Reconnects to the SSE event stream with a delay.
	 * @param code The URL for the SSE event stream.
	 * @param onMessage Callback to handle new notifications.
	 * @param onError Callback to handle errors.
	 */
	private static reconnect(code: string, onMessage: DataCallback, onError?: ErrorCallback): void {
		this.reconnectTimeout = window.setTimeout(() => {
			console.log('Attempting to reconnect...')
			this.connect(code, onMessage, onError)
		}, 5000) // Attempt to reconnect every 5 seconds
	}
}
