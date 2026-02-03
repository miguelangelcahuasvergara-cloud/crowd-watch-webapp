import FuseShortcuts from '@fuse/core/FuseShortcuts'
import { useAppDispatch, useAppSelector } from 'app/store/hooks'
import withSlices from 'app/store/withSlices'
import { selectUser } from 'src/app/auth/user/store/userSlice'
import { navigationSlice, selectFlatNavigation } from './store/navigationSlice'

type NavigationShortcutsProps = {
	className?: string
	variant?: 'horizontal' | 'vertical'
}

/**
 * The navigation shortcuts.
 */
function NavigationShortcuts(props: NavigationShortcutsProps) {
	const { variant, className } = props
	const dispatch = useAppDispatch()
	const navigation = useAppSelector(selectFlatNavigation)
	const user = useAppSelector(selectUser)

	return (
		<FuseShortcuts
			className={className}
			variant={variant}
			navigation={navigation}
			onChange={()=>{}}
		/>
	)
}

const NavigationShortcutsWithSlices = withSlices<NavigationShortcutsProps>([navigationSlice])(NavigationShortcuts)

export default NavigationShortcutsWithSlices
