import { FuseRouteItemType } from '@fuse/utils/FuseUtils'
import { lazy } from 'react'
import authRoles from '../../auth/authRoles'
const DriverPage = lazy(() => import('./DriverPage'))

const DriverPageRoute: FuseRouteItemType = {
	path: 'driver-actions',
	element: <DriverPage />,
	auth: authRoles.BUS_DRIVER
}

export default DriverPageRoute
