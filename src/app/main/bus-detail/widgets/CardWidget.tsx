import FuseLoading from '@fuse/core/FuseLoading'
import FuseSvgIcon from '@fuse/core/FuseSvgIcon'
import { Tooltip } from '@mui/material'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { memo } from 'react'

function CardWidget(props: { data: any; isLoading: boolean; title: string; color: string }) {
	const { data: widgets, isLoading, title, color } = props

	const widget = widgets[title]

	if (isLoading) {
		return <FuseLoading />
	}

	if (!widget) {
		return null
	}

	return (
		<Paper className="flex flex-col flex-auto flex-wrap  space-x-4 shadow rounded-xl overflow-hidden justify-between">
			<div className="flex items-center justify-between px-8 pt-8">
				<Typography
					className="px-12 text-lg font-medium tracking-tight leading-6 truncate"
					color="text.secondary"
				>
					{title}
				</Typography>
				<Tooltip title="Conoce el estado de ocupacion de tu unidad">
					<IconButton aria-label="more">
						<FuseSvgIcon>heroicons-outline:information-circle</FuseSvgIcon>
					</IconButton>
				</Tooltip>
			</div>
			<div className="text-center mt-16">
				<Typography className={`text-7xl sm:text-8xl font-bold tracking-tight leading-none text-blue-500`}>
					{String(widget.count)}
				</Typography>
				<Typography className={`text-lg font-medium text-blue-600`}>{widget.description}</Typography>
			</div>
			<Typography
				className="flex items-baseline justify-center w-full mt-20 mb-24 space-x-8"
				color="text.secondary"
			>
				<span className="truncate">{widget.extra.name}:</span>
				<b>{String(widget.extra.count)}</b>
				<span className="truncate"> </span>
				<b></b>
			</Typography>
		</Paper>
	)
}

export default memo(CardWidget)

// colors blue, red, amber, green.
