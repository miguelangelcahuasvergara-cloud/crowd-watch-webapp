import FuseLoading from '@fuse/core/FuseLoading'
import FuseSvgIcon from '@fuse/core/FuseSvgIcon'
import {
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	IconButton,
	Paper,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	TextField,
	Typography
} from '@mui/material'
import { createBus, deleteBus, getBusOfOrganization, updateBus } from '@services/BARMService'
import clsx from 'clsx'
import { useSnackbar } from 'notistack'
import { memo, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import UseJwtAuth from 'src/app/auth/services/useJwtAuth'

function BusFleetTable() {
	const { enqueueSnackbar } = useSnackbar()
	const { user } = UseJwtAuth()
	const [open, setOpen] = useState(false)
	const [editBus, setEditBus] = useState(null)
	const [newBus, setNewBus] = useState({
		placa: '',
		capacidad: 0
	})
	const [isLoading, setIsLoading] = useState(true)
	const [data, setData] = useState({ columns: [], rows: [] })
	const navigate = useNavigate()

	useEffect(() => {
		if (user) {
			setIsLoading(true)
			getBusOfOrganization(user.organizationCode)
				.then((_) => {
					setData(_)
				})
				.finally(() => setIsLoading(false))
		}
	}, [user])

	const handleOpen = (bus = null) => {
		if (bus) {
			setEditBus(bus)
			setNewBus({ placa: bus.placa, capacidad: bus.capacidad })
		} else {
			setEditBus(null)
			setNewBus({ placa: '', capacidad: 0 })
		}
		setOpen(true)
	}

	const handleClose = () => {
		setOpen(false)
	}

	const handleChange = (e) => {
		const { name, value } = e.target
		setNewBus((prev) => ({ ...prev, [name]: value }))
	}

	const handleSubmit = () => {
		if (newBus.capacidad > 50 || newBus.capacidad < 30) {
			handleClose()
			enqueueSnackbar('La capacidad del bus debe ser entre 30 y 50', {
				variant: 'error'
			})
			return
		}
		if (data.rows.some((row) => row.placa === newBus.placa)) {
			handleClose()
			enqueueSnackbar('La placa del bus ya existe', {
				variant: 'error'
			})
			return
		}
		createBus(user.organizationCode, {
			licencePlate: newBus.placa,
			capacity: newBus.capacidad,
			status: 'Disponible'
		}).then((_) => {
			handleClose()
			enqueueSnackbar('Bus creado correctamente', {
				variant: 'success'
			})
			setData((prev) => ({
				...prev,
				rows: [
					...prev.rows,
					{
						id: _.code,
						placa: _.licencePlate,
						ruta: 'No asignada',
						capacidad: _.capacity,
						conductor: 'No asignado',
						estado: _.status
					}
				]
			}))
		})
	}

	const handleEditSubmit = () => {
		if (newBus.capacidad > 50 || newBus.capacidad < 30) {
			handleClose()
			enqueueSnackbar('La capacidad del bus debe ser entre 30 y 50', {
				variant: 'error'
			})
			return
		}
		if (data.rows.some((row) => row.placa === newBus.placa && row.id !== editBus.id)) {
			handleClose()
			enqueueSnackbar('La placa del bus ya existe', {
				variant: 'error'
			})
			return
		}
		updateBus(editBus.id, {
			code: editBus.id,
			licencePlate: newBus.placa,
			capacity: newBus.capacidad,
			status: 'Disponible'
		})
			.then((_) => {
				if (_) {
					setData((prev) => ({
						...prev,
						rows: prev.rows.map((row) => {
							if (row.id === editBus.id) {
								return {
									...row,
									placa: newBus.placa,
									capacidad: newBus.capacidad
								}
							}
							return row
						})
					}))
					enqueueSnackbar('Edición guardada correctamente', {
						variant: 'success'
					})
				}
			})
			.catch(() => {
				enqueueSnackbar('Error al editar el bus', {
					variant: 'error'
				})
			})
		setEditBus(null)
		handleClose()
	}

	const handleDelete = (id) => {
		deleteBus(id)
			.then((r) => {
				if (r) {
					enqueueSnackbar('Bus eliminado correctamente', {
						variant: 'success'
					})
					setData((prev) => ({
						...prev,
						rows: prev.rows.filter((row) => row.id !== id)
					}))
				}
			})
			.catch(() => {
				enqueueSnackbar('Error al eliminar el bus', {
					variant: 'error'
				})
			})
	}

	return (
		<Paper className="flex flex-col flex-auto p-24 shadow rounded-xl overflow-hidden">
			{isLoading ? (
				<FuseLoading />
			) : data?.rows?.length > 0 ? (
				<>
					<div className="flex items-center justify-between">
						<div>
							<Typography className="text-lg font-medium tracking-tight leading-6 truncate">
								Flota de buses
							</Typography>
							<Typography
								className="font-medium"
								color="text.secondary"
							>
								{data?.rows?.length} buses registrados en la flota
							</Typography>
						</div>
						{user.role === 'Admin' && (
							<Button
								variant="contained"
								color="primary"
								onClick={() => handleOpen()}
								startIcon={<FuseSvgIcon>heroicons-outline:plus-circle</FuseSvgIcon>}
							>
								Agregar Bus
							</Button>
						)}
					</div>
					<div className="table-responsive mt-24">
						<Table className="table simple w-full min-w-full">
							<TableHead>
								<TableRow>
									{data?.columns?.map((column, index) => (
										<TableCell key={index}>
											<Typography
												color="text.secondary"
												className="font-semibold text-md whitespace-nowrap"
											>
												{column}
											</Typography>
										</TableCell>
									))}
									<TableCell>
										<Typography
											color="text.secondary"
											className="font-semibold text-md whitespace-nowrap"
										>
											Acciones
										</Typography>
									</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{data?.rows?.map((row, index) => (
									<TableRow key={index}>
										{Object.entries(row).map(([key, value]) => {
											if (key === 'id') return null
											if (key === 'estado') {
												return (
													<TableCell key={key}>
														<Typography
															className={clsx(
																'inline-flex items-center font-bold text-10 px-10 py-2 rounded-full tracking-wide uppercase',
																value === 'Disponible' &&
																	'bg-green-50 text-green-800 dark:bg-green-600 dark:text-green-50',
																value === 'No Disponible' &&
																	'bg-red-100 text-red-800 dark:bg-red-600 dark:text-red-50'
															)}
														>
															{String(value)}
														</Typography>
													</TableCell>
												)
											}
											return (
												<TableCell key={key}>
													<Typography>{String(value)}</Typography>
												</TableCell>
											)
										})}
										<TableCell>
											{user.role === 'Admin' && (
												<>
													<IconButton
														aria-label="edit bus"
														onClick={() => handleOpen(row)}
													>
														<FuseSvgIcon color="success">
															heroicons-outline:pencil
														</FuseSvgIcon>
													</IconButton>
													<IconButton
														aria-label="delete bus"
														onClick={() => handleDelete(row.id)}
													>
														<FuseSvgIcon color="error">heroicons-outline:trash</FuseSvgIcon>
													</IconButton>
												</>
											)}
											<IconButton
												aria-label="view details"
												onClick={() => navigate(`/bus-detail/${row.id}`)}
											>
												<FuseSvgIcon color="info">
													heroicons-outline:chevron-double-right
												</FuseSvgIcon>
											</IconButton>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				</>
			) : (
				<div className="flex flex-col flex-auto items-center justify-center h-96">
					<Typography
						className="-mb-16 text-md font-medium sm:text-xl"
						color="text.secondary"
					>
						No hay buses disponibles
					</Typography>
				</div>
			)}
			<Dialog
				open={open}
				onClose={handleClose}
			>
				<DialogTitle>{editBus ? 'Editar Bus' : 'Agregar Nuevo Bus'}</DialogTitle>
				<DialogContent>
					<TextField
						margin="dense"
						label="Placa"
						type="text"
						fullWidth
						name="placa"
						value={newBus.placa}
						onChange={handleChange}
					/>
					<TextField
						margin="dense"
						label="Capacidad"
						type="number"
						fullWidth
						name="capacidad"
						value={newBus.capacidad}
						onChange={handleChange}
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
						onClick={editBus ? handleEditSubmit : handleSubmit}
						color="primary"
					>
						Guardar
					</Button>
				</DialogActions>
			</Dialog>
		</Paper>
	)
}

export default memo(BusFleetTable)
