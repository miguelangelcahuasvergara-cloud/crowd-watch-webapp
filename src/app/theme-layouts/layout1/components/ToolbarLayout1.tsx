import { selectFuseCurrentLayoutConfig, selectToolbarTheme } from '@fuse/core/FuseSettings/fuseSettingsSlice'
import AppBar from '@mui/material/AppBar'
import Hidden from '@mui/material/Hidden'
import Toolbar from '@mui/material/Toolbar'
import { ThemeProvider } from '@mui/material/styles'
import { useAppSelector } from 'app/store/hooks'
import { Layout1ConfigDefaultsType } from 'app/theme-layouts/layout1/Layout1Config'
import NavbarToggleButton from 'app/theme-layouts/shared-components/navbar/NavbarToggleButton'
import { selectFuseNavbar } from 'app/theme-layouts/shared-components/navbar/navbarSlice'
import clsx from 'clsx'
import { memo } from 'react'
import UseJwtAuth from 'src/app/auth/services/useJwtAuth'
import NotificationPanelToggleButton from 'src/app/main/apps/notifications/NotificationPanelToggleButton'

type ToolbarLayout1Props = {
	className?: string
}

/**
 * The toolbar layout 1.
 */
function ToolbarLayout1(props: ToolbarLayout1Props) {
	const { user } = UseJwtAuth()
	const { className } = props
	const config = useAppSelector(selectFuseCurrentLayoutConfig) as Layout1ConfigDefaultsType
	const navbar = useAppSelector(selectFuseNavbar)
	const toolbarTheme = useAppSelector(selectToolbarTheme)

	return (
		<ThemeProvider theme={toolbarTheme}>
			<AppBar
				id="fuse-toolbar"
				className={clsx('relative z-20 flex border-b', className)}
				color="default"
				sx={{
					backgroundColor: (theme) =>
						theme.palette.mode === 'light'
							? toolbarTheme.palette.background.paper
							: toolbarTheme.palette.background.default
				}}
				position="static"
				elevation={0}
			>
				<Toolbar className="min-h-48 p-0 md:min-h-64">
					<div className="flex flex-1 px-8 md:px-16 space-x-8 ">
						{config.navbar.display && config.navbar.position === 'left' && (
							<>
								<Hidden lgDown>
									{(config.navbar.style === 'style-3' || config.navbar.style === 'style-3-dense') && (
										<NavbarToggleButton className="mx-0 h-40 w-40 p-0" />
									)}

									{config.navbar.style === 'style-1' && !navbar.open && (
										<NavbarToggleButton className="mx-0 h-40 w-40 p-0" />
									)}
								</Hidden>

								<Hidden lgUp>
									<NavbarToggleButton className="mx-0 h-40 w-40 p-0 sm:mx-8" />
								</Hidden>
							</>
						)}
					</div>

					<div className="flex items-center overflow-x-auto px-8 md:px-16 space-x-6">
						{user?.role === 'Control center operator' && <NotificationPanelToggleButton code={user.id} />}
					</div>

					{config.navbar.display && config.navbar.position === 'right' && (
						<>
							<Hidden lgDown>
								{(config.navbar.style === 'style-3' || config.navbar.style === 'style-3-dense') && (
									<NavbarToggleButton className="mx-0 h-40 w-40 p-0" />
								)}

								{config.navbar.style === 'style-1' && !navbar.open && (
									<NavbarToggleButton className="mx-0 h-40 w-40 p-0" />
								)}
							</Hidden>

							<Hidden lgUp>
								<NavbarToggleButton className="mx-0 h-40 w-40 p-0 sm:mx-8" />
							</Hidden>
						</>
					)}
				</Toolbar>
			</AppBar>
		</ThemeProvider>
	)
}

export default memo(ToolbarLayout1)
