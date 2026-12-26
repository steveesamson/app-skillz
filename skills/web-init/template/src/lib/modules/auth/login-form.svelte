<script lang="ts">
	import ukit from '@steveesamson/microkit';
	import Envelope from '@steveesamson/microkit/icons/envelope.svelte';
	import SignIn from '@steveesamson/microkit/icons/sign-in.svelte';
	import type { FormSubmitData } from '@steveesamson/microform';

	type Credentials = { email: string; password: string };
	type Props = { busy?: boolean; onsubmit: (credentials: Credentials) => void };
	let { busy = false, onsubmit }: Props = $props();

	const { Form, Input, FormButtons } = ukit({
		data: { email: '', password: '' },
		options: { validateEvent: 'input' }
	});
	const submit = ({ data }: FormSubmitData) => onsubmit(data as Credentials);
</script>

<Form class="flex flex-col gap-2" onsubmit={submit}>
	<Input
		name="email"
		type="email"
		iconBefore={{ Icon: Envelope, label: 'email', presentation: true }}
		validations={['required', 'email']}
	/>
	<Input name="password" type="password" validations={['required']} />
	<FormButtons label="Sign in" Icon={SignIn} {busy} />
</Form>
