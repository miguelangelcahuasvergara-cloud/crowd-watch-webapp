import FuseLoading from '@fuse/core/FuseLoading'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import { lighten, useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import { getHighestOccupancy } from '@services/DAAPService'
import { useSnackbar } from 'notistack'
import { memo, useEffect, useState } from 'react'
import ReactApexChart from 'react-apexcharts'

interface Props {
	routeCode: string
	routes: any[]
}

/**
 * The DistributionWidget widget.
 */
const DistributionWidget: React.FC<Props> = ({ routeCode, routes }) => {
	const { enqueueSnackbar } = useSnackbar()
	const [hasOnlyOneRoute, setHasOnlyOneRoute] = useState(false)
	const [widget, setWidget] = useState({
		overview: {
			most: '',
			less: ''
		},
		series: [],
		labels: []
	})
	const [itsLoading, setIsLoading] = useState(true)
	useEffect(() => {
		if (!routeCode) return
		setIsLoading(true)
		getHighestOccupancy(routeCode)
			.then((data) => {
				let t = []
				if (routes.length <= 1) {
					setHasOnlyOneRoute(true)
					setIsLoading(false)
					return
				}
				if (data?.length < routes.length) {
					t = routes.map((route) => {
						const item = data.find((d) => d.route_code === route.id)
						return {
							id: route.id,
							name: route.name,
							ocupancy: item?.average_percentage_occupancy || 0
						}
					})
				} else {
					data?.map((item) => {
						return {
							id: routes.find((route) => route.id === item.route_code).id,
							name: item.route_code,
							ocupancy: item.average_percentage_occupancy || 0
						}
					})
				}

				setWidget({
					overview: {
						most: t.reduce((a, b) => (a.ocupancy > b.ocupancy ? a : b), []).name,
						less: t.reduce((a, b) => (a.ocupancy < b.ocupancy ? a : b), []).name
					},
					series: t.map((item) => item.ocupancy),
					labels: t.map((item) => item.name)
				})
			})
			.catch((error) => {
				console.error(error)
				enqueueSnackbar('Error cargando los datos', { variant: 'error' })
			})
			.finally(() => {
				setIsLoading(false)
			})
	}, [routeCode])

	if (itsLoading) {
		return <FuseLoading />
	}

	const theme = useTheme()

	const chartOptions = {
		chart: {
			fontFamily: 'inherit',
			foreColor: 'inherit',
			height: '100%',
			type: 'polarArea' as const,
			toolbar: {
				show: false
			},
			zoom: {
				enabled: false
			}
		},
		responsive: [
			{
				breakpoint: 960,
				options: {
					chart: {
						height: 300
					}
				}
			}
		],
		labels: widget.labels,
		legend: {
			position: 'bottom' as const
		},
		plotOptions: {
			polarArea: {
				spokes: {
					connectorColors: theme.palette.divider
				},
				rings: {
					strokeColor: theme.palette.divider
				}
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
			width: 2
		},
		theme: {
			monochrome: {
				enabled: true,
				color: theme.palette.secondary.main,
				shadeIntensity: 0.75,
				shadeTo: 'dark' as const
			}
		},
		tooltip: {
			followCursor: true,
			theme: 'dark'
		},
		yaxis: {
			labels: {
				style: {
					colors: theme.palette.text.secondary
				}
			}
		}
	}

	return (
		<Paper className="flex flex-col flex-auto p-24 shadow rounded-xl overflow-hidden h-full">
			<div className="flex flex-col sm:flex-row items-start justify-between">
				<Typography className="text-lg font-medium tracking-tight leading-6 truncate">
					Ocupación de rutas (Top 5 rutas mayor ocupación)
				</Typography>
			</div>
			{!hasOnlyOneRoute ? (
				<>
					<div className="flex flex-col flex-auto mt-6">
						<ReactApexChart
							className="flex-auto w-full"
							options={chartOptions}
							series={widget.series}
							type={chartOptions?.chart?.type}
						/>
					</div>
					<Box
						sx={{
							backgroundColor: (_theme) =>
								_theme.palette.mode === 'light'
									? lighten(theme.palette.background.default, 0.4)
									: lighten(theme.palette.background.default, 0.02)
						}}
						className="grid grid-cols-2 border-t divide-x -m-24 mt-16"
					>
						<div className="flex flex-col items-center justify-center p-24 sm:p-32">
							<div className="text-5xl font-semibold leading-none tracking-tighter">
								{widget.overview.most}
							</div>
							<Typography className="mt-4 text-center text-secondary">fue la ruta mas ocupada</Typography>
						</div>
						<div className="flex flex-col items-center justify-center p-6 sm:p-8">
							<div className="text-5xl font-semibold leading-none tracking-tighter">
								{widget.overview.less}
							</div>
							<Typography className="mt-4 text-center text-secondary">
								fue la ruta menos ocupada
							</Typography>
						</div>
					</Box>
				</>
			) : (
				<div className="flex flex-col flex-auto items-center justify-center h-96">
					<Typography className="text-20 font-semibold">
						Debes tener al menos dos rutas para ver la ocupación
					</Typography>
				</div>
			)}
		</Paper>
	)
}

export default memo(DistributionWidget)
