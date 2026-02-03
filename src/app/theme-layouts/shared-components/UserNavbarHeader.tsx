import { darken, styled } from '@mui/material/styles'
import Avatar from '@mui/material/Avatar'
import Typography from '@mui/material/Typography'
import { selectUser } from 'src/app/auth/user/store/userSlice'
import { useAppSelector } from 'app/store/hooks'

const Root = styled('div')(({ theme }) => ({
	'& .username, & .email': {
		transition: theme.transitions.create('opacity', {
			duration: theme.transitions.duration.shortest,
			easing: theme.transitions.easing.easeInOut
		})
	},

	'& .avatar': {
		background: darken(theme.palette.background.default, 0.05),
		transition: theme.transitions.create('all', {
			duration: theme.transitions.duration.shortest,
			easing: theme.transitions.easing.easeInOut
		}),
		bottom: 0,
		'& > img': {
			borderRadius: '50%'
		}
	}
}))

/**
 * The user navbar header.
 */
function UserNavbarHeader() {
	const user = useAppSelector(selectUser)

	return (
		<Root className="user relative flex flex-col items-center justify-center p-16 pb-14 shadow-0">
			<div className="mb-24 flex items-center justify-center">
				<Avatar
					sx={{
						background: (theme) => darken(theme.palette.background.default, 0.05),
						color: (theme) => theme.palette.text.secondary
					}}
					className="avatar md:mx-4"
				>
					{user.username[0]}
				</Avatar>
			</div>
			<Typography className="username whitespace-nowrap text-base font-medium">{user?.username}</Typography>
			<Typography
				className="email whitespace-nowrap text-md font-medium"
				color="text.secondary"
			>
				{user.mail}
			</Typography>
		</Root>
	)
}

export default UserNavbarHeader
