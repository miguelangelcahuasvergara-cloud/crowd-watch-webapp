import { Box, FormControl, InputLabel, MenuItem, Select, Typography } from '@mui/material'
import { getRoutes } from '@services/BARMService'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import UseJwtAuth from 'src/app/auth/services/useJwtAuth'
import DistributionWidget from './widgets/DistributionWidget'
import ExportData from './widgets/ExportData'
import MensualProjectionWidget from './widgets/MensualProjectionWidget'
import PerformanceWidget from './widgets/PerformancesWidget'
import RankingWidget from './widgets/RankingWidget'
import WeeklyConsecutivePatternsWidget from './widgets/WeeklyConsecutivePatternsWidget'
import WeeklyProjectionWidget from './widgets/WeeklyProjectionWidget'

/**
 * The HomeTab component.
 */

const _ = [
	{
		numberOfBuses: 10,
		totalAverageOccupancy: 291,
		totalTravelTime: '0:00:00'
	},
	{
		numberOfBuses: 0,
		totalAverageOccupancy: 0,
		totalTravelTime: '0:00:00'
	}
]

const HeaderComponent = ({ companyName = 'Nombre de Empresa', user = 'Nombre de usuario' }) => {
	return (
		<Box
			sx={{
				backgroundColor: '#3E3E3E',
				padding: '20px',
				borderRadius: '10px',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				marginBottom: '20px'
			}}
		>
			<Typography
				variant="h4"
				sx={{
					color: '#FFFFFF',
					fontWeight: 'bold',
					fontSize: '32px',
					textAlign: 'center'
				}}
			>
				{`${user} | ${companyName}`}
			</Typography>
			<Typography
				variant="body2"
				sx={{
					color: '#CCCCCC',
					fontSize: '14px',
					marginTop: '10px'
				}}
			>
				Revisa el estado de tu flota y atiende las incidencias en tiempo real
			</Typography>
		</Box>
	)
}

function HomePageContent() {
	const [selectedRoute, setSelectedRoute] = useState('')
	const [routes, setRoutes] = useState([])
	const { user } = UseJwtAuth()

	useEffect(() => {
		getRoutes(user.organizationCode).then((data) => {
			setRoutes(data)
			setSelectedRoute(data[0].id)
		})
	}, [])

	const container = {
		show: {
			transition: {
				staggerChildren: 0.04
			}
		}
	}

	const item = {
		hidden: { opacity: 0, y: 20 },
		show: { opacity: 1, y: 0 }
	}

	const handleRouteChange = (event) => {
		setSelectedRoute(event.target.value)
	}

	return (
		<>
			{/* Dropdown para seleccionar la ruta */}
			<HeaderComponent
				companyName={user?.organizationCode}
				user={user?.username}
			/>
			<Box
				sx={{
					width: '100%',
					display: 'flex',
					justifyContent: 'center'
				}}
			>
				<FormControl fullWidth>
					<InputLabel id="route-select-label">Seleccionar Ruta</InputLabel>
					<Select
						labelId="route-select-label"
						id="route-select"
						value={selectedRoute}
						label="Seleccionar Ruta"
						onChange={handleRouteChange}
					>
						{routes.map((route) => (
							<MenuItem
								key={route.id}
								value={route.id}
							>
								{route.name}
							</MenuItem>
						))}
					</Select>
				</FormControl>
			</Box>
			<motion.div
				className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-24 w-full min-w-0 p-24"
				variants={container}
				initial="hidden"
				animate="show"
			>
				<motion.div
					variants={item}
					className="sm:col-span-2 md:col-span-4"
				>
					<ExportData route={selectedRoute} />
				</motion.div>

				<motion.div
					id="weekly-consecutive-patterns"
					variants={item}
					className="sm:col-span-2 md:col-span-4"
				>
					<WeeklyConsecutivePatternsWidget routeCode={selectedRoute} />
				</motion.div>

				<motion.div
					id="ranking1"
					variants={item}
					className="col-span-2 w-full"
				>
					<DistributionWidget
						routeCode={selectedRoute}
						routes={routes}
					/>
				</motion.div>

				<motion.div
					id="ranking2"
					variants={item}
					className="col-span-2 w-full"
				>
					<RankingWidget
						routeCode={selectedRoute}
						routes={routes}
					/>
				</motion.div>
				<motion.div
					id="weekly-projection"
					variants={item}
					className="sm:col-span-2 md:col-span-4"
				>
					<WeeklyProjectionWidget routeCode={selectedRoute} />
				</motion.div>
				<motion.div
					id="mensual-projection"
					variants={item}
					className="sm:col-span-2 md:col-span-4"
				>
					<MensualProjectionWidget routeCode={selectedRoute} />
				</motion.div>

				<motion.div
					id="mensual-projection"
					variants={item}
					className="sm:col-span-2 md:col-span-4"
				>
					<PerformanceWidget routes={routes}></PerformanceWidget>
				</motion.div>
			</motion.div>
		</>
	)
}

export default HomePageContent
