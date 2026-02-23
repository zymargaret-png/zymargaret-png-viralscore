import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // 注意：这里的名字必须与你在 GitHub 上创建的仓库名称完全一致！
  // 如果你的仓库叫 viral-score-app，这里就写 /viral-score-app/
  base: '/viral-score-app/', 
})