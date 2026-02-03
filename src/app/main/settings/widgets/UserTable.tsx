import { DeleteOutline, EditOutlined } from '@mui/icons-material'
import {
	Box,
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	FormControl,
	IconButton,
	InputLabel,
	MenuItem,
	Paper,
	Select,
	SelectChangeEvent,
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
import { updateBusDriver } from '@services/BARMService'
import { deleteUser, getCenterControlOperatorsAndBusDrivers, registerUser, updateUser } from '@services/IAAMService'
import { useSnackbar } from 'notistack'
import { useEffect, useState } from 'react'

interface User {
	id?: string
	firstName: string
	lastName: string
	role: string
	organizationCode: string
	emailAddress: string
	username: string
	mustActivateRealTimeLocation: boolean
	licenseNumber?: string
	password?: string
}

// Constantes para roles y etiquetas de color de estado
const ROLS = [
	{ label: 'Operador del centro de control', value: 'Control center operator' },
	{ label: 'Conductor de autobús', value: 'Bus driver' }
]

const STATUS_COLOR_MAP = {
	Disponible: '#4caf50',
	Activo: '#ffeb3b',
	Inactivo: '#f44336',
	'Conductor de autobús': '#2196f3',
	'Operador del centro de control': '#ff9800'
}

// Utilidad para castear roles al español
const castRole = (role: string) => {
	switch (role) {
		case 'Control center operator':
			return 'Operador del centro de control'
		case 'Bus driver':
			return 'Conductor de autobús'
		default:
			return role
	}
}

// Utilidad para generar el username en base a nombre, apellido y rol
const generateUsername = (firstName: string, lastName: string, role: string) => {
	const roleInitials = role
		.split(' ')
		.map((word) => word[0])
		.join('')
	return `${firstName.replace(/\s/g, '_')}_${lastName.replace(/\s/g, '_')}_${roleInitials}`.toUpperCase()
}

// Componente para las etiquetas de estado
const StatusTag = ({ status }: { status: string }) => (
	<Box
		component="span"
		sx={{
			backgroundColor: STATUS_COLOR_MAP[status] || 'gray',
			color: 'white',
			padding: '0.3em 0.6em',
			borderRadius: '0.2em'
		}}
	>
		{status}
	</Box>
)

const UserFormModal = ({
	open,
	onClose,
	onSave,
	user,
	setUser,
	ccos,
	isEditMode
}: {
	open: boolean
	onClose: () => void
	onSave: () => void
	user: User | null
	setUser: (value: User | ((prev: User | null) => User | null)) => void
	ccos: User[] | null
	isEditMode: boolean
}) => {
	const handleChange = (
		event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | SelectChangeEvent<unknown>
	) => {
		const { name, value } = event.target
		setUser((prev: User | null) => {
			if (!prev) return null
			const updatedUser = { ...prev, [name]: value }

			if (['firstName', 'lastName', 'role'].includes(name)) {
				updatedUser.username = generateUsername(updatedUser.firstName, updatedUser.lastName, updatedUser.role)
			}

			if (name === 'role') {
				updatedUser.mustActivateRealTimeLocation = value === 'Bus driver'
			}

			return updatedUser
		})
	}

	return (
		<Dialog
			open={open}
			onClose={onClose}
		>
			<DialogTitle>{isEditMode ? 'Editar Usuario' : 'Agregar Usuario'}</DialogTitle>
			<DialogContent>
				<TextField
					margin="dense"
					label="Nombre"
					type="text"
					fullWidth
					name="firstName"
					value={user?.firstName || ''}
					onChange={handleChange}
				/>
				<TextField
					margin="dense"
					label="Apellido"
					type="text"
					fullWidth
					name="lastName"
					value={user?.lastName || ''}
					onChange={handleChange}
				/>
				<TextField
					margin="dense"
					label="Correo Electrónico"
					type="email"
					fullWidth
					name="emailAddress"
					value={user?.emailAddress || ''}
					onChange={handleChange}
					disabled={isEditMode} // Deshabilitado al editar
				/>
				<FormControl
					fullWidth
					margin="dense"
				>
					<InputLabel>Rol</InputLabel>
					<Select
						name="role"
						value={user?.role || ''}
						onChange={handleChange}
						disabled={isEditMode} // Deshabilitado al editar
					>
						{ROLS.map((role) => (
							<MenuItem
								key={role.value}
								value={role.value}
							>
								{role.label}
							</MenuItem>
						))}
					</Select>
				</FormControl>
				{user && user.role === 'Bus driver' && (
					<>
						<TextField
							margin="dense"
							label="Licencia de Conducir"
							type="text"
							fullWidth
							name="licenseNumber"
							value={user?.licenseNumber || ''}
							onChange={handleChange}
						/>
					</>
				)}

				<TextField
					margin="dense"
					label="Contraseña"
					type="text"
					fullWidth
					name="password"
					value={user?.password || ''}
					onChange={handleChange}
				/>
			</DialogContent>
			<DialogActions>
				<Button
					onClick={onClose}
					color="secondary"
				>
					Cancelar
				</Button>
				<Button
					onClick={onSave}
					color="primary"
				>
					{isEditMode ? 'Guardar Cambios' : 'Agregar Usuario'}
				</Button>
			</DialogActions>
		</Dialog>
	)
}

// Tabla de gestión de usuarios
const UserTable = ({
	organizationCode,
	users,
	setUsers
}: {
	organizationCode: string
	users: User[]
	setUsers: (users: User[]) => void
}) => {
	const { enqueueSnackbar } = useSnackbar()
	const [showModal, setShowModal] = useState(false)
	const [currentUser, setCurrentUser] = useState<User | null>(null)
	const [ccos, setCcos] = useState<User[] | null>(null)

	useEffect(() => {
		setCcos(users.filter((u) => u.role === 'Control center operator'))
	}, [users])

	const openModal = (user: User | null) => {
		if (user) {
			// Modo edición
			setCurrentUser(user)
		} else {
			// Modo creación
			setCurrentUser({
				firstName: '',
				lastName: '',
				role: '',
				organizationCode: organizationCode,
				emailAddress: '',
				username: '',
				mustActivateRealTimeLocation: false
			})
		}
		setShowModal(true)
	}

	const handleSave = async () => {
		if (!currentUser) return

		if (currentUser.id) {
			if (currentUser.role === 'Bus driver') {
				// Editar bus driver
				const toUpdate = {
					code: currentUser.id,
					firstName: currentUser.firstName,
					lastName: currentUser.lastName,
					licenseNumber: currentUser.licenseNumber,
					password: currentUser.password
				}
				updateBusDriver(currentUser.id, toUpdate)
					.then(() => {
						enqueueSnackbar('Usuario actualizado con éxito', { variant: 'success' })
						getCenterControlOperatorsAndBusDrivers(organizationCode).then(setUsers)
						setShowModal(false)
					})
					.catch(() => {
						setShowModal(false)
						enqueueSnackbar('Error al actualizar el usuario', { variant: 'error' })
					})
			} else {
				const toUpdate = {
					firstName: currentUser.firstName,
					lastName: currentUser.lastName,
					emailAddress: currentUser.emailAddress,
					username: currentUser.username,
					role: currentUser.role,
					password: currentUser.password
				}
				updateUser(currentUser.id, toUpdate)
					.then((success) => {
						if (success) {
							enqueueSnackbar('Usuario actualizado con éxito', { variant: 'success' })
							getCenterControlOperatorsAndBusDrivers(organizationCode).then(setUsers)
							setShowModal(false)
						}
					})
					.catch(() => {
						enqueueSnackbar('Error al actualizar el usuario', { variant: 'error' })
						setShowModal(false)
					})
			}
		} else {
			// Crear usuario
			registerUser({ ...currentUser })
				.then((success) => {
					if (success) {
						getCenterControlOperatorsAndBusDrivers(organizationCode).then(setUsers)
						setShowModal(false)
						enqueueSnackbar('Usuario registrado con éxito', { variant: 'success' })
					}
				})
				.catch(() => {
					setShowModal(false)
					enqueueSnackbar('Error al registrar el usuario', { variant: 'error' })
				})
		}
	}

	const handleDelete = (id: string) => {
		deleteUser(id).then((success) => {
			if (success) {
				enqueueSnackbar('Usuario eliminado con éxito', { variant: 'success' })
				getCenterControlOperatorsAndBusDrivers(organizationCode).then(setUsers)
			} else {
				enqueueSnackbar('Error al eliminar el usuario', { variant: 'error' })
			}
		})
	}

	return (
		<div>
			<Stack
				direction="row"
				justifyContent="space-between"
				alignItems="center"
				sx={{ mb: 3 }}
			>
				<Typography variant="h6">Gestión de Usuarios</Typography>
				<Button
					variant="contained"
					color="primary"
					onClick={() => openModal(null)} // Abrir modal para crear usuario
				>
					Agregar Usuario
				</Button>
			</Stack>

			<TableContainer
				component={Paper}
				sx={{ mb: 4 }}
			>
				<Table>
					<TableHead>
						<TableRow>
							{['Nombre', 'Email', 'Rol', 'Acciones'].map((header) => (
								<TableCell key={header}>{header}</TableCell>
							))}
						</TableRow>
					</TableHead>
					<TableBody>
						{users.length === 0 ? (
							<TableRow>
								<TableCell
									colSpan={4}
									align="center"
								>
									No hay usuarios disponibles
								</TableCell>
							</TableRow>
						) : (
							users.map((user) => (
								<TableRow key={user.id}>
									<TableCell>
										{user.firstName} {user.lastName}
									</TableCell>
									<TableCell>{user.emailAddress}</TableCell>
									<TableCell>
										<StatusTag status={castRole(user.role)} />
									</TableCell>
									<TableCell>
										<IconButton
											color="warning"
											onClick={() => openModal(user)} // Abrir modal para editar usuario
										>
											<EditOutlined />
										</IconButton>
										<IconButton
											color="error"
											onClick={() => handleDelete(user.id)}
										>
											<DeleteOutline />
										</IconButton>
									</TableCell>
								</TableRow>
							))
						)}
					</TableBody>
				</Table>
			</TableContainer>

			<UserFormModal
				open={showModal}
				onClose={() => setShowModal(false)}
				onSave={handleSave}
				user={currentUser}
				setUser={setCurrentUser}
				ccos={ccos}
				isEditMode={!!currentUser?.id}
			/>
		</div>
	)
}

export default UserTable
