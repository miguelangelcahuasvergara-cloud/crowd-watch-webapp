import createCache, { Options } from '@emotion/cache'
import { CacheProvider } from '@emotion/react'
import FuseLayout from '@fuse/core/FuseLayout'
import { selectMainTheme } from '@fuse/core/FuseSettings/fuseSettingsSlice'
import FuseTheme from '@fuse/core/FuseTheme'
import { useAppSelector } from 'app/store/hooks'
import { selectCurrentLanguageDirection } from 'app/store/i18nSlice'
import themeLayouts from 'app/theme-layouts/themeLayouts'
import { SnackbarProvider } from 'notistack'
import { useMemo } from 'react'
import { useSelector } from 'react-redux'
import rtlPlugin from 'stylis-plugin-rtl'
import AuthenticationProvider from './auth/AuthenticationProvider'
import withAppProviders from './withAppProviders'

// import axios from 'axios'
/**
 * Axios HTTP Request defaults
 */
// axios.defaults.baseURL = "";
// axios.defaults.headers.common['Access-Control-Allow-Origin'] = '*'
// axios.defaults.headers.common['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS, PATCH'
// axios.defaults.headers.common['Content-Type'] = 'application/x-www-form-urlencoded';

const emotionCacheOptions = {
	rtl: {
		key: 'muirtl',
		stylisPlugins: [rtlPlugin],
		insertionPoint: document.getElementById('emotion-insertion-point')
	},
	ltr: {
		key: 'muiltr',
		stylisPlugins: [],
		insertionPoint: document.getElementById('emotion-insertion-point')
	}
}

/**
 * The main App component.
 */
function App() {
	const langDirection = useAppSelector(selectCurrentLanguageDirection)
	const mainTheme = useSelector(selectMainTheme)

	const cacheProviderValue = useMemo(
		() => createCache(emotionCacheOptions[langDirection] as Options),
		[langDirection]
	)

	return (
		<CacheProvider value={cacheProviderValue}>
			<FuseTheme
				theme={mainTheme}
				root
			>
				<AuthenticationProvider>
					<SnackbarProvider
						maxSnack={5}
						anchorOrigin={{
							vertical: 'bottom',
							horizontal: 'right'
						}}
						classes={{
							containerRoot: 'bottom-0 right-0 mb-52 md:mb-68 mr-8 lg:mr-80 z-99'
						}}
					>
						<FuseLayout layouts={themeLayouts} />
					</SnackbarProvider>
				</AuthenticationProvider>
			</FuseTheme>
		</CacheProvider>
	)
}

const AppWithProviders = withAppProviders(App)

export default AppWithProviders
