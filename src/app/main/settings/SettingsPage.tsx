import FusePageSimple from '@fuse/core/FusePageSimple'
import { styled } from '@mui/material/styles'
import { closeSnackbar } from 'notistack'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import SettingsPageContent from './SettingsPageContent'
function SettingsPage() {
	const Root = styled(FusePageSimple)(({ theme }) => ({
		'& .FusePageSimple-header': {
			backgroundColor: theme.palette.background.paper,
			boxShadow: `inset 0 -1px 0 0px  ${theme.palette.divider}`
		}
	}))

	const location = useLocation()
	useEffect(() => {
		closeSnackbar()
	}, [location, closeSnackbar])

	return (
		<Root
			content={
				<div className="w-full pt-16 sm:pt-24">
					<div className="w-full px-24">
						<SettingsPageContent />
					</div>
				</div>
			}
		/>
	)
}
export default SettingsPage
