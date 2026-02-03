export interface LoginResponse {
	token: string
	data: {
		id: string
		firstName: string
		lastName: string
		role: string
		organizationCode: string
		mail: string
		username: string
	}
}

export interface Token {
	code: string
	iat: number
	iss: string
	jti: string
	exp: number
	firstName: string
	lastName: string
	mustActivateRealTimeLocation: boolean
	organizationCode: string
	sub: string
	username: string
	groups: string[]
}
