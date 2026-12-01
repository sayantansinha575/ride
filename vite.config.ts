import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          // Exclude reference attachments and downloadable archive from deployable production bundle
          const legacyRefDir = path.resolve(distDir, 'assets/aistudio');
          if (fs.existsSync(legacyRefDir)) {
            fs.rmSync(legacyRefDir, {recursive: true, force: true});
          }
          for (const zipName of ['tatito-ride-build.zip', 'tatito-ride-infinityfree-build.zip']) {
            const selfZip = path.resolve(distDir, zipName);
            if (fs.existsSync(selfZip)) {
              fs.rmSync(selfZip, {force: true});
            }
          }
          // Mirror clean deployable bundle to build/ for static hosting uploads
          const buildDir = path.resolve(__dirname, 'build');
          if (fs.existsSync(distDir)) {
            fs.rmSync(buildDir, {recursive: true, force: true});
            fs.cpSync(distDir, buildDir, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
