import { DeleteOutlined, EditOutlined, MapOutlined, Person2Outlined } from '@mui/icons-material'
import {
	Box,
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Divider,
	FormControl,
	IconButton,
	InputLabel,
	MenuItem,
	Modal,
	Paper,
	Select,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	TextField,
	Typography
} from '@mui/material'
import {
	addBusStopsToRoute,
	createRoute,
	deleteRoute,
	getBusStopsByRoute,
	getRoutes,
	updateRoute
} from '@services/BARMService'
import 'leaflet/dist/leaflet.css'
import { useSnackbar } from 'notistack'
import { memo, useCallback, useEffect, useState } from 'react'
import { MapContainer, Polyline, TileLayer, useMapEvents } from 'react-leaflet'

// Estilo para los modales
const modalStyle = {
	position: 'absolute',
	top: '50%',
	left: '50%',
	transform: 'translate(-50%, -50%)',
	width: '90%',
	maxWidth: 800,
	bgcolor: 'background.paper',
	boxShadow: 24,
	p: 4
}

const RouteMap = memo(
	({
		segments,
		addSegment,
		isEditing
	}: {
		segments: [number, number][]
		addSegment: (newSegment: [number, number]) => void
		isEditing: boolean
	}) => {
		useMapEvents({
			click: ({ latlng }) => {
				if (isEditing) addSegment([latlng.lat, latlng.lng])
			}
		})

		return (
			<>
				<TileLayer
					url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
					attribution="&copy; OpenStreetMap contributors"
				/>
				{segments?.length > 1 ? (
					<Polyline
						positions={segments}
						color="blue"
					/>
				) : null}
			</>
		)
	}
)

