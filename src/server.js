import express from 'express';
import cors from'cors';
import 'dotenv/config';
import { fileURLToPath } from 'url';
import { connectToMongDB } from './mongodb.js';
import bookingRouter from './resources/booking.router.js';
import { ApplicationError } from './ApplicationError.js';
import path from 'path';
const PORT = process.env.PORT || 8001;


const server = express();


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

server.use(express.urlencoded({extended:true}));// post req or get request post www-form-urlencoded
server.use(express.json());//when content type application/json
server.use(cors());


server.use('/booking', bookingRouter);

server.get('/test',(req,res)=>{
    return  res.send("<h1>hello</h1>")
});
let clientDirectory = "client_local";
if(process.env.ENVIROMENT =="production"){
  clientDirectory="client";
}
server.use(express.static(path.join(__dirname, `../${clientDirectory}/build`)));

server.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, `../${clientDirectory}/build`, 'index.html'));
});

server.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: "Not Valid API"
  });
});

server.use((err, req, res, next) => {
  console.log('err',err);
  if (err instanceof ApplicationError) {
    return res.status(err.code).json({
      success: false,
      message: err.message,
    });
  }
  //server error
  res.status(503).json({
    success: false,
    message: "Something went wrong",
  });
});


export async function startServer() {
    try {
      //await connectToMongDB(); //connect To Database
      await connectToMongDB();
      server.listen(PORT, (err) => {
        if (err) {
          console.log("error", err);
          throw new Error(err);
        }
        console.log("server started at port", PORT);
      });
    } catch (error) {
      console.log("error", error);
    }
  }

  