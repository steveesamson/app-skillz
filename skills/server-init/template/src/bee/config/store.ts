import { defineStore } from 'appbee';

export default defineStore({
	core: {
		type: 'mongodb',
		connectionString: process.env.MONGO_URL,
		database: process.env.DB_NAME ?? '__DB_NAME__'
	}
});
