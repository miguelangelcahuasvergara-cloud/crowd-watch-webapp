import jwtDecode from 'jwt-decode'
import UserData from './intefaces/userData'

export const useJWTdata = () => {
	const userData: UserData = jwtDecode(localStorage.getItem('jwt_access_token'))
	return {
		...userData,
		role: userData.groups[0]
	}
}
