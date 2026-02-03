import { zodResolver } from '@hookform/resolvers/zod'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { AxiosError } from 'axios'
import { useSnackbar } from 'notistack'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import useJwtAuth from '../useJwtAuth'

const schema = z.object({
	email: z.string().email('You must enter a valid email').nonempty('You must enter an email'),
	password: z
		.string()
		.min(4, 'Password is too short - must be at least 4 chars.')
		.nonempty('Please enter your password.')
})

type FormType = {
	email: string
	password: string
}

const defaultValues = {
	email: '',
	password: ''
}

function JwtSignInForm() {
	const { signIn } = useJwtAuth()
	const { enqueueSnackbar } = useSnackbar()
	const { control, formState, handleSubmit, setValue, setError } = useForm<FormType>({
		mode: 'onChange',
		defaultValues,
		resolver: zodResolver(schema)
	})

	const { isValid, dirtyFields, errors } = formState

	useEffect(() => {
		setValue('email', '', { shouldDirty: false, shouldValidate: false })
		setValue('password', '', { shouldDirty: false, shouldValidate: false })
	}, [setValue])

	async function onSubmit(formData: FormType) {
		const { email, password } = formData
		signIn({ email, password })
			.then((res) => {
				if (!res) {
					enqueueSnackbar('Credenciales Invalidas', { variant: 'error' })
				}
			})
			.catch((error) => {
				if (error instanceof AxiosError) {
					const errorData = error.response?.data
					errorData?.forEach((err: { type: string; message: string }) => {
						setError(err.type as keyof FormType, {
							type: 'manual',
							message: err.message
						})
					})
				}
			})
	}

	return (
		<form
			name="loginForm"
			noValidate
			className="mt-32 flex w-full flex-col justify-center"
			onSubmit={handleSubmit(onSubmit)}
		>
			<Controller
				name="email"
				control={control}
				render={({ field }) => (
					<TextField
						{...field}
						className="mb-24"
						label="Email"
						autoFocus
						type="email"
						error={!!errors.email}
						helperText={errors?.email?.message}
						variant="outlined"
						required
						fullWidth
					/>
				)}
			/>

			<Controller
				name="password"
				control={control}
				render={({ field }) => (
					<TextField
						{...field}
						className="mb-24"
						label="Password"
						type="password"
						error={!!errors.password}
						helperText={errors?.password?.message}
						variant="outlined"
						required
						fullWidth
					/>
				)}
			/>

			<Button
				variant="contained"
				color="secondary"
				className="mt-16 w-full"
				aria-label="Sign in"
				disabled={!isValid || Object.keys(dirtyFields).length === 0}
				type="submit"
				size="large"
			>
				Sign in
			</Button>
		</form>
	)
}

export default JwtSignInForm
