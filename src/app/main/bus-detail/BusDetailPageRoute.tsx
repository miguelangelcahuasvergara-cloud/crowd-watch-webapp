import { FuseRouteItemType } from '@fuse/utils/FuseUtils'
import { lazy } from 'react'
import authRoles from '../../auth/authRoles'
const BusDetailPage = lazy(() => import('./BusDetailPage'))

const BusFleetRoute: FuseRouteItemType = {
	path: 'bus-detail/:id',
	element: <BusDetailPage />,
	auth: authRoles.CONTROL_CENTER_OPERATOR
}

export default BusFleetRoute
