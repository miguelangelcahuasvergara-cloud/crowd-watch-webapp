import axios from 'axios'

// Configuración de Axios para RTM
const RTM_API = axios.create({
	baseURL: import.meta.env.VITE_RTMH_BASE_URL,
	headers: {
		Authorization: `Bearer ${localStorage.getItem('jwt_access_token') || ''}`,
		'Content-Type': 'application/json'
	}
})

// Activar monitoreo de un bus
export const activateBusMonitoring = async (busCode: string): Promise<boolean> => {
	const r = await RTM_API.put(`/buses/${busCode}/monitoring/activate`)
	if (r?.status === 200) {
		return true
	}
	return false
}

// Desactivar monitoreo de un bus
export const deactivateBusMonitoring = async (busCode: string): Promise<boolean> => {
	const r = await RTM_API.put(`/buses/${busCode}/monitoring/deactivate`)
	if (r?.status === 200) {
		return true
	}
	return false
}

export const registerNewBusStateListener = async (
	organizationCode: string,
	routeCode: string,
	busCode: string
): Promise<{ url: string; userId: string } | null> => {
	const r = await RTM_API.post(`/buses/${busCode}/monitoring/access`, {
		organizationCode,
		routeCode,
		busCode
	})

	if (r?.status === 200) {
		return { ...r.data.data }
	}
	return null
}

export const unregisterBusStateListener = async (
	userId: string,
	busCode: string,
	organizationCode: string,
	routeCode: string
): Promise<boolean> => {
	return RTM_API.delete(`/buses/${busCode}/monitoring/access/${userId}`, {
		data: {
			organizationCode,
			routeCode,
			busCode
		}
	})
		.then((r) => r?.status === 200)
		.catch(() => false)
}

export const registerNewRouteStateListener = async (
	routeCode: string,
	organizationCode: string
): Promise<{ url: string; userId: string } | null> => {
	const r = await RTM_API.post(`/routes/${routeCode}/route-state/access`, {
		organizationCode,
		routeCode
	})

	if (r?.status === 200) {
		return { ...r.data.data }
	}
	return null
}

export const unregisterRouteStateListener = async (
	userId: string,
	routeCode: string,
	organizationCode: string
): Promise<boolean> => {
	return await RTM_API.delete(`/routes/${routeCode}/route-state/access/${userId}`, {
		data: {
			organizationCode,
			routeCode
		}
	})
}
