//Assignment 3
//Part1: Core Modules
// 1. Use a readable stream to read a file in chunks and log each chunk.
const fs = require("fs");
const path = require("path");
const filePath = path.resolve("./Big.txt");
const readStream = fs.createReadStream(filePath, { encoding: "utf-8" });
// readStream.on("data", (chunk) => {
//   console.log(chunk);
// });
// readStream.on("end", () => {
//   console.log("end of stream");
// });
// readStream.on("error", (err) => {
//   console.log("Error", err);
// });

//2. Use readable and writable streams to copy content from one file to another.
const destPath = path.resolve("./output.txt");
const writeStream = fs.createWriteStream(destPath, {
  encoding: "utf-8",
});
// let body = "";
// readStream.on("data", (chunk) => {
//   body += chunk;
// });
// readStream.on("end", () => {
//   writeStream.write(body);
//   console.log("File copied successfully.");
// });

//3. Create a pipeline that reads a file, compresses it, and writes it to another file.
// const zlib = require("zlib");
// const gzip = zlib.createGzip();
// const compressedPath = path.resolve("./data.txt.gz");
// const compressedWriteStream = fs.createWriteStream(compressedPath);
// const readStream2 = fs.createReadStream(filePath);
// // source ==> readStream2 , destination ==> compressedWriteStream
// readStream2.pipe(gzip).pipe(compressedWriteStream);

// Part2: Simple CRUD Operations Using HTTP
const http = require("http");
const port = 3000;
const usersPath = path.resolve("./users.json");
const users = JSON.parse(fs.readFileSync(usersPath, { encoding: "utf-8" }));
const server = http.createServer((req, res) => {
  const { method, url } = req;
  //1. Create an API that adds a new user to your users stored in a JSON file
  if (url == "/user" && method == "POST") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      body = JSON.parse(body);
      const { email, password, name, age } = body;
      let user = users.find((value) => {
        return value.email == email;
      });
      if (user) {
        res.writeHead(409, { "Content-Type": "application/json" });
        res.write(JSON.stringify({ message: "User already exists" }));
        return res.end();
      }
      users.push(body);
      fs.writeFileSync(usersPath, JSON.stringify(users));
      res.writeHead(201, { "Content-Type": "application/json" });
      res.write(JSON.stringify(users));
      res.write("DONE POST");
      return res.end();
    });
  }
  // 2. Create an API that updates an existing user's name, age, or email by their ID. The user ID should be retrieved from the URL
  else if (url.includes("/user") && method == "PATCH") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      body = JSON.parse(body);
      const id = url.split("/")[2];
      const { email, password, name, age } = body;
      const user = users.find((value) => value.id == id);
      if (!user) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.write(JSON.stringify({ message: "User not found" }));
        return res.end();
      }
      user.email = email;
      user.password = password;
      user.name = name;
      user.age = age;
      fs.writeFileSync(usersPath, JSON.stringify(users));
      res.writeHead(200, { "Content-Type": "application/json" });
      res.write(JSON.stringify(users));
      res.write("DONE PATCH");
      return res.end();
    });
  }
  // 3. Create an API that deletes a User by ID. The user id should be retrieved from the URL (
  else if (url.includes("/user") && method == "DELETE") {
    const id = url.split("/")[2];
    const userIndex = users.findIndex((value) => value.id == id);
    if(userIndex===-1){
      res.writeHead(404, { "Content-Type": "application/json" });
      res.write(JSON.stringify({ message: "User not found" }));
      return res.end();
    }
    users.splice(userIndex, 1);
    fs.writeFileSync(usersPath, JSON.stringify(users));
    res.writeHead(200, { "Content-Type": "application/json" });
    res.write(JSON.stringify(users));
    res.write("DONE DELETE");
    return res.end();
  }
  // 4. Create an API that gets all users from the JSON file.
  else if(url=="/user" && method=="GET"){
    res.writeHead(200,{"content-type":"application/json"});
    res.write(JSON.stringify(users));
    res.write("DONE GET ALL USERS");
    return res.end();
  }
  // 5. Create an API that gets User by ID
  else if(url.includes("/user") && method=="GET"){
    const id=url.split("/")[2];
    const user=users.find((value)=>{
      return value.id==id;
    })
    if(!user){
      res.writeHead(404, { "Content-Type": "application/json" });
      res.write(JSON.stringify({ message: "User not found" }));
      return res.end();
    }
    res.writeHead(200,{"content-type":"application/json"});
    res.write(JSON.stringify(user));
    res.write("DONE GET USER BY ID");
    return res.end();
  }
  else {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.write(JSON.stringify({ message: "invalid URL OR METHOD" }));
    return res.end();
  }
});
server.listen(port, () => {
  console.log(`server running on port :: ${port}`);
});
server.on("error", (err) => {
  console.log(err);

  if (err.code == "EACCES") {
    port += 1;
    server.listen(port, () => {
      console.log(`server running on port :: ${port}`);
    });
  }
});
///////////////////////////////////////////////////////////////////////////////////
// Part3: Node Internals 
//1. What is the Node.js Event Loop? 
/** The Node.js Event Loop is a mechanism that handles asynchronous
operations in Node.js 
event loop pseudocode
while(timers operations.length!=0 || 
longRunning operations.length!=0 || os operations.length!=0){}
*/

//2. What is Libuv and What Role Does It Play in Node.js?
/** Libuv: It is responsible for handling the event loop, managing threads,
and providing a consistent API for file system operations, networking, and more.

roles of libuv in node.js
1- provides event-driven architecture
2- handles asynchronous I/O operations
3- manages thread pool for blocking operations
4- cross-platform compatibility
*/

//3. How Does Node.js Handle Asynchronous Operations Under the Hood?
/** Node.js handles asynchronous operations using the event loop and
Libuv library.*/

//4. What is the Difference Between the Call Stack, Event Queue, and Event Loop in Node.js?
/** Call Stack: It is a data structure that keeps track of function calls
in a program. ex: functionA calls functionB, functionB calls functionC
Event Queue: It is a data structure that holds the callbacks of completed
asynchronous operations.
Event Loop: It is a mechanism that continuously checks the call stack and
event queue to execute callbacks when the call stack is empty.
*/

//5. What is the Node.js Thread Pool and How to Set the Thread Pool Size?
/** The Node.js Thread Pool is a collection of threads that are used to
handle blocking operations, such as file system operations and cryptographic
operations.

The thread pool size can be set using  UV_THREADPOOL_SIZE.
ex :UV_THREADPOOL_SIZE=10 
*/

//6. How Does Node.js Handle Blocking and Non-Blocking Code Execution?
/** Node.js handles blocking and non-blocking code execution using its
event-driven architecture and the Libuv library.
- Blocking Code Execution: When a blocking operation is encountered, such as
a synchronous file read, Node.js will block the event loop until the
operation is complete.
- Non-Blocking Code Execution: When a non-blocking operation is encountered,
such as an asynchronous file read, Node.js will offload the operation to
the thread pool and continue executing other code. Once the operation is
complete, the callback is added to the event queue to be executed when the
call stack is empty.
*/