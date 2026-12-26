# Your own handlers

```ts
import { ObjectId } from 'mongodb';
import { StatusCodes, appState } from 'appbee';

put('/:id/publish', async (req, res) => {
	const { model } = appState(); // inside the handler: it is empty at import time
	const Notes = model.Notes(req);
	const { data, error, status } = await Notes.update({
		query: { id: new ObjectId(`${req.context.params.id}`) },
		data: { published: true }
	});
	if (error) {
		return res.status(status ?? StatusCodes.INTERNAL_SERVER_ERROR).json({ error });
	}
	Notes.publishUpdate(req.aware(), data!);
	res.status(StatusCodes.OK).json({ data });
});
```

- Model calls return `{ data, error, status, recordCount }` and don't throw: check `error` each time.
- Your own calls skip the schema's conversions. On MongoDB pass `new ObjectId(id)`; a string matches nothing and reports no error.
- `publishCreate`, `publishUpdate` and `publishDestroy` run the model's post hooks and tell connected clients. Without them neither happens.
- Answer `{ data }` or `{ error }` with a real status: svesta stores depend on that shape.
- Any filter not on a unique key returns a list, even of one.
- Validate input that isn't the model's record with `use.schema(...)`: "Validating a request with `use.schema`".
- Hash passwords with `utils.useHash()`; read the hash back with `relaxExclude: true`.

Before writing uploads, captchas, Excel exports, paging or calls to other APIs by hand, look for them in the README: appbee has a helper for each.
