import { styled } from '@mui/material/styles'
import Typography from '@mui/material/Typography'

const Root = styled('div')(({ theme }) => ({
	'& > .logo-icon': {
		transition: theme.transitions.create(['width', 'height'], {
			duration: theme.transitions.duration.shortest,
			easing: theme.transitions.easing.easeInOut
		})
	},
	'& > .badge': {
		transition: theme.transitions.create('opacity', {
			duration: theme.transitions.duration.shortest,
			easing: theme.transitions.easing.easeInOut
		})
	}
}))

/**
 * The logo component.
 */
function Logo() {
	return (
		<Root className="flex items-center space-x-8">
			<img
				className="logo-icon h-32 w-32"
				src="assets/images/logo/logo.svg"
				alt="logo"
			/>
			<div className="logo-text flex space-x-8 items-center">
				<Typography className="text-2xl tracking-light font-semibold">CrowdWatch</Typography>
			</div>
		</Root>
	)
}

export default Logo
