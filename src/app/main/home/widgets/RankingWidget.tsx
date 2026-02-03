import FuseLoading from '@fuse/core/FuseLoading'
import FuseSvgIcon from '@fuse/core/FuseSvgIcon'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { getLowestOccupancy } from '@services/DAAPService'
import { useSnackbar } from 'notistack'
import { memo, useEffect, useState } from 'react'

interface Props {
	routeCode: string
	routes: any[]
}
/**
 * The Rankingwidget.
 */
const RankingWidget: React.FC<Props> = ({ routeCode, routes }) => {
	const [series, setSeries] = useState<any[]>([])
	const [isLoading, setIsLoading] = useState<boolean>(true)
	const { enqueueSnackbar } = useSnackbar()
	const [hasOnlyOneRoute, setHasOnlyOneRoute] = useState(false)
	useEffect(() => {
		if (!routeCode) return
		setIsLoading(true)
		getLowestOccupancy(routeCode)
			.then((data) => {
				if (routes.length <= 1) {
					setHasOnlyOneRoute(true)
					setIsLoading(false)
					return
				}
				let t = []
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
				// ordenar por ocupación de menor a mayor
				t.sort((a, b) => a.ocupancy - b.ocupancy)
				setSeries(t)
				setIsLoading(false)
			})
			.catch((error) => {
				enqueueSnackbar('No se pudieron obtener los datos de ocupación', {
					variant: 'error'
				})
				setIsLoading(false)
			})
	}, [routeCode])

	if (isLoading) {
		return <FuseLoading />
	}

	return (
		<Paper className="flex flex-col flex-auto p-24 shadow rounded-xl overflow-hidden h-full">
			<div className="flex flex-col sm:flex-row items-start justify-between">
				<Typography className="text-lg font-medium tracking-tight leading-6 truncate">
					Ranking de rutas (Top 5 con menor ocupación)
				</Typography>
			</div>
			{!hasOnlyOneRoute ? (
				<List className="py-0 mt-8 divide-y">
					{series.map((item) => (
						<ListItem
							key={item.id}
							className="px-0"
						>
							<ListItemText
								classes={{ root: 'px-8', primary: 'font-medium' }}
								primary={item.name}
								secondary={
									<span className="flex flex-col sm:flex-row sm:items-center -ml-2 mt-8 sm:mt-4 space-y-4 sm:space-y-0 sm:space-x-12">
										{item.ocupancy >= 0 && (
											<span className="flex items-center">
												<FuseSvgIcon
													size={20}
													color="disabled"
												>
													heroicons-outline:percent-badge
												</FuseSvgIcon>
												<Typography
													component="span"
													className="mx-6 text-md"
													color="text.secondary"
												>
													{item.ocupancy}
												</Typography>
											</span>
										)}
									</span>
								}
							/>
						</ListItem>
					))}
				</List>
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

export default memo(RankingWidget)
