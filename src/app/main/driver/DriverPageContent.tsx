import FuseScrollbars from '@fuse/core/FuseScrollbars'
import FuseSvgIcon from '@fuse/core/FuseSvgIcon'
import { StopCircle } from '@mui/icons-material'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import { Button, Card, IconButton, Typography } from '@mui/material'
import { formatDistanceToNow } from 'date-fns/formatDistanceToNow'
import { useDriverLocation } from 'src/app/hooks/useDriverLocation'
import { useDriverNotifications } from 'src/app/hooks/useDriverNotifications'

function DriverPageContent() {
	const { handleClickShareLocation, sharingLocation } = useDriverLocation()
	const { alerts, handleAcceptAlert } = useDriverNotifications()

	return (
		<div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
			<Button
				variant="contained"
				color={!sharingLocation ? 'success' : 'error'}
				onClick={handleClickShareLocation}
				fullWidth
				startIcon={!sharingLocation ? <LocationOnIcon /> : <StopCircle />}
				sx={{ marginBottom: '20px' }}
			>
				{sharingLocation ? 'Pausar' : 'Compartir ubicación'}
			</Button>
			<div className="mb-14" />

			<FuseScrollbars className="flex flex-col p-16 h-full">
				{alerts.length > 0 ? (
					<div className="flex flex-auto flex-col">
						<div
							className="overflow-y-auto"
							style={{ maxHeight: '500px' }}
						>
							{alerts.map((alert, index) => (
								<div
									className="mb-16"
									key={alert.code}
								>
									<Card
										key={index}
										className="relative flex min-h-64 w-full items-center space-x-8 rounded-xl p-20 shadow"
										elevation={0}
									>
										<div className="flex flex-auto flex-col">
											{alert.priority && (
												<Typography
													className={`line-clamp-1 font-semibold ${
														alert.priority === 'High'
															? 'text-red-500'
															: alert.priority === 'Medium'
																? 'text-orange-500'
																: 'text-green-500'
													}`}
												>
													{alert.priority === 'High'
														? 'Alta'
														: alert.priority === 'Medium'
															? 'Media'
															: 'Baja'}
												</Typography>
											)}

											{alert.message && (
												<div
													className="line-clamp-2"
													// eslint-disable-next-line react/no-danger
													dangerouslySetInnerHTML={{ __html: alert.message }}
												/>
											)}

											{alert.createdAt && (
												<Typography className="mt-8 text-sm leading-none opacity-60">
													{formatDistanceToNow(new Date(alert.createdAt), {
														addSuffix: true
													})}
												</Typography>
											)}
										</div>

										<IconButton
											disableRipple
											className="absolute right-0 top-0 p-8"
											color="inherit"
											size="small"
											onClick={() => {
												handleAcceptAlert(alert.code)
											}}
										>
											<FuseSvgIcon
												size={12}
												className="opacity-75"
												color="inherit"
											>
												heroicons-solid:x-mark
											</FuseSvgIcon>
										</IconButton>
									</Card>
								</div>
							))}
						</div>
					</div>
				) : (
					<Typography
						variant="body1"
						style={{ textAlign: 'center', padding: '20px' }}
					>
						No hay más alertas disponibles.
					</Typography>
				)}
			</FuseScrollbars>
		</div>
	)
}

export default DriverPageContent
