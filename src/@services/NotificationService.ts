import axios from 'axios'
import { Notification, NotificationResponse } from './types/NotificationTypes'

// Configuración de Axios para Notificaciones
const NOTIFICATION_API = axios.create({
	baseURL: import.meta.env.VITE_NOTI_BASE_URL,
	headers: {
		'Content-Type': 'application/json',
		Authorization: `Bearer ${localStorage.getItem('jwt_access_token') || ''}`
	}
})

// Enviar notificación a un conductor de bus
export const sendNotificationToBusDriver = async (notification: Notification): Promise<void> => {
	await NOTIFICATION_API.post('/bus-driver/notifications', { ...notification, name: 'aa' })
}

// Recibir notificaciones en tiempo real del conductor de bus
export const receiveBusDriverNotifications = (
	busDriverCode: string,
	onMessage: (event: MessageEvent) => void,
	onError: (error: Event) => void
) => {
	const eventSource = new EventSource(`${import.meta.env.VITE_NOTI_BASE_URL}/bus-driver/${busDriverCode}/stream`, {
		withCredentials: true
	})

	eventSource.onmessage = onMessage
	eventSource.onerror = onError

	return () => {
		eventSource.close()
	}
}

// Obtener notificaciones no aceptadas del conductor
export const getUnacceptedBusDriverNotifications = async (busDriverCode: string): Promise<NotificationResponse[]> => {
	const response = await NOTIFICATION_API.get(`/bus-driver/${busDriverCode}/unaccepted`)
	return response.data.data || []
}

// Aceptar notificación del conductor de bus
export const acceptBusDriverNotification = async (notificationCode: string): Promise<void> => {
	await NOTIFICATION_API.patch(`/bus-driver/${notificationCode}/accept`)
}

// Obtener notificaciones no aceptadas del operador
export const getUnacceptedOperatorNotifications = async (operatorCode: string): Promise<NotificationResponse[]> => {
	const response = await NOTIFICATION_API.get(`/operator/${operatorCode}/unaccepted`)
	return response?.data.data || []
}

// Aceptar notificación del operador
export const acceptOperatorNotification = async (notificationCode: string): Promise<void> => {
	await NOTIFICATION_API.patch(`/operator/${notificationCode}/accept`)
}

export const registerNewBusNotificationListener = async (busDriverCode: string) => {
	const r = await NOTIFICATION_API.post(`/bus-driver/${busDriverCode}/access`)
	return r.data.data || null
}

export const unregisterBusNotificationListener = async (busDriverCode: string, userId: string) =>
	await NOTIFICATION_API.delete(`/bus-driver/${busDriverCode}/access/${userId}`)

export const registerNewCCONotificationListener = async (operatorCode: string) => {
	const r = await NOTIFICATION_API.post(`/operator/${operatorCode}/access`)
	return r.data.data || null
}

export const unregisterCCONotificationListener = async (operatorCode: string, userId: string) =>
	await NOTIFICATION_API.delete(`/operator/${operatorCode}/access/${userId}`)
