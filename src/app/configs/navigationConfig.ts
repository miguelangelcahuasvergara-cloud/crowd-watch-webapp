import { FuseNavItemType } from '@fuse/core/FuseNavigation/types/FuseNavItemType'

/**
 * The navigationConfig object is an array of navigation items for the Fuse application.
 */
const navigationConfig: FuseNavItemType[] = [
	{
		id: 'home-component',
		title: 'Home',
		type: 'item',
		icon: 'heroicons-outline:home',
		url: 'home',
		auth: ['Admin', 'Transport Manager']
	},
	{
		id: 'bus-fleet-component',
		title: 'Flota',
		type: 'item',
		icon: 'heroicons-outline:truck',
		url: 'bus-fleet',
		auth: ['Control center operator', 'Admin', 'Transport Manager']
	},
	{
		id: 'driver-view-component',
		title: 'Home',
		type: 'item',
		icon: 'heroicons-outline:truck',
		url: 'driver-actions',
		auth: ['Bus driver']
	},
	{
		id: 'settings-component',
		title: 'Settings',
		type: 'item',
		icon: 'heroicons-outline:cog-6-tooth',
		url: 'settings',
		auth: ['Admin', 'Transport Manager']
	}
]

export default navigationConfig
