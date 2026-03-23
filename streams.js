const fs = require("fs");
const zlib = require("zlib");
const { pipeline } = require("stream");

//-1

const readStream = fs.createReadStream("./big.txt");

readStream.on("data", (chunk) => {
  console.log(chunk.toString());
});

readStream.on("end", () => {
  console.log("Finished reading file");
});


//-2 
const sourceStream = fs.createReadStream("./source.txt");
const destStream = fs.createWriteStream("./dest.txt");

sourceStream.on("data", (chunk) => {
  destStream.write(chunk);
});

sourceStream.on("end", () => {
  destStream.end();
  console.log("File copied");
});

//-3

const input = fs.createReadStream("./data.txt");
const output = fs.createWriteStream("./data.txt.gz");
const gzip = zlib.createGzip();

pipeline(input, gzip, output, (err) => {
  if (err) {
    console.error("Pipeline failed:", err);
  } else {
    console.log("File compressed successfully");
  }
});