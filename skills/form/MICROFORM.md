# microform with your own markup

```svelte
<script lang="ts">
	import uform, { type FormSubmitData } from '@steveesamson/microform';

	let { onsave }: { onsave: (data: FormSubmitData['data']) => void } = $props();

	const { form, submit, errors, sanity } = uform({
		data: { email: '' },
		options: { validateEvent: 'input' }
	});
	const save = ({ data }: FormSubmitData) => onsave(data);
</script>

<form {@attach submit(save)}>
	<label for="email">Email</label>
	<input
		id="email"
		name="email"
		type="email"
		aria-invalid={!!errors.email}
		aria-describedby="email-error"
		{@attach form({ validations: ['required', 'email'] })}
	/>
	<p id="email-error" role="alert">{errors.email}</p>
	<button disabled={!sanity.ok}>Save</button>
</form>
```

- `form` and `submit` are attachments since 2.x. The older `use:form` and `use:submit` are gone; older code in the project may still show them.
- `form` keeps values in step by itself; add `bind:value` only when something else must write the field.
- An element without a `name`, such as a `contenteditable`, takes it as an option: `form({ name: 'bio', html: true })`.
- Rules and custom validators: "Validations" and "Overriding validators" in the [microform repo](https://github.com/steveesamson/microform)'s README.
