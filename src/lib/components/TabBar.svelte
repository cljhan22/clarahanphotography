<script lang="ts" generics="Id extends string">
	interface Props {
		tabs: { id: Id; label: string }[];
		active: Id;
		label: string;
		class: string;
	}

	let { tabs, active = $bindable(), label, class: className }: Props = $props();
</script>

<div class={className} role="tablist" aria-label={label}>
	{#each tabs as tab (tab.id)}
		<button
			type="button"
			class={['t-tab', tab.id === active && 'is-active']}
			role="tab"
			aria-selected={tab.id === active}
			onclick={() => (active = tab.id)}
		>
			{tab.label}
		</button>
	{/each}
</div>
