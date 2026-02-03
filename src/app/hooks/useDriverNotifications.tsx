import {
	acceptBusDriverNotification,
	getUnacceptedBusDriverNotifications,
	registerNewBusNotificationListener,
	unregisterBusNotificationListener
} from '@services/NotificationService'
import { NotificationResponse } from '@services/types/NotificationTypes'
import { useEffect, useRef, useState } from 'react'
import { useJWTdata } from './useJWTdata'

export const useDriverNotifications = () => {
	const { code } = useJWTdata()
	const [alerts, setAlerts] = useState<NotificationResponse[]>([])

	const urlContectionRef = useRef<string | null>(null)
	const userIdRef = useRef<string | null>(null)
	const sessionRef = useRef<WebSocket | null>(null)

	const handleAcceptAlert = (alertId: string) => {
		acceptBusDriverNotification(alertId)
			.then(() => {
				setAlerts((prevAlerts) => prevAlerts.filter((alert) => alert.code !== alertId))
			})
			.catch((error) => {
				console.error('Error al aceptar la alerta:', error)
			})
	}

	const handleUpdateUrlConnection = async () => await registerNewBusNotificationListener(code)
	const handleDeleteUrlConnection = async () => {
		if (urlContectionRef.current && userIdRef.current) {
			try {
				await unregisterBusNotificationListener(userIdRef.current, code)
				urlContectionRef.current = null
				userIdRef.current = null
			} catch (error) {
				console.error('Error al eliminar la conexión de notificaciones:', error)
			}
		}
	}

	const SetSession = () => {
		if (!urlContectionRef.current) {
			console.error('No hay conexión URL establecida para las notificaciones.')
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

		sessionRef.current.onopen = () => {}

		sessionRef.current.onmessage = (event) => {
			try {
				const notification = JSON.parse(event.data)
				const { data } = notification
				if (!data || !data.code) return
				setAlerts((prevAlerts) => {
					if (!data.code) return prevAlerts
					if (!prevAlerts.some((alert) => alert.code === data.code)) {
						return [...prevAlerts, data]
					}
					return prevAlerts
				})
			} catch (error) {
				console.error('Error al procesar la notificación del conductor:', error)
			}
		}

		sessionRef.current.onerror = (error) => {
			console.error('Error en la conexión WebSocket de notificaciones del conductor:', error)
		}

		sessionRef.current.onclose = (event) => {
			sessionRef.current = null
		}
	}

	useEffect(() => {
		if (code) {
			getUnacceptedBusDriverNotifications(code)
				.then((notifications) => {
					setAlerts(notifications)
				})
				.catch((error) => {
					console.error('Error al obtener las notificaciones no aceptadas:', error)
				})

			handleUpdateUrlConnection()
				.then((data) => {
					urlContectionRef.current = data.url
					userIdRef.current = data.userId
					SetSession()
				})
				.catch((error) => {
					console.error('Error al obtener la URL de conexión de notificaciones:', error)
				})
		}

		return () => {
			handleDeleteUrlConnection()
			if (sessionRef.current) {
				sessionRef.current.close()
				sessionRef.current = null
			}
		}
	}, [])

	return {
		handleAcceptAlert,
		alerts
	}
}
