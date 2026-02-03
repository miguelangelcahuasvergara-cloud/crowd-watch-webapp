import axios from 'axios'

const api = axios.create({
	baseURL: import.meta.env.VITE_DAAP_BASE_URL,
	headers: {
		Authorization: `Bearer ${localStorage.getItem('jwt_access_token') || ''}`,
		'Content-Type': 'application/json'
	}
})

// Get last week patterns
export async function getLastWeekPatterns(routeCode: string) {
	const endpoint = `/routes/${routeCode}/crowding-patterns`
	const response = await api.get(endpoint)
	return response.data
}

// Get weekly consecutive crowding patterns
export async function getWeeklyConsecutivePatterns(routeCode: string) {
	const endpoint = `/routes/${routeCode}/consecutive-crowding-patterns`
	const response = await api.get(endpoint)
	return response?.data
}

// Get routes performance
export async function getRoutesPerformance(routeCodes: string[], daysInterval: number) {
	const endpoint = `/routes/performances`
	const payload = { routeCodes, daysInterval }
	const response = await api.post(endpoint, payload)
	return response?.data
}

// Get last weekly crowding prediction
export const getLastWeeklyCrowdingPrediction = async (routeCode: string) => {
	const endpoint = `/routes/${routeCode}/weekly-crowding-predictions`
	const response = await api.get(endpoint)
	return response?.data
}

// Get last monthly crowding prediction
export async function getLastMonthlyCrowdingPrediction(routeCode: string) {
	const endpoint = `/routes/${routeCode}/monthly-crowding-predictions`
	const response = await api.get(endpoint)
	return response?.data
}

// Export dashboard to CSV by route code
export async function exportDashboardToCsv(routeCode: string) {
	const endpoint = `/dashboard/routes/${routeCode}/csv`
	return await api.get(endpoint, { responseType: 'blob' })
}

export async function getHighestOccupancy(orgCode: string) {
	return (
		await api.get('/dashboard/routes/highest-occupancy', {
			params: {
				organizationCode: orgCode
			}
		})
	)?.data
}

export async function getLowestOccupancy(orgCode: string) {
	return (
		await api.get('/dashboard/routes/lowest-occupancy', {
			params: {
				organizationCode: orgCode
			}
		})
	)?.data
}
