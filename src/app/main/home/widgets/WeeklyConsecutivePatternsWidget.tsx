import FuseLoading from '@fuse/core/FuseLoading'
import { Box, Chip, Paper, Typography, useTheme } from '@mui/material'
import { getBusStopsByRoute } from '@services/BARMService'
import { getWeeklyConsecutivePatterns } from '@services/DAAPService'
import { motion } from 'framer-motion'
import 'leaflet/dist/leaflet.css'
import { useSnackbar } from 'notistack'
import { useEffect, useState } from 'react'
import ReactApexChart from 'react-apexcharts'
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer } from 'react-leaflet'

interface Pattern {
	averageTime: string
	description: string
	location: string
	occupancyPercentage: string
	routeCode: string
	group?: string
}

interface PatternsResponse {
	last_patterns: Pattern[]
	next_to_last_patterns: Pattern[]
}

interface WeeklyConsecutivePatternsWidgetProps {
	routeCode: string
}

const WeeklyConsecutivePatternsWidget: React.FC<WeeklyConsecutivePatternsWidgetProps> = ({ routeCode }) => {
	const { enqueueSnackbar } = useSnackbar()
	const theme = useTheme()
	const [isLoading, setIsLoading] = useState(true)
	const [patterns, setPatterns] = useState<{ name: string; type: 'column' | 'line'; data: number[] }[]>([])
	const [categories, setCategories] = useState<string[]>([])
	const [combinedPatterns, setCombinedPatterns] = useState<Pattern[]>([])
	const [locations, setLocations] = useState<any[]>([])
	const [center, setCenter] = useState<[number, number] | null>(null)
	const [routeStops, setRouteStops] = useState<any[]>([])

	useEffect(() => {
		const loadPatterns = async () => {
			try {
				setIsLoading(true) // Reinicia el estado de carga
				setPatterns([]) // Limpia los datos anteriores
				setLocations([]) // Limpia las ubicaciones anteriores
				setRouteStops([])
				const data: PatternsResponse = await getWeeklyConsecutivePatterns(routeCode)
				if (!data.last_patterns.length && !data.next_to_last_patterns.length) {
					setIsLoading(false)
					return
				}

				setRouteStops((await getBusStopsByRoute(routeCode)).data || [])
				const newCombinedPatterns = [
					...data.last_patterns.map((pattern) => ({
						...pattern,
						group: 'Últimos Patrones'
					})),
					...data.next_to_last_patterns.map((pattern) => ({
						...pattern,
						group: 'Penúltimos Patrones'
					}))
				]
				let tempLocations = newCombinedPatterns.map((pattern) => {
					const lat = parseFloat(pattern?.location.split(',')[0].split(':')[1])
					const lng = parseFloat(pattern?.location.split(',')[1].split(':')[1])
					return {
						occupancyPercentage: parseFloat(pattern.occupancyPercentage),
						location: [lat, lng]
					}
				})
				setCenter([tempLocations[0].location[0], tempLocations[0].location[1]])
				setLocations(tempLocations)

				const occupancyData = newCombinedPatterns.map((pattern) => parseFloat(pattern.occupancyPercentage))
				const averageTimeData = newCombinedPatterns.map((pattern) =>
					parseFloat(pattern.averageTime.split(' ')[0])
				)

				setCategories(newCombinedPatterns.map((pattern) => `${pattern.routeCode} (${pattern.group})`))
				setPatterns([
					{
						name: 'Ocupación (%)',
						type: 'column' as const,
						data: occupancyData
					},
					{
						name: 'Tiempo Promedio',
						type: 'line' as const,
						data: averageTimeData
					}
				])
				setCombinedPatterns(newCombinedPatterns)
			} catch (error) {
				enqueueSnackbar('Error al cargar los datos de patrones', { variant: 'error' })
			} finally {
				setIsLoading(false)
			}
		}

		if (routeCode) {
			loadPatterns()
		}
	}, [routeCode])

	const chartOptions = {
		chart: {
			type: 'line' as const,
			stacked: false,
			toolbar: {
				show: false
			},
			zoom: {
				enabled: false
			}
		},
		colors: [theme.palette.primary.main, theme.palette.secondary.main],
		fill: {
			colors: [theme.palette.primary.dark, theme.palette.secondary.light],
			opacity: 0.5
		},
		xaxis: {
			categories: categories,
			title: {
				text: 'Rutas y Grupos'
			}
		},
		yaxis: [
			{
				title: {
					text: 'Porcentaje de Ocupación (%)'
				}
			},
			{
				opposite: true,
				title: {
					text: 'Tiempo Promedio'
				}
			}
		],
		tooltip: {
			shared: true,
			intersect: false,
			custom: function ({ series, seriesIndex, dataPointIndex, w }: any) {
				const pattern = combinedPatterns[dataPointIndex] // Access the relevant pattern data
				// wrap description in a span to allow text overflow ellipsis
				return `
				 <div style="
                padding: 10px; 
                border: 1px solid #ccc; 
                background: #fff; 
                border-radius: 5px; 
                max-width: 250px; 
                word-wrap: break-word; 
                white-space: normal;
            ">
                <strong>${pattern.routeCode} (${pattern.group})</strong><br />
                <span style="display: block; white-space: pre-wrap;">Descripción: ${pattern.description}</span>
            </div>
			`
			}
		},
		legend: {
			position: 'top' as const
		}
	}

	return (
		<Paper
			className="flex flex-col flex-auto shadow rounded-xl overflow-hidden"
			style={{ width: '100%' }}
		>
			<div className="flex items-start justify-between m-24 mb-0">
				<div className="flex flex-col">
					<Typography className="text-lg font-medium tracking-tight leading-6 truncate">
						Patrones de Ocupación Consecutiva Semanal
					</Typography>
					<Typography
						className="font-medium"
						color="text.secondary"
					>
						Comparativa de Ocupación
					</Typography>
				</div>
				<div className="ml-8">
					<Chip
						size="small"
						className="font-medium text-sm"
						label="Semanal"
					/>
				</div>
			</div>

			{isLoading ? (
				<FuseLoading />
			) : patterns.length === 0 ? (
				<div className="flex flex-col flex-auto items-center justify-center h-96">
					<Typography className="text-20 font-semibold">No hay datos disponibles</Typography>
				</div>
			) : (
				<>
					<ReactApexChart
						options={chartOptions}
						series={patterns}
						type="line"
						height={350}
					/>
					{/* mapa  */}

					{routeStops.length > 0 && (
						<>
							<Box
								sx={{
									height: 30
								}}
							/>
							<motion.div
								style={{
									flex: 1,
									height: '100%',
									// maxHeight: '80vh',
									overflow: 'hidden',
									position: 'relative'
									// paddingBottom: '56.25%'
								}}
							>
								<MapContainer
									center={center}
									zoom={13}
									scrollWheelZoom={false}
									style={{ height: '400px', width: '100%' }}
								>
									<TileLayer
										url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
										attribution="&copy; OpenStreetMap contributors"
									/>
									{locations.length > 0 &&
										locations.map(
											(marker, index) =>
												marker?.location && (
													<CircleMarker
														key={index}
														center={marker.location}
														radius={marker.occupancyPercentage / 5}
													>
														<Popup>
															<Typography variant="body2">
																Ocupación: {marker.occupancyPercentage}%
															</Typography>
														</Popup>
													</CircleMarker>
												)
										)}
									<Polyline
										positions={routeStops?.map((stop) => [stop.latitude, stop.longitude])}
										color="red"
									/>
								</MapContainer>
							</motion.div>
						</>
					)}
				</>
			)}
		</Paper>
	)
}

export default WeeklyConsecutivePatternsWidget
