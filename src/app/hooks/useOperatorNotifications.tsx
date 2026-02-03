import {
	acceptOperatorNotification,
	getUnacceptedOperatorNotifications,
	registerNewCCONotificationListener,
	unregisterCCONotificationListener
} from '@services/NotificationService'
import store from 'app/store/store'
import { useEffect, useRef } from 'react'
import { addNotification } from '../main/apps/notifications/notificationPanelSlice'
import { useJWTdata } from './useJWTdata'

export const useOperatorNotifications = () => {
	const { code, role } = useJWTdata()

	if (role !== 'Control center operator') {
		return {
			handleAcceptAlert: () => {},
			alerts: []
		}
	}

	const urlContectionRef = useRef<string | null>(null)
	const userIdRef = useRef<string | null>(null)
	const sessionRef = useRef<WebSocket | null>(null)

	const handleAcceptAlert = (alertId: string) => {
		acceptOperatorNotification(alertId).catch((error) => {
			console.error('Error al aceptar la alerta:', error)
		})
	}

	const handleUpdateUrlConnection = async () => await registerNewCCONotificationListener(code)
	const handleDeleteUrlConnection = async () => {
		if (urlContectionRef.current && userIdRef.current) {
			try {
				await unregisterCCONotificationListener(userIdRef.current, code)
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
				const { data } = JSON.parse(event.data)
				if (!data || !data.code) {
					return
				}

				// Get the current state when the message arrives
				const currentState = store.getState()
				const currentNotifications = currentState.notificationPanel.notifications

				// Check against current notifications
				const isDuplicate = currentNotifications.some((notification) => notification.id === data.code)

				if (!isDuplicate) {
					store.dispatch(
						addNotification({
							id: data.code,
							message: data.message,
							priority: data.priority,
							createdAt: data.createdAt,
							status: data.status,
							name: data.name
						})
					)
				}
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
			getUnacceptedOperatorNotifications(code)
				.then((data) => {
					data.forEach((notification) => {
						if (notification.code) {
							store.dispatch(
								addNotification({
									id: notification.code,
									message: notification.message,
									priority: notification.priority,
									createdAt: notification.createdAt,
									status: notification.status,
									name: notification.name
								})
							)
						}
					})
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
		handleAcceptAlert
	}
}