const EditRouteModal = ({ open, handleClose, route }) => {
	const { enqueueSnackbar } = useSnackbar()
	const [segments, setSegments] = useState<[number, number][] | null>([])
	const [stops, setStops] = useState<
		{ code: string; name: string; latitude: number; longitude: number; position: number }[]
	>([])
	const [isEditing, setIsEditing] = useState(false)
	const [center, setCenter] = useState<[number, number]>([-12.097, -77.0467]) // Estado para el centro del mapa
	const [zoom, setZoom] = useState(13) // Estado para el zoom del mapa

	useEffect(() => {
		if (route && open) {
			setSegments([])
			setStops([])
			getBusStopsByRoute(route.id).then((res) => {
				const busStops = res.data.map((busStop) => ({
					code: busStop.code,
					name: busStop.name,
					latitude: parseFloat(busStop.latitude),
					longitude: parseFloat(busStop.longitude),
					position: busStop.position
				}))
				setStops(busStops)
				if (busStops.length > 0) {
					setSegments(busStops.map((stop) => [stop.latitude, stop.longitude]))
					setCenter([busStops[busStops.length - 1].latitude, busStops[busStops.length - 1].longitude])
					setZoom(20)
				} else {
					setSegments([])
					setCenter([-12.097, -77.0467])
					setZoom(13)
				}
			})
		}
	}, [route, open])

	useEffect(() => {
		if (stops.length > 0) {
			setCenter([stops[0].latitude, stops[0].longitude])
			setZoom(20)
		} else {
			setCenter([-12.097, -77.0467])
			setZoom(13)
		}
	}, [stops])

	const save = () => {
		const busStopsData = stops.map((stop) => ({
			name: stop.name,
			latitude: stop.latitude,
			longitude: stop.longitude
		}))

		addBusStopsToRoute(route?.id, busStopsData)
			.then(() => {
				handleClose()
				enqueueSnackbar('Ruta guardada correctamente', { variant: 'success' })
			})
			.catch(() => {
				enqueueSnackbar('Error al guardar la ruta', { variant: 'error' })
			})
	}

	const deleteStop = (code: string) => {
		const updatedStops = stops.filter((stop) => stop.code !== code)
		setStops(updatedStops)
		setSegments(updatedStops.map((stop) => [stop.latitude, stop.longitude]))
	}

	const deleteAllStops = () => {
		setStops([])
		setSegments([])
		setCenter([-12.097, -77.0467])
		setZoom(13)
	}

	const addSegment = (newSegment: [number, number]) => {
		const newStop = {
			code: `stop-${stops.length + 1}`,
			name: `Parada ${stops.length + 1}`,
			latitude: newSegment[0],
			longitude: newSegment[1],
			position: stops.length + 1
		}
		setStops((prevStops) => [...prevStops, newStop])
		setSegments((prevSegments) => [...(prevSegments || []), newSegment])
	}

	return (
		<Modal
			open={open}
			onClose={() => {
				setSegments([])
				setStops([])
				handleClose()
			}}
		>
			<Box sx={modalStyle}>
				<Typography
					variant="h6"
					component="h2"
					gutterBottom
				>
					Editar Mapa de la Ruta: {route?.name}
				</Typography>
				<Divider sx={{ mb: 2 }} />

				<Button
					variant="outlined"
					color={isEditing ? 'secondary' : 'primary'}
					fullWidth
					onClick={() => setIsEditing(!isEditing)}
					sx={{ mb: 2 }}
				>
					{isEditing ? 'Desactivar Modo Edición' : 'Activar Modo Edición'}
				</Button>

				<Box sx={{ height: 400, width: '100%' }}>
					<MapContainer
						center={center} // Usa el estado `center`
						zoom={zoom} // Usa el estado `zoom`
						style={{ height: '100%', width: '100%' }}
					>
						<RouteMap
							segments={segments}
							addSegment={addSegment}
							isEditing={isEditing}
						/>
					</MapContainer>
				</Box>

				<Typography
					variant="subtitle1"
					sx={{ mt: 2 }}
				>
					Paradas
				</Typography>

				<TableContainer
					component={Paper}
					sx={{ maxHeight: 200, overflowY: 'auto' }}
				>
					<Table stickyHeader>
						<TableHead>
							<TableRow>
								<TableCell>Nombre</TableCell>
								<TableCell>Latitud</TableCell>
								<TableCell>Longitud</TableCell>
								<TableCell>Acciones</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{stops.length > 0 ? (
								stops.map((stop) => (
									<TableRow key={stop.code}>
										<TableCell>{stop.name}</TableCell>
										<TableCell>{stop.latitude}</TableCell>
										<TableCell>{stop.longitude}</TableCell>
										<TableCell>
											<IconButton
												color="error"
												onClick={() => deleteStop(stop.code)}
											>
												<DeleteOutlined />
											</IconButton>
										</TableCell>
									</TableRow>
								))
							) : (
								<TableRow>
									<TableCell
										colSpan={4}
										align="center"
									>
										No hay paradas disponibles
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</TableContainer>

				<Button
					variant="outlined"
					color="error"
					fullWidth
					sx={{ mt: 2 }}
					onClick={deleteAllStops}
				>
					Eliminar Todas las Paradas
				</Button>

				<Button
					variant="contained"
					fullWidth
					sx={{ mt: 2 }}
					onClick={save}
				>
					Guardar Cambios
				</Button>
			</Box>
		</Modal>
	)
}

// Modal de Creación y Edición de Ruta
const CreateEditRouteModal = ({ open, handleClose, route, setRoute, onSave }) => {
	return (
		<Dialog
			open={open}
			onClose={handleClose}
		>
			<DialogTitle>{route ? 'Editar Ruta' : 'Crear Ruta'}</DialogTitle>
			<DialogContent>
				<TextField
					label="Nombre"
					fullWidth
					margin="dense"
					name="name"
					value={route?.name || ''}
					onChange={(e) => {
						setRoute({ ...route, name: e.target.value })
					}}
				/>
				<TextField
					label="Descripción"
					fullWidth
					margin="dense"
					name="description"
					value={route?.description || ''}
					onChange={(e) => {
						setRoute({ ...route, description: e.target.value })
					}}
				/>
			</DialogContent>
			<DialogActions>
				<Button
					onClick={handleClose}
					color="secondary"
				>
					Cancelar
				</Button>
				<Button
					onClick={onSave}
					color="primary"
				>
					Guardar
				</Button>
			</DialogActions>
		</Dialog>
	)
}

const AddCCOModal = ({ open, handleClose, ccos, route }) => {
	const { enqueueSnackbar } = useSnackbar()
	const [ccoId, setCcoId] = useState('')
	useEffect(() => {
		if (route?.centerControlOperatorCode) {
			setCcoId(route?.centerControlOperatorCode || '')
		}
	}, [route])

	return (
		<Dialog
			open={open}
			onClose={handleClose}
		>
			<DialogTitle>{`Agregar Operador de Centro de Control a la ruta ${route?.name || 'Sin nombre'}`}</DialogTitle>
			<DialogContent>
				<FormControl
					fullWidth
					margin="dense"
				>
					<InputLabel id="cco-select-label">Operador de Centro de Control</InputLabel>
					<Select
						labelId="cco-select-label"
						id="cco-select"
						value={ccoId}
						onChange={(e) => setCcoId(e.target.value)}
						label="Operador de Centro de Control"
					>
						{ccos.map((cco) => (
							<MenuItem
								key={cco.id}
								value={cco.id}
							>
								{`${cco.firstName} ${cco.lastName}`}
							</MenuItem>
						))}
					</Select>
				</FormControl>
			</DialogContent>
			<DialogActions>
				<Button
					onClick={handleClose}
					color="secondary"
				>
					Cancelar
				</Button>
				<Button
					onClick={() => {
						updateRoute(route.id, {
							name: route.name,
							description: route.description,
							centerControlOperatorCode: ccoId,
							id: ''
						}).then(() => {
							enqueueSnackbar('CCO asignado correctamente', { variant: 'success' })
							handleClose()
						})
						handleClose()
					}}
					color="primary"
				>
					Guardar
				</Button>
			</DialogActions>
		</Dialog>
	)
}

// Routes table with map editor
const RoutesTable = ({
	organizationCode,
	routes,
	users,
	setRoutes
}: {
	organizationCode: string
	routes: any[]
	users: any[]
	setRoutes: (value: any) => void
}) => {
	const { enqueueSnackbar } = useSnackbar()
	const [selectedRoute, setSelectedRoute] = useState(null)
	const [openMapModal, setOpenMapModal] = useState(false)
	const [openCCOModal, setOpenCCOModal] = useState(false)
	const [openEditModal, setOpenEditModal] = useState(false)

	const handleDeleteRoute = useCallback((id) => {
		deleteRoute(id)
			.then(() => {
				setRoutes((prev) => prev.filter((route) => route.id !== id))
				enqueueSnackbar('Ruta eliminada correctamente', { variant: 'success' })
			})
			.catch(() => {
				enqueueSnackbar('Error al eliminar la ruta', { variant: 'error' })
			})
	}, [])

	const handleSaveRoute = () => {
		let route = selectedRoute
		if (route.id) {
			updateRoute(route.id, {
				name: route.name,
				description: route.description,
				centerControlOperatorCode: route.centerControlOperatorCode,
				id: route.id
			})
				.then((res) => {
					if (res) {
						enqueueSnackbar('Ruta actualizada correctamente', { variant: 'success' })
					}
				})
				.catch((error) => {
					console.log(error)
					enqueueSnackbar('Error al actualizar la ruta,debes ingresar un nombre unico', { variant: 'error' })
				})
				.finally(() => {
					setOpenEditModal(false)
				})
			setRoutes((prev) => prev.map((r) => (r.id === route.id ? route : r)))
		} else {
			createRoute(
				{
					name: route.name,
					description: route.description,
					id: ''
				},
				organizationCode
			)
				.then((_) => {
					if (_) {
						getRoutes(organizationCode).then(setRoutes)
						enqueueSnackbar('Ruta creada correctamente', { variant: 'success' })
					}
					setOpenEditModal(false)
				})
				.catch((error) => {
					console.log(error)
					enqueueSnackbar('Error al crear la ruta,debes ingresar un nombre unico', { variant: 'error' })
				})
				.finally(() => {
					setOpenEditModal(false)
				})
		}
	}

	return (
		<div>
			<Stack
				direction="row"
				justifyContent="space-between"
				alignItems="center"
				sx={{ mb: 3 }}
			>
				<Typography variant="h6">Gestión de Rutas</Typography>
				<Button
					variant="contained"
					color="primary"
					onClick={() => {
						setSelectedRoute(null)
						setOpenEditModal(true)
					}}
				>
					Agregar Ruta
				</Button>
			</Stack>

			<TableContainer component={Paper}>
				<Table>
					<TableHead>
						<TableRow>
							{['Nombre', 'Descripción', 'Acciones'].map((header) => (
								<TableCell key={header}>{header}</TableCell>
							))}
						</TableRow>
					</TableHead>
					<TableBody>
						{routes.length === 0 ? (
							<TableRow>
								<TableCell
									colSpan={4}
									align="center"
								>
									No hay rutas disponibles
								</TableCell>
							</TableRow>
						) : (
							routes.map((route) => (
								<TableRow key={route.id}>
									<TableCell>{route.name}</TableCell>
									<TableCell>{route.description}</TableCell>
									<TableCell>
										<IconButton
											color="primary"
											onClick={() => {
												setSelectedRoute(route)
												setOpenMapModal(true)
											}}
										>
											<MapOutlined />
										</IconButton>
										<IconButton
											color="warning"
											onClick={() => {
												setSelectedRoute(route)
												setOpenEditModal(true)
											}}
										>
											<EditOutlined />
										</IconButton>
										<IconButton
											color="error"
											onClick={() => handleDeleteRoute(route.id)}
										>
											<DeleteOutlined />
										</IconButton>

										<IconButton
											color="primary"
											onClick={() => {
												setSelectedRoute(route)
												setOpenCCOModal(true)
											}}
										>
											<Person2Outlined />
										</IconButton>
									</TableCell>
								</TableRow>
							))
						)}
					</TableBody>
				</Table>
			</TableContainer>

			<EditRouteModal
				open={openMapModal}
				handleClose={() => {
					setOpenMapModal(false)
				}}
				route={selectedRoute}
			/>
			<CreateEditRouteModal
				open={openEditModal}
				handleClose={() => {
					setOpenEditModal(false)
				}}
				route={selectedRoute}
				setRoute={setSelectedRoute}
				onSave={handleSaveRoute}
			/>

			<AddCCOModal
				open={openCCOModal}
				handleClose={() => {
					setOpenCCOModal(false)
				}}
				ccos={users}
				route={selectedRoute}
			/>
		</div>
	)
}

export default RoutesTable
