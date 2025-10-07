import { defineConfig } from 'vite';

export default defineConfig({
    // Use relative paths for better deployment flexibility
    base: './',

    build: {
        // Use default minification (esbuild) instead of terser
        minify: true,
        sourcemap: false,

        // Ensure all assets are included
        assetsDir: 'assets',

        rollupOptions: {
            output: {
                // Clean file names for better caching
                entryFileNames: 'assets/[name]-[hash].js',
                chunkFileNames: 'assets/[name]-[hash].js',
                assetFileNames: 'assets/[name]-[hash].[ext]',
            },
        },
    },

    // Ensure public assets are copied
    publicDir: 'public',
});
