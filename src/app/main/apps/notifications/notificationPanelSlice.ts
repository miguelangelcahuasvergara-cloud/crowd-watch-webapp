import { PayloadAction, WithSlice, createSlice } from '@reduxjs/toolkit'
import { NotificationResponse } from '@services/types/NotificationTypes'
import { rootReducer } from 'app/store/lazyLoadedSlices'

type initialStateType = { state: boolean; notifications: NotificationResponse[] }

const initialState: initialStateType = {
	state: false,
	notifications: []
}

/**
 * The notificationPanel state slice.
 */
export const notificationPanelSlice = createSlice({
	name: 'notificationPanel',
	initialState,
	reducers: {
		toggleNotificationPanel: (state) => {
			state.state = !state.state
		},
		openNotificationPanel: (state) => {
			state.state = true
		},
		closeNotificationPanel: (state) => {
			state.state = false
		},
		addNotification: (state, action: PayloadAction<NotificationResponse>) => {
			state.notifications.push({ ...action.payload, name: 'aa' })
		},
		// Acción para limpiar todas las notificaciones
		clearNotifications: (state) => {
			state.notifications = []
		},
		deleteNotification: (state, action: PayloadAction<string>) => {
			state.notifications = state.notifications.filter((notification) => notification.id !== action.payload)
		}
	},
	selectors: {
		selectNotificationPanelState: (state) => state
	}
})

/**
 * Lazy load
 * */
rootReducer.inject(notificationPanelSlice)
const injectedSlice = notificationPanelSlice.injectInto(rootReducer)
declare module 'app/store/lazyLoadedSlices' {
	export interface LazyLoadedSlices extends WithSlice<typeof notificationPanelSlice> {}
}

export const {
	toggleNotificationPanel,
	openNotificationPanel,
	closeNotificationPanel,
	addNotification,
	clearNotifications,
	deleteNotification
} = notificationPanelSlice.actions

export const { selectNotificationPanelState } = injectedSlice.selectors

export default notificationPanelSlice.reducer
