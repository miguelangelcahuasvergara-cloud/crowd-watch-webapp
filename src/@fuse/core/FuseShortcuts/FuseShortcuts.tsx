import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import clsx from 'clsx'
import { memo, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import _ from '@lodash'
import Box from '@mui/material/Box'
import FuseSvgIcon from '../FuseSvgIcon'
import { FuseFlatNavItemType } from '../FuseNavigation/types/FuseNavItemType'

type FuseShortcutsProps = {
	className?: string
	navigation: FuseFlatNavItemType[]
	onChange: (T: string[]) => void
	shortcuts?: string[]
	variant?: 'horizontal' | 'vertical'
}

/**
 * The FuseShortcuts component is responsible for rendering a list of shortcuts based on the navigation and shortcuts props.
 * It uses various MUI components to render the list items and search input.
 * The component is memoized to prevent unnecessary re-renders.
 */
function FuseShortcuts(props: FuseShortcutsProps) {
	const { navigation = [], shortcuts = [], onChange, variant = 'horizontal', className = '' } = props

	const searchInputRef = useRef<HTMLInputElement>(null)
	const [addMenu, setAddMenu] = useState<HTMLElement | null>(null)
	const [searchText, setSearchText] = useState('')
	const [searchResults, setSearchResults] = useState<FuseFlatNavItemType[]>([])
	const [shortcutItems, setShortcutItems] = useState<FuseFlatNavItemType[]>([])

	function addMenuClick(event: React.MouseEvent<HTMLElement>) {
		setAddMenu(event.currentTarget)
	}

	function addMenuClose() {
		setAddMenu(null)
	}

	function toggleInShortcuts(id: string) {
		let newShortcuts = [...shortcuts]

		newShortcuts = _.xor(newShortcuts, [id])

		onChange(newShortcuts)
	}

	return (
		<Box className={clsx('flex flex-shrink overflow-hidden', variant === 'vertical' ? 'flex-col' : '', className)}>
			<Menu
				id="add-menu"
				anchorEl={addMenu}
				open={Boolean(addMenu)}
				onClose={addMenuClose}
				classes={{
					paper: 'min-w-256'
				}}
				TransitionProps={{
					onEntered: () => {
						searchInputRef?.current?.focus()
					},
					onExited: () => {
						setSearchText('')
					}
				}}
			>
				<Divider />

				{useMemo(() => {
					if (searchText.length === 0 || !searchResults || searchResults.length === 0) {
						return null
					}

					return searchResults.map((_item) => (
						<ShortcutMenuItem
							shortcuts={shortcuts}
							key={_item.id}
							item={_item}
							onToggle={() => toggleInShortcuts(_item.id)}
						/>
					))
				}, [searchResults, shortcuts, searchText])}

				{searchText.length !== 0 && searchResults.length === 0 && (
					<Typography
						color="text.secondary"
						className="p-16 pb-8"
					>
						No results..
					</Typography>
				)}

				{useMemo(() => {
					if (searchText.length !== 0) {
						return null
					}

					return shortcutItems.map(
						(_item) =>
							_item && (
								<ShortcutMenuItem
									shortcuts={shortcuts}
									key={_item.id}
									item={_item}
									onToggle={() => toggleInShortcuts(_item.id)}
								/>
							)
					)
				}, [shortcutItems, shortcuts, searchText])}
			</Menu>
		</Box>
	)
}

function ShortcutMenuItem(props: {
	shortcuts: FuseShortcutsProps['shortcuts']
	item: FuseFlatNavItemType
	onToggle: (T: string) => void
}) {
	const { item, onToggle, shortcuts = [] } = props

	if (!item || !item.id) {
		return null
	}

	return (
		<Link
			to={item.url || ''}
			role="button"
		>
			<MenuItem key={item.id}>
				<ListItemIcon className="min-w-36">
					{item.icon ? (
						<FuseSvgIcon>{item.icon}</FuseSvgIcon>
					) : (
						<span className="text-center text-2xl font-semibold uppercase">{item.title[0]}</span>
					)}
				</ListItemIcon>
				<ListItemText primary={item.title} />
				<IconButton
					onClick={(ev) => {
						ev.preventDefault()
						ev.stopPropagation()
						onToggle(item.id)
					}}
					size="large"
				>
					<FuseSvgIcon color="action">
						{shortcuts.includes(item.id) ? 'heroicons-solid:star' : 'heroicons-outline:star'}
					</FuseSvgIcon>
				</IconButton>
			</MenuItem>
		</Link>
	)
}

export default memo(FuseShortcuts)
