export interface Notification {
	message: string
	priority: 'Low' | 'Medium' | 'High'
	busDriverCode: string
	busDriverOperatorCode: string
}

export interface NotificationResponse {
	[x: string]: string
	id: string
	message: string
	status: string
}
