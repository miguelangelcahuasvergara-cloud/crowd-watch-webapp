import { Box } from '@mui/material'
import { getRoutes } from '@services/BARMService'
import { getCenterControlOperatorsAndBusDrivers } from '@services/IAAMService'
import { useSnackbar } from 'notistack'
import { useEffect, useState } from 'react'
import UseJwtAuth from 'src/app/auth/services/useJwtAuth'
import RoutesTable from './widgets/RoutesTable'
import UserTable from './widgets/UserTable'

export default function SettingsPageContent() {
	const { user } = UseJwtAuth()
	const [routes, setRoutes] = useState([])
	const [users, setUsers] = useState([])
	const [ccos, setCcos] = useState([])
	const { enqueueSnackbar } = useSnackbar()

	useEffect(() => {
		getRoutes(user.organizationCode)
			.then(setRoutes)
			.catch(() => {
				enqueueSnackbar('Error fetching routes', { variant: 'error' })
			})
		getCenterControlOperatorsAndBusDrivers(user.organizationCode)
			.then(setUsers)
			.catch(() => {
				enqueueSnackbar('Error fetching users', { variant: 'error' })
			})
	}, [user.organizationCode])

	useEffect(() => {
		setCcos(users.filter((u) => u.role === 'Control center operator'))
	}, [users])

	return (
		<Box sx={{ p: 3 }}>
			<UserTable
				organizationCode={user.organizationCode}
				users={users}
				setUsers={setUsers}
			/>
			<RoutesTable
				organizationCode={user.organizationCode}
				routes={routes}
				users={ccos}
				setRoutes={setRoutes}
			/>
		</Box>
	)
}
