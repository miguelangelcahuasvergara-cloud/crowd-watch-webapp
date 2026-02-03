import { FuseRouteItemType } from '@fuse/utils/FuseUtils'
import { lazy } from 'react'
import authRoles from '../../auth/authRoles'
const BusFleetPage = lazy(() => import('./BusFleetPage'))

const BusFleetRoute: FuseRouteItemType = {
	path: 'bus-fleet',
	element: <BusFleetPage />,
	auth: authRoles.CONTROL_CENTER_OPERATOR
}

export default BusFleetRoute
