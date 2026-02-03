import FuseScrollbars from '@fuse/core/FuseScrollbars'
import FuseSvgIcon from '@fuse/core/FuseSvgIcon'
import _ from '@lodash'
import IconButton from '@mui/material/IconButton'
import { styled } from '@mui/material/styles'
import SwipeableDrawer from '@mui/material/SwipeableDrawer'
import Typography from '@mui/material/Typography'
import { acceptOperatorNotification } from '@services/NotificationService'
import { useAppDispatch, useAppSelector } from 'app/store/hooks'
import { useSnackbar } from 'notistack'
import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
import { useOperatorNotifications } from 'src/app/hooks/useOperatorNotifications'
import { RootState } from '../../../../app/store/store'
import NotificationCard from './NotificationCard'
import {
	closeNotificationPanel,
	deleteNotification,
	selectNotificationPanelState,
	toggleNotificationPanel
} from './notificationPanelSlice'

const StyledSwipeableDrawer = styled(SwipeableDrawer)(({ theme }) => ({
	'& .MuiDrawer-paper': {
		backgroundColor: theme.palette.background.default,
		width: 320
	}
}))

/**
 * The notification panel.
 */
function NotificationPanel() {
	const location = useLocation()
	const dispatch = useAppDispatch()
	const state = useAppSelector(selectNotificationPanelState)
	const notifications = useSelector((state: RootState) =>
		state.notificationPanel.notifications.map((notification) => ({
			...notification,
			createdAt: new Date(notification.createdAt)
		}))
	)

	const { enqueueSnackbar } = useSnackbar()

	const noti = useOperatorNotifications()

	useEffect(() => {
		if (state) {
			dispatch(closeNotificationPanel())
		}
	}, [location, dispatch])

	function handleClose() {
		dispatch(closeNotificationPanel())
	}

	function handleDismiss(id: string) {
		acceptOperatorNotification(id)
			.then(() => {
				dispatch(deleteNotification(id))
			})
			.catch((error) => {
				enqueueSnackbar('Error al aceptar la notificación', { variant: 'error' })
			})
	}

	// function handleDismissAll() {
	// 	dispatch(clearNotifications())
	// }

	// if (isLoading) {
	// 	return <FuseLoading />
	// }

	return (
		<StyledSwipeableDrawer
			open={state.state}
			anchor="right"
			onOpen={() => dispatch(closeNotificationPanel())}
			onClose={() => dispatch(toggleNotificationPanel())}
			disableSwipeToOpen
		>
			<IconButton
				className="absolute right-0 top-0 z-999 m-4"
				onClick={handleClose}
				size="large"
			>
				<FuseSvgIcon color="action">heroicons-outline:x-mark</FuseSvgIcon>
			</IconButton>

			<FuseScrollbars className="flex flex-col p-16 h-full">
				{notifications.length > 0 ? (
					<div className="flex flex-auto flex-col">
						<div className="mb-36 flex items-end justify-between pt-136">
							<Typography className="text-4xl font-semibold leading-none">Alertas</Typography>
							{/* <Typography
								className="cursor-pointer text-md underline"
								color="secondary"
								onClick={handleDismissAll}
							>
								dismiss all
							</Typography> */}
						</div>

						{_.orderBy(notifications, ['createdAt'], ['desc']).map((item) => (
							<NotificationCard
								key={item.id}
								className="mb-16"
								item={item}
								onClose={handleDismiss}
							/>
						))}
					</div>
				) : (
					<div className="flex flex-1 items-center justify-center p-16">
						<Typography
							className="text-center text-xl"
							color="text.secondary"
						>
							No hay notificaciones por ahora
						</Typography>
					</div>
				)}
			</FuseScrollbars>
		</StyledSwipeableDrawer>
	)
}

export default NotificationPanel
