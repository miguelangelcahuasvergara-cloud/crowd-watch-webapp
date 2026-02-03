import React, { createContext, useCallback, useMemo, useState } from 'react'
import { PartialDeep } from 'type-fest'
import Authentication from './Authentication'
import JwtAuthProvider from './services/JwtAuthProvider'
import { User } from './user'

export type SignInPayload = {
	email: string
	password: string
}

export type AuthContextType = {
	updateUser?: (U: PartialDeep<User>) => void
	isAuthenticated: boolean
	setIsAuthenticated: (T: boolean) => void
	setAuthProvider: (T: string) => void
	getAuthProvider: () => string | null
	resetAuthProvider: () => string | null
}

export const AuthContext = createContext<AuthContextType>({
	isAuthenticated: false,
	setIsAuthenticated: () => {},
	setAuthProvider: () => {},
	getAuthProvider: () => null,
	resetAuthProvider: () => null
})

const authProviderLocalStorageKey = 'fuseReactAuthProvider'

type AuthenticationProviderProps = { children: React.ReactNode }

function AuthenticationProvider(props: AuthenticationProviderProps) {
	const { children } = props
	const [isAuthenticated, setIsAuthenticated] = useState(false)

	/**
	 * Get auth provider
	 */
	const getAuthProvider = useCallback(() => {
		return localStorage.getItem(authProviderLocalStorageKey)
	}, [])

	/**
	 * Set auth provider
	 */
	const setAuthProvider = useCallback((authProvider: string) => {
		if (authProvider) {
			localStorage.setItem(authProviderLocalStorageKey, authProvider)
		}
	}, [])

	/**
	 * Remove auth provider
	 */
	const resetAuthProvider = useCallback(() => {
		localStorage.removeItem(authProviderLocalStorageKey)
	}, [])

	const contextValue = useMemo(
		() =>
			({
				setIsAuthenticated,
				isAuthenticated,
				getAuthProvider,
				setAuthProvider,
				resetAuthProvider
			}) as AuthContextType,
		[getAuthProvider, setAuthProvider, resetAuthProvider, setIsAuthenticated, isAuthenticated]
	)

	return (
		<AuthContext.Provider value={contextValue}>
			<JwtAuthProvider>
				<Authentication>{children}</Authentication>
			</JwtAuthProvider>
		</AuthContext.Provider>
	)
}

export default AuthenticationProvider
