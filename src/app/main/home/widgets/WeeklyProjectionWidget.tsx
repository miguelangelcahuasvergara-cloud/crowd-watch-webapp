import FuseLoading from '@fuse/core/FuseLoading'
import _ from '@lodash'
import Chip from '@mui/material/Chip'
import Paper from '@mui/material/Paper'
import { useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import { getLastWeeklyCrowdingPrediction } from '@services/DAAPService'
import { useSnackbar } from 'notistack'
import { useEffect, useState } from 'react'
import ReactApexChart from 'react-apexcharts'

/**
 * Visitors vs. Page Views widget.
 */
function WeeklyProjectionWidget({ routeCode }: { routeCode: string }) {
	const theme = useTheme()
	const { enqueueSnackbar } = useSnackbar()

	const [seriesData, setSeriesData] = useState([])
	const [isLoading, setIsLoading] = useState(true)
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
			height: '100%',
			width: '100%',
			type: 'area' as const,
			toolbar: {
				show: false
			},
			zoom: {
				enabled: false
			}
		},
		colors: [theme.palette.primary.light, theme.palette.primary.light],
		dataLabels: {
			enabled: false
		},
		fill: {
			colors: [theme.palette.primary.dark, theme.palette.primary.light],
			opacity: 0.5
		},
		grid: {
			show: false,
			padding: {
				bottom: -40,
				left: 0,
				right: 0
			}
		},
		legend: {
			show: false
		},
		stroke: {
			curve: 'smooth' as const,
			width: 2
		},
		tooltip: {
			followCursor: true,
			theme: 'dark',
			x: {
				format: 'MMM dd, yyyy'
			}
		},
		xaxis: {
			axisBorder: {
				show: false
			},
			labels: {
				offsetY: -20,
				rotate: 0,
				style: {
					colors: theme.palette.text.secondary
				}
			},
			tickAmount: 3,
			tooltip: {
				enabled: false
			},
			type: 'datetime' as const
		},
		seriesData,
		yaxis: {
			show: false,
			tickamount: 2,
			labels: {
				style: {
					colors: theme.palette.divider
				}
			},
			max: (max) => max + 10,
			min: (min) => min,
			tickAmount: 5
		}
	}
	useEffect(() => {
		if (routeCode) {
			setIsLoading(true)
			setSeriesData([])
			getLastWeeklyCrowdingPrediction(routeCode)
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
					enqueueSnackbar('No se pudieron obtener los datos de proyección de la aglomeración', {
						variant: 'error'
					})
					setIsLoading(false)
				})
		}
	}, [routeCode])

	return (
		<Paper className="flex flex-col flex-auto shadow rounded-xl overflow-hidden">
			<div className="flex flex-col p-24 pb-16">
				<div className="flex items-start justify-between">
					<div className="flex flex-col">
						<Typography className="text-lg font-medium tracking-tight leading-6 truncate">
							Proyección de la aglomeración de la siguiente semana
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
							label="Semanal"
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

export default WeeklyProjectionWidget
