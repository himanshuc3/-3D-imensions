import { defineConfig } from 'vite'

export default defineConfig({
    pligin: [],
    resolve: {
        alias: {

        },
        
    },
    build:{
        // Source-maps shouldn't technically be made public
        // in production to avoid code privacy
        sourcemap: true,
    },
    server:{
        port: 5200
    },
    base: "/"
})