import FuseLoading from '@fuse/core/FuseLoading'
import Chip from '@mui/material/Chip'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { getRoutesPerformance } from '@services/DAAPService'
import { useSnackbar } from 'notistack'
import { useEffect, useState } from 'react'
import Chart from 'react-apexcharts'

interface Props {
	routes: any[]
}

const PerformanceWidget: React.FC<Props> = ({ routes }) => {
	const [isLoading, setIsLoading] = useState(true)
	const [seriesData, setSeriesData] = useState([])
	const [categories, setCategories] = useState([])
	const { enqueueSnackbar } = useSnackbar()

	useEffect(() => {
		if (routes.length > 0) {
			setIsLoading(true)
			getRoutesPerformance(
				routes.map((route) => route.id),
				30
			)
				.then((data) => {
					setCategories(routes.map((route) => route.name))
					const totalAverageOccupancy = data.map((item) => item.totalAverageOccupancy)
					const totalTravelTimeMinutes = data.map(
						(item) =>
							parseInt(item.totalTravelTime.split(':')[0]) * 60 +
							parseInt(item.totalTravelTime.split(':')[1]) +
							parseInt(item.totalTravelTime.split(':')[2]) / 60
					)

					setSeriesData([
						{
							name: 'Ocupación media total',
							type: 'line',
							data: totalAverageOccupancy
						},
						{
							name: 'Tiempo total de viaje (minutos)',
							type: 'line',
							data: totalTravelTimeMinutes
						}
					])
				})
				.catch(() => {
					enqueueSnackbar('No se pudieron obtener los datos de rendimiento de la ruta', { variant: 'error' })
				})

			setIsLoading(false)
		}
	}, [routes])
	// Transformar los datos del endpoint

	// Configuración del gráfico
	const chartOptions = {
		chart: {
			type: 'line' as const,
			height: 350,
			toolbar: {
				show: false
			}
		},
		stroke: {
			width: [3, 3],
			curve: 'smooth' as const
		},
		xaxis: {
			categories: categories,
			title: {
				text: 'Ruas'
			}
		},
		yaxis: [
			{
				title: {
					text: 'Ocupación media total'
				}
			},
			{
				opposite: true,
				title: {
					text: 'Tiempo total de viaje (minutos)'
				}
			}
		],
		tooltip: {
			shared: true
		}
	}

	return (
		<Paper className="flex flex-col flex-auto shadow rounded-xl overflow-hidden">
			<div className="flex flex-col p-24 pb-16">
				<div className="flex items-start justify-between">
					<div className="flex flex-col">
						<Typography className="text-lg font-medium tracking-tight leading-6 truncate">
							Rendimiento de la flota en las rutas
						</Typography>
						<Typography
							className="font-medium"
							color="text.secondary"
						>
							Reporte de rendimiento de la flota (ocupación y tiempo de viaje)
						</Typography>
					</div>

					<div>
						<Chip
							size="small"
							className="font-medium text-sm"
							label="Mensual"
						/>
					</div>
				</div>
			</div>
			{isLoading ? (
				<FuseLoading />
			) : seriesData.length > 0 ? (
				<div className="flex flex-col flex-auto h-320 mt-12">
					<Chart
						options={chartOptions}
						series={seriesData}
						type="line"
						height={350}
					/>
				</div>
			) : (
				<div className="flex flex-col flex-auto items-center justify-center h-96">
					<Typography className="text-20 font-semibold">No hay datos disponibles</Typography>
				</div>
			)}
		</Paper>
	)
}

export default PerformanceWidget
