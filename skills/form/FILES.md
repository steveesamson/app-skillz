# Files and rich editors

`onsubmit` receives `{ data, files }`. Picked files are in `data.media`, each with a temporary `blob:` URL that only this browser tab can open, so upload them before saving. `files` is missing when there is nothing to upload or delete.

With a svesta store and S3 or a compatible service:

```ts
const onsubmit = async ({ data, files }: FormSubmitData) => {
	const { error } = await posts
		.s3(files, data) // uploads, and swaps each blob: URL in data, editor HTML included
		.save((d) => ({ id: post?.id, title: d.title, media: d.media }))
		.cleanup(); // deletes removed uploads, frees the previews
	if (error) toast.error = error;
};
```

- Nothing runs until the chain is awaited. Submitting again after a failure sends only the files that failed.
- The endpoint is set with `s3` on `Transport.configure` or the store. The server side is appbee's `use.media`: "Uploads to S3" in the [appbee repo](https://github.com/steveesamson/appbee#uploads-to-s3).
- The model must declare `media`, as saved: `{ url, type, kind, fileType, fileName, uploaded }`. Keep `uploaded: true`, which is how a later edit knows the file is yours to delete.
- Limit files in the form with `accept` and `'file-size-mb:3'`; the server enforces its own limits as well.

Without S3, read each file from `files.pendings[item.url].file`, send it your own way, put the stored URL on the item, save, then call `files.clear()`.

A `RichEditor` stores HTML in its field and its document as JSON in `<name>_json`. Save both: the JSON is what a later edit loads. Treat the HTML as untrusted wherever it is shown with `{@html}`: sanitise it first.
