import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { websiteEditor } from './editor/plugin.js';

export default defineConfig({
	plugins: [
		websiteEditor(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Every page is prerendered to plain HTML in `build/`.
			adapter: adapter()
		})
	]
});
