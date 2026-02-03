import FuseAuthorization from '@fuse/core/FuseAuthorization/FuseAuthorization'
import FuseSplashScreen from '@fuse/core/FuseSplashScreen/FuseSplashScreen'
import { useAppDispatch, useAppSelector } from 'app/store/hooks'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import useJwtAuth from './services/useJwtAuth'
import useAuth from './useAuth'
import { User } from './user'
import { resetUser, selectUserRole, setUser } from './user/store/userSlice'

type AuthenticationProps = {
	children: React.ReactNode
}

function Authentication(props: AuthenticationProps) {
	const { children } = props
	const { setAuthProvider, resetAuthProvider } = useAuth()
	const userRole = useAppSelector(selectUserRole)
	const dispatch = useAppDispatch()

	/**
	 * JWT Auth
	 */
	const { user: jwtUser, authStatus: jwtAuthStatus } = useJwtAuth()

	/**
	 * isLoading
	 */
	const [isLoading, setIsLoading] = useState(true)

	/**
	 * Check if services is in loading state
	 */
	const inProgress = useMemo(() => jwtAuthStatus === 'configuring', [jwtAuthStatus])

	/**
	 * Any user is authenticated
	 */
	const authenticated = useMemo(() => jwtAuthStatus === 'authenticated', [jwtAuthStatus])

	/**
	 * All users are unauthenticated
	 */
	const unAuthenticated = useMemo(() => jwtAuthStatus === 'unauthenticated', [jwtAuthStatus])

	/**
	 * Sign Out
	 */
	useEffect(() => {
		if (!inProgress && unAuthenticated) {
			handleSignOut()
		}
	}, [inProgress, authenticated])

	/**
	 * Loading state is false when all services are done loading
	 */
	useEffect(() => {
		if (!inProgress && !authenticated) {
			setIsLoading(false)
		}
	}, [inProgress, authenticated])

	/**
	 * Handle sign in
	 */
	const handleSignIn = useCallback((provider: string, userState: User) => {
		dispatch(setUser(userState)).then(() => {
			setAuthProvider(provider)
			setIsLoading(false)
		})
	}, [])

	/**
	 * Handle sign out
	 */
	const handleSignOut = useCallback(() => {
		dispatch(resetUser())
		resetAuthProvider()
	}, [])

	/**
	 * Handle Sign In on load
	 */
	useEffect(() => {
		if (inProgress || !authenticated) return
		if (authenticated && jwtUser) {
			handleSignIn('jwt', jwtUser)
		}
	}, [inProgress, authenticated, jwtUser, isLoading])

	return useMemo(
		() =>
			isLoading ? <FuseSplashScreen /> : <FuseAuthorization userRole={userRole}>{children}</FuseAuthorization>,
		[userRole, children, isLoading]
	)
}

export default Authentication
