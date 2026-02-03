import { FuseRouteItemType } from '@fuse/utils/FuseUtils'
import { lazy } from 'react'
import authRoles from '../../auth/authRoles'
const SettingsPage = lazy(() => import('./SettingsPage'))

const SettingsPageRoute: FuseRouteItemType = {
	path: 'settings',
	element: <SettingsPage />,
	auth: authRoles.CONTROL_CENTER_OPERATOR
}

export default SettingsPageRoute
