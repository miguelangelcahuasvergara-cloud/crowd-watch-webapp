import PauseCircleOutlineIcon from '@mui/icons-material/PauseCircleOutline'
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline'
import RouteIcon from '@mui/icons-material/Route'
import {
	Box,
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	MenuItem,
	TextField,
	Typography
} from '@mui/material'
import { sendNotificationToBusDriver } from '@services/NotificationService'
import { activateBusMonitoring, deactivateBusMonitoring } from '@services/RTMService'
import { motion } from 'framer-motion'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useSnackbar } from 'notistack'
import { useState } from 'react'
import { MapContainer, Marker, Polyline, Popup, TileLayer } from 'react-leaflet'
import UseJwtAuth from 'src/app/auth/services/useJwtAuth'
import { useRouteSession } from 'src/app/hooks/useRouteSession'
import { addNotification } from '../apps/notifications/notificationPanelSlice'
import Card from './widgets/CardWidget'

const HeaderComponent = ({ placa, ruta = 'Sin ruta', conductor = 'Sin conductor' }) => {
	return (
		<Box
			sx={{
				backgroundColor: '#3E3E3E',
				padding: '20px',
				borderRadius: '10px',
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
				alignItems: 'center',
				marginBottom: '20px'
			}}
		>
			<Typography
				variant="h6"
				sx={{
					color: '#FFFFFF',
					fontWeight: 'bold',
					fontSize: '32px',
					justifyContent: 'flex-start',
					alignItems: 'center'
				}}
			>
				{placa} | {ruta} | {conductor}
			</Typography>
		</Box>
	)
}

