export interface Route {
	id: string
	name: string
	description: string
	centerControlOperatorCode?: string
}

export interface Bus {
	licencePlate: string
	capacity: number
	status: string
}
