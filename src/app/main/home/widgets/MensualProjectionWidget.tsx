import FuseLoading from '@fuse/core/FuseLoading'
import _ from '@lodash'
import Chip from '@mui/material/Chip'
import Paper from '@mui/material/Paper'
import { useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import { getLastMonthlyCrowdingPrediction } from '@services/DAAPService'
import { useSnackbar } from 'notistack'
import { useEffect, useState } from 'react'
import ReactApexChart from 'react-apexcharts'

function MensualProjectionWidget({ routeCode }: { routeCode: string }) {
	const theme = useTheme()
	const [isLoading, setIsLoading] = useState(true)
	const [seriesData, setSeriesData] = useState([])
	const { enqueueSnackbar } = useSnackbar()
	const chartOptions = {
		chart: {
			animations: {
				speed: 400,
				animateGradually: {
					enabled: false
				}
			},
			fontFamily: 'inherit',
			foreColor: 'inherit',
			width: '100%',
			height: '100%',
			type: 'area' as const,
			sparkline: {
				enabled: true
			}
		},
		colors: [theme.palette.secondary.light, theme.palette.secondary.light],
		fill: {
			colors: [theme.palette.secondary.dark, theme.palette.secondary.light],
			opacity: 0.5
		},
		seriesData,
		stroke: {
			curve: 'straight' as const,
			width: 2
		},
		tooltip: {
			followCursor: true,
			theme: 'dark',
			x: {
				format: 'MMM dd, yyyy'
			},
			y: {
				formatter: (value) => `${value}%`
			}
		},
		xaxis: {
			type: 'datetime' as const
		}
	}
	useEffect(() => {
		if (routeCode) {
			setIsLoading(true)
			setSeriesData([])
			getLastMonthlyCrowdingPrediction(routeCode)
				.then((data) => {
					if (!data) {
						setIsLoading(false)
						return
					}
					const _ = [
						{
							name: 'Proyección',
							data: data.projection.map((item) => ({
								x: new Date(item.timestamp).toISOString(),
								y: item.occupancy < 0 ? item.occupancy * -1 : item.occupancy
							}))
						}
					]
					setSeriesData(_)
					setIsLoading(false)
				})
				.catch((error) => {
					console.error('Error al cargar la proyección mensual:', error)
					setIsLoading(false)
					enqueueSnackbar('Error al cargar la proyección mensual', { variant: 'error' })
				})
		}
	}, [routeCode])

	return (
		<Paper className="flex flex-col flex-auto shadow rounded-xl overflow-hidden">
			<div className="flex flex-col p-24 pb-16">
				<div className="flex items-start justify-between">
					<div className="flex flex-col">
						<Typography className="text-lg font-medium tracking-tight leading-6 truncate">
							Proyección de la aglomeración del mes
						</Typography>
						<Typography
							className="font-medium"
							color="text.secondary"
						>
							Reporte de proyección de la aglomeración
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
					<ReactApexChart
						className="flex-auto w-full h-full"
						options={chartOptions}
						series={_.cloneDeep(seriesData)}
						type={chartOptions?.chart?.type}
						height={chartOptions?.chart?.height}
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

export default MensualProjectionWidget
