# A database per tenant

For an app that already runs. The README's "Multi-tenancy" has the whole subject; this is what the template needs.

1. In `src/bee/config/application.ts`, set `useMultiTenant: true`. `core` in `config/store.ts` stays, for what tenants share.
2. Say where tenants come from: a key each in `config/store.ts` for a few that rarely change, or `config/tenants.ts` with `resolve` and `list` for tenants added while the app runs ("Adding tenants without a restart").
3. Decide how a request without a token finds its tenant. Every request now needs a token with a `tenant` claim, so the template's sign-up, sign-in and `/health` answer 401 until you do one of these:
   - **Each tenant has its own hostname**: add `identify` to `config/tenants.ts` ("Choosing the tenant from the hostname").
   - **Tenants share one address**: issue tokens from a separate single-tenant appbee app with the same `tokenSecret`, and remove `modules/auth` here.
4. With `identify`, put the tenant in the tokens that `modules/auth/controller.ts` signs. In both handlers call `session(data, req.context.tenant)`, or `session(user, req.context.tenant)`, and sign it:

```ts
const session = async ({ id, email, fullName, role }: StoredUser, tenant?: string) => {
	const claims = { id, email, fullName, role };
	const { sign } = await utils.useToken();
	return { ...claims, token: await sign({ ...claims, tenant }) };
};
```

- `identify` gives a tenant's name, or `false` for a hostname it doesn't know. Look the hostname up; a name cut out of it unchecked lets `core.example.com` open the shared database.
- A hostname only picks the database. Policies check `req.currentUser`, as `signedIn` does, never `req.context.tenant`, which visitors have too.
- Behind a proxy, `identify` sees the client's hostname only if `trustProxy` in `config/application.ts` trusts that proxy, which must replace `X-Forwarded-Host` rather than pass on the client's.
- Tables and indexes go in `migrations/tenant`, and shared ones in `migrations/core`: use `db-migrate`.

Done when, on two tenants' hostnames, sign-up and sign-in work without a token, a user of one doesn't exist on the other, one tenant's token answers 403 on the other's hostname, and an unknown hostname answers 403.
