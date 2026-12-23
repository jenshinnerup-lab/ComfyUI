import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative stier, så bygget kan ligge på et domæne eller i en undermappe.
  base: './',
  plugins: [react(), tailwindcss()],
  test: { environment: 'node' },
});
