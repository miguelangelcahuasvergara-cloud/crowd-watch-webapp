import { registerNewRouteStateListener, unregisterRouteStateListener } from '@services/RTMService'
import { useEffect, useRef, useState } from 'react'
import { useJWTdata } from './useJWTdata'

export const useRouteSession = (routeCode: string) => {
	const { organizationCode } = useJWTdata()

	const urlContectionRef = useRef<string | null>(null)
	const userIdRef = useRef<string | null>(null)
	const sessionRef = useRef<WebSocket | null>(null)
	const [position, setPosition] = useState<[number, number] | null>(null)
	const [markers, setMarkers] = useState<any[]>([])
	const [block, setBlock] = useState({
		Abordo: {
			count: 0,
			name: 'Alertas',
			description: 'Personas abordo',
			extra: {
				name: 'Aprox. sentadas',
				count: 0
			}
		}
	})

	const updateUrlConnection = async () => await registerNewRouteStateListener(routeCode, organizationCode)
	const deleteUrlConnection = async () => {
		if (urlContectionRef.current && userIdRef.current) {
			try {
				await unregisterRouteStateListener(userIdRef.current, routeCode, organizationCode)
				urlContectionRef.current = null
				userIdRef.current = null
			} catch (error) {
				console.error('Error al eliminar la conexión URL:', error)
			}
		}
	}

	const setSession = () => {
		if (!urlContectionRef.current) {
			return
		}

		if (
			sessionRef.current &&
			(sessionRef.current.readyState === WebSocket.OPEN || sessionRef.current.readyState === WebSocket.CONNECTING)
		) {
			return
		}

		if (sessionRef.current && sessionRef.current.readyState === WebSocket.CLOSED) {
			sessionRef.current = null
		}

		sessionRef.current = new WebSocket(urlContectionRef.current, 'json.webpubsub.azure.v1')

		sessionRef.current.onmessage = (event) => {
			try {
				const { data } = JSON.parse(event.data)
				if (!data) return

				if (data.location?.latitude && data.location?.longitude) {
					setPosition([parseFloat(data.location.latitude), parseFloat(data.location.longitude)])
				}

				if (typeof data.currentOccupancy === 'number' && typeof data.capacity === 'number') {
					setBlock((prevBlock) => ({
						...prevBlock,
						Abordo: {
							...prevBlock.Abordo,
							count: data.currentOccupancy,
							extra: {
								...prevBlock.Abordo.extra,

								count: data.currentOccupancy <= data.capacity ? data.currentOccupancy : data.capacity
							}
						}
					}))
				}
			} catch (error) {
				console.error('Error procesando el mensaje del WebSocket:', error)
			}
		}
	}

	const tryConnection = () => {
		if (!urlContectionRef.current) {
			updateUrlConnection()
				.then((data) => {
					urlContectionRef.current = data.url
					userIdRef.current = data.userId
				})
				.then(() => {
					if (urlContectionRef.current) {
						setSession()
					}
				})
				.catch((error) => {
					console.error('Error al obtener la URL de conexión:', error)
				})
			return
		}
		if (!sessionRef.current || sessionRef.current.readyState === WebSocket.CLOSED) {
			setSession()
		}
	}

	const ereaseSession = () => {
		if (sessionRef.current) {
			sessionRef.current.close()
			sessionRef.current = null
		}
		deleteUrlConnection()
	}

	useEffect(() => {
		tryConnection()

		return () => {
			ereaseSession()
		}
	}, [])

	return {
		position,
		markers,
		block
	}
}
