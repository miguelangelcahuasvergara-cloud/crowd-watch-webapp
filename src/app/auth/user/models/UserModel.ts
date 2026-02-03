import _ from '@lodash'
import { User } from 'src/app/auth/user'
import { PartialDeep } from 'type-fest'

/**
 * Creates a new user object with the specified data.
 */
function UserModel(data: PartialDeep<User>): User {
	data = data || {}

	return _.defaults(data, {
		id: '',
		role: null, // guest
		firstName: 'Guest',
		lastName: 'user',
		username: 'guest',
		mail: 'example@example.com',
		organizationCode: 'test'
	})
}

export default UserModel
