import axios from 'axios'
import { Bus, Route } from './types/BARMTypes'

// Configuración de Axios para BARM
const BARM_API = axios.create({
	baseURL: import.meta.env.VITE_BARM_BASE_URL,
	headers: {
		'Content-Type': 'application/json',
		Authorization: `Bearer ${localStorage.getItem('jwt_access_token') || ''}`
	}
})

// Crear una nueva ruta
export const createRoute = async (route: Route, orgCode: string): Promise<boolean> => {
	const r = await BARM_API.post('/routes', route, {
		params: {
			organizationCode: orgCode
		}
	})
	return r?.status === 200
}

export const deleteRoute = async (routeCode: string): Promise<void> => {
	await BARM_API.delete(`/routes/${routeCode}`)
}

// Actualizar una ruta
export const updateRoute = async (routeCode: string, route: Route): Promise<boolean> => {
	const r = await BARM_API.patch(`/routes/${routeCode}`, route)
	return r?.status === 200
}

// Obtener todas las rutas
export const getRoutes = async (orgCode: string): Promise<Route[]> => {
	const response = await BARM_API.get('/routes', {
		params: {
			organizationCode: orgCode
		}
	})

	if (response.status === 200) {
		return response.data.data?.map((route: any, index: number) => ({
			id: route.code,
			name: route.name,
			description: route.description,
			centerControlOperatorCode: route.centerControlOperatorCode
		}))
	}
}

// Obtener una ruta específica
export const getRouteData = async (routeCode: string): Promise<Route> => {
	const response = await BARM_API.get(`/routes/${routeCode}`)
	return response.data
}

// Crear un bus
export const createBus = async (code: string, bus: Bus): Promise<any | null> => {
	const r = await BARM_API.post('/routes/buses', bus, {
		params: {
			organizationCode: code
		}
	})
	return r?.data?.data ?? null
}

// Asociar un bus a una ruta
export const associateBusToRoute = async (routeCode: string, busCode: string): Promise<void> => {
	await BARM_API.post(`/routes/${routeCode}/buses/${busCode}/associate`)
}

// Crear un conductor de bus
export const createBusDriver = async (driver: any): Promise<void> => {
	await BARM_API.post('/routes/buses/bus-drivers', driver, {
		params: {
			organizationCode: 'ORG0001'
		}
	})
}

export const updateBusDriver = async (code: string, driver: any): Promise<void> => {
	await BARM_API.patch(`/routes/buses/bus-drivers/${code}`, driver)
}

// Asociar un conductor de bus a un bus
export const associateBusDriverToBus = async (busCode: string, driverCode: string): Promise<void> => {
	await BARM_API.patch(`/routes/buses/${busCode}/bus-drivers/${driverCode}`)
}

// Obtener conductores de bus por ruta
export const getBusDriversByRoute = async (routeCode: string): Promise<any> => {
	const response = await BARM_API.get(`/routes/${routeCode}/buses/bus-drivers`)
	return response.data
}

// Añadir paradas de bus a una ruta
export const addBusStopsToRoute = async (routeCode: string, stops: any[]): Promise<void> => {
	await BARM_API.post(`/routes/${routeCode}/stops`, { busStops: stops })
}

// Obtener paradas de bus por ruta
export const getBusStopsByRoute = async (routeCode: string): Promise<any> => {
	const response = await BARM_API.get(`/routes/${routeCode}/stops`)
	return response.data
}

export const getBusDriversOfOrganization = async (orgCode: string): Promise<any> => {
	const response = await BARM_API.get('/routes/buses/bus-drivers', {
		params: {
			organizationCode: orgCode
		}
	})
	return response?.data?.data?.map((driver: any) => ({
		id: driver.code,
		name: `${driver.firstName} ${driver.lastName}`
	}))
}

export const getBusDriversUnassigned = async (orgCode: string): Promise<any> => {
	try {
		const r = await BARM_API.get('/routes/buses/bus-drivers/without-assigned-bus', {
			params: {
				organizationCode: orgCode
			}
		})
		if (r.status === 200) {
			return r.data.data.map((driver: any) => {
				return {
					id: driver.code,
					name: `${driver.firstName} ${driver.lastName}`
				}
			})
		}
		return []
	} catch (error) {
		return []
	}
}

export const getBusOfOrganization = async (
	orgCode: string
): Promise<{
	columns: string[]
	rows: any[]
}> => {
	const response = await BARM_API.get('/routes/buses', {
		params: {
			organizationCode: orgCode
		}
	})
	const columns = ['Placa', 'Ruta', 'Capacidad', 'Conductor', 'Estado']
	if (response.status === 200) {
		const rows = response.data.data?.map((bus: any) => {
			const driverName = `${bus?.busDriver?.firstName ?? 'No'} ${bus?.busDriver?.lastName ?? 'Asignado'} `
			return {
				id: bus.code,
				placa: bus.licencePlate,
				ruta: bus?.route?.name ?? 'No asignada',
				capacidad: bus.capacity ?? 0,
				coductor: driverName,
				estado: bus.status
			}
		})
		return { columns: columns, rows: rows }
	}
	return { columns: columns, rows: [] }
}

export const deleteBus = async (busCode: string): Promise<boolean> => {
	const r = await BARM_API.delete(`/routes/buses/${busCode}`)
	if (r?.status === 200) {
		return true
	}
	return false
}

export const getBusData = async (busCode: string): Promise<any | null> => {
	try {
		const response = await BARM_API.get(`/routes/buses/${busCode}`)
		if (response.status === 200) {
			return response?.data?.data ?? null
		}
		return null
	} catch (error) {
		return null
	}
}

export const desassociateBusDriverFromBus = async (driverCode: string): Promise<boolean> => {
	const r = await BARM_API.patch(`/routes/buses/bus-drivers/${driverCode}`)
	if (r?.status === 200) {
		return true
	}
	return false
}

export const updateBus = async (busCode: string, bus: any): Promise<boolean> => {
	const r = await BARM_API.patch(`/routes/buses/${busCode}`, bus)
	if (r?.status === 200) {
		return true
	}
	return false
}
