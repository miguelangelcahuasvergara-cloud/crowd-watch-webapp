import { FuseRouteItemType } from '@fuse/utils/FuseUtils'
import { lazy } from 'react'
import authRoles from '../../auth/authRoles'

const HomePage = lazy(() => import('./HomePage'))

const HomePageRoute: FuseRouteItemType = {
	path: 'home',
	element: <HomePage />,
	auth: authRoles.CONTROL_CENTER_OPERATOR
}

export default HomePageRoute
