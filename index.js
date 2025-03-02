import { startServer } from "./src/server.js";
import 'dotenv/config';

console.log('url',process.env.ENVIROMENT);

startServer();