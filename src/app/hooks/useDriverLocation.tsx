import { registerNewBusStateListener, unregisterBusStateListener } from '@services/RTMService'
import { useEffect, useRef, useState } from 'react'
import { useJWTdata } from './useJWTdata'

const message = (userData: any, latitude: number, longitude: number) => {
	return {
		type: 'event',
		event: 'bus-driver-bus-state-event',
		dataType: 'json',
		data: {
			busCode: userData?.busCode,
			routeCode: userData?.routeCode,
			centerControlOperatorCode: userData?.centerControlOperatorCode,
			location: { latitude, longitude },
			organizationCode: userData?.organizationCode,
			monitoringIsActivated: true,
			capacity: userData?.busCapacity
		}
	}
}

export const useDriverLocation = () => {
	const { routeCode, busCode, organizationCode, centerControlOperatorCode, busCapacity } = useJWTdata()

	const [sharingLocation, setSharingLocation] = useState<boolean>(false)

	const urlContectionRef = useRef<string | null>(null)
	const userIdRef = useRef<string | null>(null)
	const intervalRef = useRef<NodeJS.Timeout | null>(null)
	const driverSessionRef = useRef<WebSocket | null>(null)

	const getLatLng = (): Promise<{ latitude: number; longitude: number }> => {
		return new Promise((resolve, reject) => {
			if (navigator.geolocation) {
				navigator.geolocation.getCurrentPosition(
					(position) => {
						const { latitude, longitude } = position.coords
						resolve({ latitude, longitude })
					},
					(error) => {
						console.error('Error al obtener la ubicación (desde getLatLng):', error)
						reject(error)
					}
				)
			} else {
				const errorMsg = 'Geolocalización no soportada en este navegador.'
				console.error(errorMsg + ' (desde getLatLng)')
				reject(new Error(errorMsg))
			}
		})
	}

	const updateUrlConnection = async () => await registerNewBusStateListener(organizationCode, routeCode, busCode)
	const deleteUrlConnection = async () => {
		if (urlContectionRef.current && userIdRef.current) {
			try {
				await unregisterBusStateListener(userIdRef.current, busCode, organizationCode, routeCode)
				urlContectionRef.current = null
				userIdRef.current = null
			} catch (error) {
				console.error('Error al eliminar la conexión URL:', error)
			}
		}
	}

	const handleStartShareLocation = () => {
		if (intervalRef.current) {
			return
		}
		if (!driverSessionRef.current || driverSessionRef.current.readyState !== WebSocket.OPEN) {
			console.warn(
				'handleStartShareLocation llamado pero WebSocket no está abierto. Estado:',
				driverSessionRef.current?.readyState
			)
			setSharingLocation(false)
			return
		}

		intervalRef.current = setInterval(() => {
			getLatLng()
				.then((cords) => {
					if (driverSessionRef.current && driverSessionRef.current.readyState === WebSocket.OPEN) {
						driverSessionRef.current?.send(
							JSON.stringify(
								message(
									{
										busCode,
										routeCode,
										organizationCode,
										centerControlOperatorCode,
										busCapacity
									},
									cords.latitude,
									cords.longitude
								)
							)
						)
					} else {
						console.warn(
							'WebSocket no está abierto. No se puede enviar ubicación. Estado:',
							driverSessionRef.current?.readyState
						)
					}
				})
				.catch((error) => {
					console.error('Error al obtener la ubicación para compartir:', error)
					setSharingLocation(false) // Detener si no se puede obtener la ubicación
				})
		}, 10000)
	}

	const handleStopSharingLocation = () => {
		if (intervalRef.current) {
			clearInterval(intervalRef.current)
			intervalRef.current = null
		}
		if (driverSessionRef.current) {
			driverSessionRef.current.onopen = null
			driverSessionRef.current.onerror = null
			driverSessionRef.current.onclose = null
			if (
				driverSessionRef.current.readyState === WebSocket.OPEN ||
				driverSessionRef.current.readyState === WebSocket.CONNECTING
			) {
				driverSessionRef.current.close()
			}
			driverSessionRef.current = null
		}
		if (urlContectionRef.current) {
			deleteUrlConnection()
				.then(() => {
					urlContectionRef.current = null
					userIdRef.current = null
				})
				.catch((error) => {
					console.error('Error al eliminar la conexión URL al detener el compartir ubicación:', error)
				})
		}
	}

	const setDriverSession = () => {
		if (!urlContectionRef.current) {
			console.error('No se puede establecer la sesión del conductor: la URL no está disponible.')
			setSharingLocation(false)
			return
		}

		if (
			driverSessionRef.current &&
			(driverSessionRef.current.readyState === WebSocket.OPEN ||
				driverSessionRef.current.readyState === WebSocket.CONNECTING)
		) {
			return
		}

		if (driverSessionRef.current && driverSessionRef.current.readyState === WebSocket.CLOSED) {
			driverSessionRef.current = null
		}

		driverSessionRef.current = new WebSocket(urlContectionRef.current, 'json.webpubsub.azure.v1')

		driverSessionRef.current.onopen = () => {
			if (sharingLocation) {
				handleStartShareLocation()
			} else {
				driverSessionRef.current?.close()
			}
		}

		driverSessionRef.current.onerror = (error) => {
			console.error('Error en la conexión WebSocket:', error)
			setSharingLocation(false)
		}

		driverSessionRef.current.onclose = (event) => {
			if (sharingLocation) {
				console.warn(
					'WebSocket se cerró inesperadamente mientras se compartía la ubicación. Estableciendo sharingLocation a false.'
				)
				setSharingLocation(false)
			}
		}
	}

	const tryConnection = () => {
		if (
			driverSessionRef.current &&
			(driverSessionRef.current.readyState === WebSocket.OPEN ||
				driverSessionRef.current.readyState === WebSocket.CONNECTING)
		) {
			if (sharingLocation && driverSessionRef.current.readyState === WebSocket.OPEN) {
				handleStartShareLocation()
			}
			return
		}

		if (!urlContectionRef.current) {
			updateUrlConnection()
				.then((data) => {
					if (data?.url) {
						urlContectionRef.current = data.url
						userIdRef.current = data.userId || null
						setDriverSession()
					} else {
						console.error('tryConnection: Fallo al obtener la URL de WebSocket.')
						setSharingLocation(false)
					}
				})
				.catch((error) => {
					console.error('tryConnection: Error al actualizar la conexión URL:', error)
					setSharingLocation(false)
				})
		} else {
			setDriverSession()
		}
	}

	const handleCloseEverything = () => {
		handleStopSharingLocation()
		deleteUrlConnection()
	}

	const handleClickShareLocation = () => {
		setSharingLocation((prev) => !prev)
	}

	useEffect(() => {
		if (sharingLocation) {
			tryConnection()
		} else {
			handleStopSharingLocation()
		}
	}, [sharingLocation])

	useEffect(() => {
		return () => {
			handleCloseEverything()
		}
	}, [])

	return {
		handleClickShareLocation,
		sharingLocation
	}
}
