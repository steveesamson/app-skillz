import { defineApp } from 'appbee';

export default defineApp({
	appName: '__APP_NAME__',
	host: process.env.HOST ?? '127.0.0.1',
	port: Number(process.env.PORT ?? 3000),
	spa: false,
	useMultiTenant: false,
	ioTransport: ['websocket', 'polling'],
	mountRestOn: '/bee',
	allowedOrigins: process.env.ALLOWED_ORIGINS?.split(',').map((origin) => origin.trim()),
	uploadDir: 'uploads'
});
