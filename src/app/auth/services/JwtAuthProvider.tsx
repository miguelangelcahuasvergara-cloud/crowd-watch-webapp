import { loginUser } from '@services/IAAMService'
import { Token } from '@services/types/IAAMTypes'
import { AxiosError } from 'axios'
import jwtDecode, { JwtPayload } from 'jwt-decode'
import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { roleRoutes } from '../authRoles'
import { User } from '../user'
import config from './jwtAuthConfig'

export type JwtAuthStatus = 'configuring' | 'authenticated' | 'unauthenticated'

export type JwtAuthConfig = {
	tokenStorageKey: string
}

export type SignInPayload = {
	email: string
	password: string
}

export type JwtAuthContextType = {
	user?: User
	updateUser: (U: User) => void
	signIn?: (credentials: SignInPayload) => Promise<User | AxiosError>
	signOut?: () => void
	isAuthenticated: boolean
	isLoading: boolean
	setIsLoading?: (T: boolean) => void
	authStatus: JwtAuthStatus
}

const defaultAuthContext: JwtAuthContextType = {
	isAuthenticated: false,
	isLoading: false,
	user: null,
	updateUser: null,
	signIn: null,
	signOut: null,
	setIsLoading: () => {},
	authStatus: 'configuring'
}

export const JwtAuthContext = createContext<JwtAuthContextType>(defaultAuthContext)

export type JwtAuthProviderProps = {
	children: React.ReactNode
}

function JwtAuthProvider(props: JwtAuthProviderProps) {
	const [user, setUser] = useState<User>(null)
	const [isLoading, setIsLoading] = useState(true)
	const [isAuthenticated, setIsAuthenticated] = useState(false)
	const [authStatus, setAuthStatus] = useState('configuring')
	const { children } = props
	const navigate = useNavigate()

	/**
	 * Handle sign-in success
	 */
	const handleSignInSuccess = useCallback((userData: User, accessToken: string) => {
		setSession(accessToken)
		setIsAuthenticated(true)
		setUser(userData)
	}, [])
	/**
	 * Handle sign-in failure
	 */
	const handleSignInFailure = useCallback((error: AxiosError) => {
		resetSession()
		setIsAuthenticated(false)
		setUser(null)
		handleError(error)
	}, [])

	/**
	 * Handle error
	 */
	const handleError = useCallback((_error: AxiosError) => {
		console.error(_error)
		resetSession()
		setIsAuthenticated(false)
		setUser(null)
	}, [])

	// Set session
	const setSession = useCallback((accessToken: string) => {
		if (accessToken) {
			localStorage.setItem(config.tokenStorageKey, accessToken)
			// axios.defaults.headers.common.Authorization = `Bearer ${accessToken}`
			// axios.defaults.withCredentials = true
		}
	}, [])

	// Reset session
	const resetSession = useCallback(() => {
		localStorage.removeItem(config.tokenStorageKey)
		localStorage.removeItem('fuseReactAuthProvider')
		// delete axios.defaults.headers.common.Authorization
	}, [])

	// Get access token from local storage
	const getAccessToken = useCallback(() => {
		return localStorage.getItem(config.tokenStorageKey)
	}, [])

	// Check if the access token is valid
	const isTokenValid = useCallback((accessToken: string) => {
		if (accessToken) {
			try {
				const decoded = jwtDecode<JwtPayload>(accessToken)
				const currentTime = Date.now() / 1000
				return decoded.exp > currentTime
			} catch (error) {
				return false
			}
		}

		return false
	}, [])

	// Check if the access token exist and is valid on mount
	useEffect(() => {
		const attemptAutoLogin = () => {
			const accessToken = getAccessToken()
			if (isTokenValid(accessToken)) {
				const decoded = jwtDecode<Token>(accessToken)
				setUser({
					id: decoded.code,
					firstName: decoded.firstName,
					lastName: decoded.lastName,
					username: decoded.username,
					mail: decoded.sub,
					role: decoded.groups[0],
					organizationCode: decoded.organizationCode
				})
				setAuthStatus('authenticated')
				handleSignInSuccess(
					{
						id: decoded.code,
						firstName: decoded.firstName,
						lastName: decoded.lastName,
						username: decoded.username,
						mail: decoded.sub,
						role: decoded.groups[0],
						organizationCode: decoded.organizationCode
					},
					accessToken
				)
				redirect(decoded.groups[0])
				return true
			} else {
				resetSession()
				setAuthStatus('unauthenticated')
				return false
			}
		}

		if (!isAuthenticated) {
			attemptAutoLogin()
		}
		setIsLoading(false)
	}, [isAuthenticated])

	const redirect = (userRole: string) => {
		const redirectRoute = roleRoutes[userRole] || '/home'
		navigate(redirectRoute)
	}

	const signIn = useCallback(
		async (credentials: SignInPayload) => {
			try {
				const response = await loginUser(credentials.email, credentials.password)
				if (!response) {
					setAuthStatus('unauthenticated') // Configura 'unauthenticated' en caso de fallo
					return null
				}
				handleSignInSuccess(response.data, response.token)
				setAuthStatus('authenticated') // Configura 'authenticated' después del éxito
				const userRole = response.data.role
				redirect(userRole)
				return response.data
			} catch (error) {
				handleSignInFailure(error)
				setAuthStatus('unauthenticated') // Configura 'unauthenticated' en caso de error
				return error
			}
		},
		[handleSignInSuccess, handleSignInFailure]
	)

	/**
	 * Sign out
	 */
	const signOut = useCallback(() => {
		resetSession()
		setIsAuthenticated(false)
		setUser(null)
		setAuthStatus('unauthenticated')
	}, [])

	// useEffect(() => {
	// 	if (user) {
	// 		setAuthStatus('authenticated')
	// 	} else {
	// 		setAuthStatus('unauthenticated')
	// 	}
	// }, [isAuthenticated, user])

	const authContextValue = useMemo(
		() =>
			({
				user,
				isAuthenticated,
				authStatus,
				isLoading,
				signIn,
				signOut,
				setIsLoading
			}) as JwtAuthContextType,
		[user, isAuthenticated, isLoading, signIn, signOut, setIsLoading]
	)

	return <JwtAuthContext.Provider value={authContextValue}>{children}</JwtAuthContext.Provider>
}

export default JwtAuthProvider
