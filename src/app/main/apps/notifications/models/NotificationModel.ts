import FuseUtils from '@fuse/utils'
import _ from '@lodash'
import { ReactNode } from 'react'

/**
 * The type of the NotificationModel.
 */
export type NotificationModelType = {
	createdAt: any
	id?: string
	icon?: string
	title?: string
	description?: string
	time?: string
	read?: boolean
	variant?: 'success' | 'info' | 'error' | 'warning' | 'alert' | 'primary' | 'secondary'
	link?: string
	image?: string
	children?: ReactNode
	message?: string
	priority?: 'Low' | 'Medium' | 'High'
}

/**
 * The NotificationModel class.
 * Implements NotificationModelProps interface.
 */
function NotificationModel(data: NotificationModelType): NotificationModelType {
	data = {
		createdAt: new Date(),
		...data
	}

	return _.defaults(data, {
		id: FuseUtils.generateGUID(),
		icon: 'heroicons-solid:star',
		title: '',
		description: '',
		time: new Date().toISOString(),
		read: false,
		variant: 'default'
	}) as NotificationModelType
}

export default NotificationModel
