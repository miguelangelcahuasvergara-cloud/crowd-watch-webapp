const authRoles = {
	ADMINISTRATOR: ['Admin'],
	TRANSPORT_MANAGER: ['Transport Manager', 'Admin'],
	CONTROL_CENTER_OPERATOR: ['Control center operator', 'Admin', 'Transport Manager'],
	BUS_DRIVER: ['Bus driver'],
	NONE: []
}

export const roleRoutes = {
	Admin: '/home',
	'Transport Manager': '/home',
	'Control center operator': '/bus-fleet',
	'Bus driver': '/driver-actions',
	NONE: '/'
}

export default authRoles
