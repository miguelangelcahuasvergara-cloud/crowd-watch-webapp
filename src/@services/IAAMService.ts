import axios from 'axios'
import jwtDecode from 'jwt-decode'
import { LoginResponse, Token } from './types/IAAMTypes'

// Configuración de Axios para IAAM
const IAAM_API = axios.create({
	baseURL: import.meta.env.VITE_IAAM_BASE_URL,
	headers: {
		'Content-Type': 'application/json'
	}
})

// Iniciar sesión de un usuario
export const loginUser = async (email: string, password: string): Promise<LoginResponse | null> => {
	try {
		const response = await IAAM_API.post('/auth/login', { emailAddress: email, password })

		if (response.status === 200 && response.data?.data) {
			const decodedData = jwtDecode<Token>(response.data?.data)

			return {
				token: response.data?.data,
				data: {
					id: decodedData.code,
					firstName: decodedData.firstName,
					lastName: decodedData.lastName,
					role: decodedData.groups[0],
					organizationCode: decodedData.organizationCode,
					mail: decodedData.sub,
					username: decodedData.username
				}
			}
		}

		return null
	} catch (error) {
		console.error('Login failed:', error)
		return null
	}
}

export const registerUser = async (user: any): Promise<boolean> => {
	const response = await IAAM_API.post('/auth/register', { ...user })
	if (response?.status === 200) {
		return true
	}
	return false
}

// Obtener operadores y conductores
export const getCenterControlOperatorsAndBusDrivers = async (orgCode: string): Promise<any | null> => {
	// se auth token
	const response = await IAAM_API.get(`/organizations/${orgCode}/users`, {
		headers: {
			Authorization: `Bearer ${localStorage.getItem('jwt_access_token') || ''}`
		}
	})
	if (response.status === 200) {
		const { data } = response.data
		return data.map((user: any) => ({
			id: user.code,
			firstName: user.firstName,
			lastName: user.lastName,
			emailAddress: user.emailAddress,
			role: user.role,
			licenseNumber: user.licenseNumber
		}))
	}
	return null
}

export const deleteUser = async (userCode: string): Promise<boolean> => {
	const response = await IAAM_API.delete(`/organizations/users/${userCode}`, {
		headers: {
			Authorization: `Bearer ${localStorage.getItem('jwt_access_token') || ''}`
		}
	})

	if (response?.status === 200) {
		return true
	}
	return false
}

export const updateUser = async (userCode: string, user: any): Promise<boolean> => {
	const response = await IAAM_API.patch(
		`/organizations/users/${userCode}`,
		{
			...user
		},
		{
			headers: {
				Authorization: `Bearer ${localStorage.getItem('jwt_access_token') || ''}`
			}
		}
	)

	if (response?.status === 200) {
		return true
	}
	return false
}
