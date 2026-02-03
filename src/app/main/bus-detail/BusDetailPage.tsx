import FusePageSimple from '@fuse/core/FusePageSimple'
import { styled } from '@mui/material/styles'
import { getBusData, getBusStopsByRoute } from '@services/BARMService'
import { closeSnackbar } from 'notistack'
import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import BusDetailContent from './BusDetailContent'
interface Stop {
	code: string
	name: string
	latitude: number
	longitude: number
	position: number
}
function BusDetailPage() {
	const [data, setData] = useState<any>({})
	const [selectedRoute, setSelectedRoute] = useState('')
	const [selectedDriver, setSelectedDriver] = useState('')
	const [routeStops, setRouteStops] = useState<Stop[]>([])
	const [isLoading, setIsLoading] = useState(true)
	const busCode = useParams().id
	const Root = styled(FusePageSimple)(({ theme }) => ({
		'& .FusePageSimple-header': {
			backgroundColor: theme.palette.background.paper,
			boxShadow: `inset 0 -1px 0 0px  ${theme.palette.divider}`
		}
	}))

	const location = useLocation()
	useEffect(() => {
		closeSnackbar()
	}, [location, closeSnackbar])

	useEffect(() => {
		getBusData(busCode).then((data) => {
			if (data !== null) {
				setData(data)
				setSelectedDriver(data.busDriver.code ?? '')
				setSelectedRoute(data.route.code ?? '')
				getBusStopsByRoute(data.route.code).then((data) => {
					setRouteStops(data.data)
				})
				setIsLoading(false)
			}
		})
	}, [])

	return (
		<Root
			content={
				<div className="w-full pt-16 sm:pt-24">
					<div className="w-full px-24">
						{!isLoading && (
							<BusDetailContent
								data={data}
								selectedRoute={selectedRoute}
								selectedDriver={selectedDriver}
								routeStops={routeStops}
								busCode={busCode}
							/>
						)}
					</div>
				</div>
			}
		/>
	)
}
export default BusDetailPage