function BusDetailContent({ data, selectedRoute, selectedDriver, routeStops = [], busCode }) {
	const { enqueueSnackbar } = useSnackbar()

	const { user } = UseJwtAuth()
	const [openModal, setOpenModal] = useState(false)
	const [alertDetail, setAlertDetail] = useState('')
	const [alertPriority, setAlertPriority] = useState('Low')

	const [monitoringPaused, setMonitoringPaused] = useState(false)

	const { position, markers, block } = useRouteSession(selectedRoute)

	const handleOpenModal = () => setOpenModal(true)
	const handleCloseModal = () => setOpenModal(false)

	const handleSendAlert = () => {
		if (alertDetail) {
			if (!selectedDriver) {
				enqueueSnackbar('Debes seleccionar un conductor', { variant: 'error' })
				return
			}
			sendNotificationToBusDriver({
				message: alertDetail,
				priority: 'Low',
				busDriverCode: selectedDriver,
				busDriverOperatorCode: user.id
			}).then(() => {
				enqueueSnackbar('Alerta enviada', { variant: 'success' })
			})

			addNotification({
				message: alertDetail,
				id: '',
				status: '',
				name: 'aaa'
			})

			setAlertDetail('')
			handleCloseModal()
		}
	}

	const handlePauseMonitoring = () => {
		deactivateBusMonitoring(busCode).then((_) => {
			if (_) {
				enqueueSnackbar('Se ha pausado la monitorización', { variant: 'warning' })
				setMonitoringPaused(true)
			} else {
				enqueueSnackbar('Error al pausar la monitorización', { variant: 'error' })
			}
		})
	}
	const handleResumeMonitoring = () => {
		activateBusMonitoring(busCode).then((_) => {
			if (_) {
				enqueueSnackbar('Se ha reanudado la monitorización', { variant: 'success' })
				setMonitoringPaused(false)
			} else {
				enqueueSnackbar('Error al reanudar la monitorización', { variant: 'error' })
			}
		})
	}

	return (
		<>
			<HeaderComponent
				placa={data.licencePlate}
				ruta={data.route?.name}
				conductor={
					data?.busDriver?.firstName && data?.busDriver?.lastName
						? `${data.busDriver?.firstName} ${data.busDriver?.lastName}`
						: 'Sin conductor'
				}
			/>

			<motion.div
				className=" flex gap-24 w-full mb-5"
				variants={{
					show: {
						transition: {
							staggerChildren: 0.04
						}
					}
				}}
			>
				<motion.div
					variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
					className="md:col-span-2 flex flex-col justify-between w-full"
				>
					{/* Botón para enviar alerta de cambio de ruta con ícono y descripción */}
					<Button
						variant="contained"
						color="primary"
						onClick={handleOpenModal}
						fullWidth
						startIcon={<RouteIcon />}
						style={{ flex: 1, marginBottom: '12px', padding: '12px 16px', minHeight: '150px' }}
					>
						<Box>
							<Typography variant="h6">Enviar alerta de cambio de ruta</Typography>
							<Typography variant="body2">Notifica cualquier cambio inesperado en la ruta</Typography>
						</Box>
					</Button>

					{/* Mostrar botón dependiendo del estado de monitoreo */}
					{monitoringPaused ? (
						<Button
							variant="contained"
							color="success"
							onClick={handleResumeMonitoring}
							fullWidth
							startIcon={<PlayCircleOutlineIcon />}
							style={{ flex: 1, padding: '12px 16px', minHeight: '150px' }}
						>
							<Box>
								<Typography variant="h6">Reanudar monitoreo</Typography>
								<Typography variant="body2">Reactiva el seguimiento del vehículo</Typography>
							</Box>
						</Button>
					) : (
						<Button
							variant="contained"
							color="secondary"
							onClick={handlePauseMonitoring}
							fullWidth
							startIcon={<PauseCircleOutlineIcon />}
							style={{ flex: 1, padding: '12px 16px', minHeight: '150px' }}
						>
							<Box>
								<Typography variant="h6">Pausar monitoreo</Typography>
								<Typography variant="body2">Detén temporalmente el seguimiento del vehículo</Typography>
							</Box>
						</Button>
					)}
				</motion.div>
				<motion.div
					style={{
						maxWidth: '300px',
						width: '100%',
						display: 'flex',
						flexDirection: 'column',
						gap: '16px',
						height: 'auto',
						overflowY: 'auto' // Allows scrolling if the cards don't fit vertically
					}}
				>
					{/* Each card with a fixed height to prevent stretching */}
					<Card
						title="Abordo"
						color="blue"
						data={block}
						isLoading={false}
					/>
				</motion.div>
			</motion.div>
			<motion.div className="flex w-full h-svh">
				{/* Map Container */}
				<motion.div
					style={{
						flex: 1,
						position: 'relative',
						marginTop: '20px',
						marginBottom: '28px'
					}}
				>
					<MapContainer
						center={
							position
								? [position[0], position[1]]
								: routeStops?.length > 0
									? [routeStops[0].latitude, routeStops[0].longitude]
									: [-12.097, -77.0467]
						}
						zoom={15}
						scrollWheelZoom={true}
						style={{ height: '100%', width: '100%' }}
					>
						<TileLayer
							url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
							attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a> contributors'
						/>
						{position && (
							<Marker
								position={position}
								key={'actual_bus'}
								icon={L.divIcon({
									html: `<div style="background-color: #0000FF; color: transparent; padding: 4px; border-radius: 50%; display: flex; justify-content: center; align-items: center;"> 
										&nbsp;
										</div>`,
									iconSize: [20, 20],
									iconAnchor: [10, 10]
								})}
							/>
						)}
						{markers.length > 0 &&
							markers.map((marker, index) => (
								<Marker
									key={index}
									position={marker.position}
									icon={L.divIcon({
										html: `<div style="background-color: #FF0000; color: transparent; padding: 4px; border-radius: 50%; display: flex; justify-content: center; align-items: center;"> 
										&nbsp;
										</div>`,
										iconSize: [20, 20],
										iconAnchor: [10, 10]
									})}
								>
									<Popup>
										<Typography variant="body2">Placa: {marker.placa}</Typography>
										<Typography variant="body2">
											Ocupacion: {marker.currentOccupancy || 0}
										</Typography>
									</Popup>
								</Marker>
							))}
						{routeStops?.length > 1 && (
							<Polyline
								positions={routeStops.map((stop) => [stop.latitude, stop.longitude])}
								color="red"
								weight={8}
								opacity={0.7}
								key={'route_polyline'}
							/>
						)}
					</MapContainer>
				</motion.div>

				{/* Alerts/Notifications Section */}
			</motion.div>

			{/* Sección de botones y notificaciones */}

			{/* Modal para configurar alerta de cambio de ruta */}
			<Dialog
				open={openModal}
				onClose={handleCloseModal}
			>
				<DialogTitle>Configurar alerta de cambio de ruta</DialogTitle>
				<DialogContent>
					<TextField
						autoFocus
						margin="dense"
						label="Detalle"
						fullWidth
						value={alertDetail}
						onChange={(e) => setAlertDetail(e.target.value)}
					/>
					<TextField
						select
						margin="dense"
						label="Prioridad"
						fullWidth
						value={alertPriority}
						onChange={(e) => setAlertPriority(e.target.value)}
					>
						<MenuItem value="Low">Baja</MenuItem>
						<MenuItem value="Medium">Media</MenuItem>
						<MenuItem value="High">Alta</MenuItem>
					</TextField>
				</DialogContent>
				<DialogActions>
					<Button
						onClick={handleCloseModal}
						color="primary"
					>
						Cancelar
					</Button>
					<Button
						onClick={handleSendAlert}
						color="primary"
					>
						Enviar alerta
					</Button>
				</DialogActions>
			</Dialog>
		</>
	)
}

export default BusDetailContent
