import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// All API calls proxy through the API Gateway at port 8000.
// Gateway routes (after backend fix):
//   /ms1/**        → MS1  (auth service)
//   /Course/**     → ms-course
//   /enrolment/**  → ms-enrol
//   /Payment/**    → ms-payment

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/ms1": {
        target: "http://13.222.115.10:8000",
        changeOrigin: true,
      },
      "/Course": {
        target: "http://13.222.115.10:8000",
        changeOrigin: true,
      },
      "/enrolment": {
        target: "http://13.222.115.10:8000",
        changeOrigin: true,
      },
      "/Payment": {
        target: "http://13.222.115.10:8000",
        changeOrigin: true,
      },
    },
  },
})
