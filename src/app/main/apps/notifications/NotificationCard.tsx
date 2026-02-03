import { selectContrastMainTheme } from '@fuse/core/FuseSettings/fuseSettingsSlice'
import FuseSvgIcon from '@fuse/core/FuseSvgIcon'
import FuseTheme from '@fuse/core/FuseTheme'
import NavLinkAdapter from '@fuse/core/NavLinkAdapter'
import Card from '@mui/material/Card'
import blue from '@mui/material/colors/blue'
import green from '@mui/material/colors/green'
import orange from '@mui/material/colors/orange'
import red from '@mui/material/colors/red'
import yellow from '@mui/material/colors/yellow'
import IconButton from '@mui/material/IconButton'
import { darken, useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import { useAppSelector } from 'app/store/hooks'
import clsx from 'clsx'
import { formatDistanceToNow } from 'date-fns/formatDistanceToNow'
import { es } from 'date-fns/locale'
import { MouseEvent } from 'react'
import { NotificationModelType } from './models/NotificationModel'

type NotificationCardProps = {
	item: NotificationModelType
	className?: string
	onClose: (T: string) => void
}

const variantBgColors = {
	success: green[600],
	info: blue[700],
	error: red[600],
	warning: orange[600],
	alert: yellow[700]
}

/**
 * The notification card.
 */
function NotificationCard(props: NotificationCardProps) {
	const { item, className, onClose } = props
	const theme = useTheme()

	let bgColor = theme.palette.background.paper

	const contrastTheme = useAppSelector(selectContrastMainTheme(bgColor))

	const handleClose = (ev: MouseEvent<HTMLButtonElement>) => {
		ev.preventDefault()
		ev.stopPropagation()

		if (onClose) {
			onClose(item?.id)
		}
	}

	return (
		<FuseTheme theme={contrastTheme}>
			<Card
				className={clsx(
					'relative flex min-h-64 w-full items-center space-x-8 rounded-xl p-20 shadow',
					className
				)}
				sx={{
					backgroundColor: bgColor,
					color: contrastTheme.palette.text.primary,
					...(item.link ? { '&:hover': { backgroundColor: darken(bgColor, 0.05) } } : {})
				}}
				elevation={0}
				component={item.link ? NavLinkAdapter : 'div'}
				to={item.link || ''}
				role={item.link && 'button'}
			>
				<div className="flex flex-auto flex-col">
					{item?.priority && (
						<Typography
							className={`line-clamp-1 font-semibold ${
								item.priority === 'High'
									? 'text-red-500'
									: item.priority === 'Medium'
										? 'text-orange-500'
										: 'text-green-500'
							}`}
						>
							{item.priority === 'High' ? 'Alta' : item.priority === 'Medium' ? 'Media' : 'Baja'}
						</Typography>
					)}

					{item?.message && (
						<div
							className="line-clamp-2"
							// eslint-disable-next-line react/no-danger
							dangerouslySetInnerHTML={{ __html: item.message }}
						/>
					)}

					{item?.createdAt && (
						<Typography className="mt-8 text-sm leading-none opacity-60">
							{formatDistanceToNow(new Date(item.createdAt), {
								addSuffix: true,
								locale: es
							})}
						</Typography>
					)}
				</div>

				<IconButton
					disableRipple
					className="absolute right-0 top-0 p-8"
					color="inherit"
					size="small"
					onClick={handleClose}
				>
					<FuseSvgIcon
						size={12}
						className="opacity-75"
						color="inherit"
					>
						heroicons-solid:x-mark
					</FuseSvgIcon>
				</IconButton>
				{item.children}
			</Card>
		</FuseTheme>
	)
}

export default NotificationCard
