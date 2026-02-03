/**
 * Create aliases for the paths
 */
const aliases = (prefix = `src`) => ({
	'@fuse': `${prefix}/@fuse`,
	'@history': `${prefix}/@history`,
	'@lodash': `${prefix}/@lodash`,
	'@services': `${prefix}/@services`,
	'@mock-api': `${prefix}/@mock-api`,
	'@schema': `${prefix}/@schema`,
	'@services': `${prefix}/services`,
	'app/store': `${prefix}/app/store`,
	'app/shared-components': `${prefix}/app/shared-components`,
	'app/configs': `${prefix}/app/configs`,
	'app/theme-layouts': `${prefix}/app/theme-layouts`,
	'app/AppContext': `${prefix}/app/AppContext`
})

module.exports = aliases
