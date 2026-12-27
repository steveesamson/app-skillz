---
name: form
description: Build a Svelte 5 form with validation using microkit, or microform for custom markup. Use when creating or editing a form, form field, validation rule, file input or rich text editor in a Svelte app.
---

# form

Use **microkit** (`ukit`): styled fields already wired to validation. Drop to **microform** ([MICROFORM.md](MICROFORM.md)) only where the design needs markup microkit can't draw, or the app doesn't use Tailwind and daisyUI. For one odd field in a microkit form, use the kit's `field` attachment instead.

References, each read at the tag of the installed version (such as `v3.1.0`), from `https://raw.githubusercontent.com/steveesamson/<repo>/<tag>/<path>`:

- [microkit repo](https://github.com/steveesamson/microkit): `README.md`, and `src/lib/types.ts` for each field's props.
- [microform repo](https://github.com/steveesamson/microform): `README.md` for validation rules, custom validators and files.

If microkit isn't installed, read [SETUP.md](SETUP.md).

## Steps

### 1. Write the form as its own component

It owns the fields and hands a record to its parent; the page does the saving. One component serves create and edit:

```svelte
<!-- lib/modules/notes/note-form.svelte -->
<script lang="ts">
	import ukit from '@steveesamson/microkit';
	import Checkmark from '@steveesamson/microkit/icons/checkmark.svelte';
	import type { FormSubmitData } from '@steveesamson/microform';
	import type { Note } from './types.ts';

	type Props = { note?: Note; busy?: boolean; onsave: (note: Note) => void; oncancel: () => void };
	let { note, busy = false, onsave, oncancel }: Props = $props();

	// The parent keys this form by note.
	// svelte-ignore state_referenced_locally
	const { Form, Input, FormButtons } = ukit({
		data: { title: note?.title ?? '' },
		options: { validateEvent: 'input' }
	});
	const onsubmit = ({ data }: FormSubmitData) => onsave({ id: note?.id, ...data } as Note);
</script>

<Form {onsubmit}>
	<Input name="title" validations={['required', 'maxlen:80']} />
	<FormButtons label={note ? 'Update' : 'Create'} Icon={Checkmark} {busy} {oncancel} />
</Form>
```

- Call `ukit()` once per component, at the top level of its script. A second form is a second component.
- List every field in `data` with a starting value: `name` is type-checked against its keys.
- Icons are one file each, `icons/checkmark.svelte` (before 3.0.2, only without the extension). The names are the files in the repo's [`src/lib/icons`](https://github.com/steveesamson/microkit/tree/main/src/lib/icons).
- `validateEvent: 'input'` enables the submit button as the user types; the default, `blur`, waits for them to leave the field.
- Match the validations to the API's schema, and still show the API's error: the server has the last word.

### 2. Choose the fields

| Data | Field |
| --- | --- |
| Short text, email, number, date | `Input` with `type` |
| Password | `Input type="password"`, `match:<name of the first field>` on its confirmation |
| One of a few / several of a few | `Input type="radio"` / `type="checkbox"` with `items` |
| One of many | `Select` with `items` |
| Long text | `Textarea` |
| Files | `Input type="file"` |
| Formatted text | `RichText`; `RichEditor` when it has images, video or code |

`items` are read through `labelKey` and `valueKey`. Values arrive as strings, and a checkbox group as one comma-joined string, so convert in `onsubmit` where the API expects a number, boolean or list.

### 3. Use it in the page

```svelte
{#key editing?.id}
	<NoteForm note={editing} {busy} onsave={save} oncancel={() => (editing = undefined)} />
{/key}
```

- `{#key}` rebuilds the form when the record changes; `data` is read only once. To also clear it after each create, add a counter to the key and raise it on success.
- For a record that arrives while the form is showing, call the kit's `reset(record)`.
- Save with a svesta store (`svesta`). Set `busy` around the save, and keep the user's input when it fails.

microkit also exports what the page needs around a form, imported by name:

- `Toast` (3.1.0 or later) shows the outcome of a save. Render `<Toast {toast} />` once, in the root layout, with `toast` from svesta's `useEvents<string>('toast')`; then any component sets `toast.value` or `toast.error`. `web-init` apps already have it.
- `Prompt` asks before a delete: `<Prompt title="Delete this note?" yesLabel="Delete" show={!!doomed} onyes={remove} onno={() => (doomed = undefined)}>…</Prompt>`.

For files or a `RichEditor`, `onsubmit` also receives `files`: read [FILES.md](FILES.md).

### 4. Prove it

`pnpm check` and `pnpm lint`, then in a browser: submit is disabled while a required field is empty, each rule shows its message, creating clears the form, editing opens filled in, and an error from the API is shown with the input kept.

In development, `ownership_invalid_binding` warnings from inside microkit are harmless.
