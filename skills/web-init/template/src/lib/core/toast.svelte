<script lang="ts">
	import { useEvents } from 'svesta';
	import { TOAST } from './events.ts';

	const toast = useEvents<string>(TOAST);

	$effect(() => {
		if (!toast.value && !toast.error) return;
		const timer = setTimeout(() => toast.clear(), 5000);
		return () => clearTimeout(timer);
	});
</script>

{#if toast.value || toast.error}
	<div class="toast toast-end z-50" role="status">
		<div class={['alert', toast.error ? 'alert-error' : 'alert-success']}>
			{toast.error || toast.value}
		</div>
	</div>
{/if}
