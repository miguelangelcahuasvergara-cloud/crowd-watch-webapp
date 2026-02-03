import Paper from '@mui/material/Paper'
import { lighten, useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import { memo, useEffect, useState } from 'react'
import ReactApexChart from 'react-apexcharts'
import Box from '@mui/material/Box'
import FuseLoading from '@fuse/core/FuseLoading'
import _ from '@lodash'

/**
 * The FleetCrowdingWidget widget.
 */
function FleetCrowdingWidget() {
	const theme = useTheme()
	const [awaitRender, setAwaitRender] = useState(true)

	// Mock data
	const widgets = {
		fleetCrowding: {
			overview: {
				'new-crowding': 120,
				'resolved-crowding': 80,
				'severe-crowding': 50,
				'moderate-crowding': 10,
				'light-crowding': 5,
				'no-crowding': 15
			},
			series: [
				{ name: 'New Crowding', data: [30, 40, 35, 50, 49, 60, 70] },
				{ name: 'Resolved Crowding', data: [20, 30, 25, 40, 39, 50, 60] }
			],
			labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
		}
	}
	const isLoading = false

	if (isLoading) {
		return <FuseLoading />
	}

	const widget = widgets?.fleetCrowding

	if (!widget) {
		return null
	}

	const { overview, series, labels } = widget
	const chartOptions = {
		chart: {
			fontFamily: 'inherit',
			foreColor: 'inherit',
			height: '100%',
			type: 'line' as const,
			toolbar: {
				show: false
			},
			zoom: {
				enabled: false
			}
		},
		colors: [theme.palette.primary.main, theme.palette.secondary.main],
		labels,
		dataLabels: {
			enabled: true,
			enabledOnSeries: [0],
			background: {
				borderWidth: 0
			}
		},
		grid: {
			borderColor: theme.palette.divider
		},
		legend: {
			show: false
		},
		plotOptions: {
			bar: {
				columnWidth: '50%'
			}
		},
		states: {
			hover: {
				filter: {
					type: 'darken',
					value: 0.75
				}
			}
		},
		stroke: {
			width: [3, 0]
		},
		tooltip: {
			followCursor: true,
			theme: theme.palette.mode
		},
		xaxis: {
			axisBorder: {
				show: false
			},
			axisTicks: {
				color: theme.palette.divider
			},
			labels: {
				style: {
					colors: theme.palette.text.secondary
				}
			},
			tooltip: {
				enabled: false
			}
		},
		yaxis: {
			labels: {
				offsetX: -16,
				style: {
					colors: theme.palette.text.secondary
				}
			}
		}
	}
	useEffect(() => {
		setAwaitRender(false)
	}, [])

	if (awaitRender) {
		return null
	}

	return (
		<Paper className="flex flex-col flex-auto p-24 shadow rounded-xl overflow-hidden">
			<div className="flex flex-col sm:flex-row items-start justify-between">
				<Typography className="text-xl font-medium tracking-tight leading-6 truncate">
					Resumen de la aglomeración de la flota
				</Typography>
			</div>
			<div className="grid grid-cols-1 lg:grid-cols-2 grid-flow-row gap-24 w-full mt-32 sm:mt-16">
				<div className="flex flex-col flex-auto">
					<Typography
						className="font-medium"
						color="text.secondary"
					>
						Nueva vs. aglomeración Resuelta
					</Typography>
					<div className="flex flex-col flex-auto">
						<ReactApexChart
							className="flex-auto w-full"
							options={chartOptions}
							series={_.cloneDeep(series)}
							height={320}
							type="line"
						/>
					</div>
				</div>
				<div className="flex flex-col">
					<Typography
						className="font-medium"
						color="text.secondary"
					>
						Resumen
					</Typography>
					<div className="flex-auto grid grid-cols-4 gap-16 mt-24">
						<div className="col-span-2 flex flex-col items-center justify-center py-32 px-4 rounded-xl bg-indigo-50 text-indigo-800">
							<Typography className="text-5xl sm:text-7xl font-semibold leading-none tracking-tight">
								{overview['new-crowding']}
							</Typography>
							<Typography className="mt-4 text-sm sm:text-lg font-medium">Nuevas</Typography>
						</div>
						<div className="col-span-2 flex flex-col items-center justify-center py-32 px-4 rounded-xl bg-green-50 text-green-800">
							<Typography className="text-5xl sm:text-7xl font-semibold leading-none tracking-tight">
								{overview['resolved-crowding']}
							</Typography>
							<Typography className="mt-4 text-sm sm:text-lg font-medium">Viejas</Typography>
						</div>
						<Box
							sx={{
								backgroundColor: (_theme) =>
									_theme.palette.mode === 'light'
										? lighten(theme.palette.background.default, 0.4)
										: lighten(theme.palette.background.default, 0.02)
							}}
							className="col-span-2 sm:col-span-1 flex flex-col items-center justify-center py-32 px-4 rounded-xl"
						>
							<Typography className="text-5xl font-semibold leading-none tracking-tight">
								{overview['severe-crowding']}
							</Typography>
							<Typography className="mt-4 text-sm font-medium text-center">Severo</Typography>
						</Box>
						<Box
							sx={{
								backgroundColor: (_theme) =>
									_theme.palette.mode === 'light'
										? lighten(theme.palette.background.default, 0.4)
										: lighten(theme.palette.background.default, 0.02)
							}}
							className="col-span-2 sm:col-span-1 flex flex-col items-center justify-center py-32 px-4 rounded-xl"
						>
							<Typography className="text-5xl font-semibold leading-none tracking-tight">
								{overview['moderate-crowding']}
							</Typography>
							<Typography className="mt-4 text-sm font-medium text-center">Moderado</Typography>
						</Box>
						<Box
							sx={{
								backgroundColor: (_theme) =>
									_theme.palette.mode === 'light'
										? lighten(theme.palette.background.default, 0.4)
										: lighten(theme.palette.background.default, 0.02)
							}}
							className="col-span-2 sm:col-span-1 flex flex-col items-center justify-center py-32 px-4 rounded-xl"
						>
							<Typography className="text-5xl font-semibold leading-none tracking-tight">
								{overview['light-crowding']}
							</Typography>
							<Typography className="mt-4 text-sm font-medium text-center">Ligero</Typography>
						</Box>
						<Box
							sx={{
								backgroundColor: (_theme) =>
									_theme.palette.mode === 'light'
										? lighten(theme.palette.background.default, 0.4)
										: lighten(theme.palette.background.default, 0.02)
							}}
							className="col-span-2 sm:col-span-1 flex flex-col items-center justify-center py-32 px-4 rounded-xl"
						>
							<Typography className="text-5xl font-semibold leading-none tracking-tight">
								{overview['no-crowding']}
							</Typography>
							<Typography className="mt-4 text-sm font-medium text-center">Sin aglomeración</Typography>
						</Box>
					</div>
				</div>
			</div>
		</Paper>
	)
}

export default memo(FleetCrowdingWidget)
