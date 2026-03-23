const http = require('node:http');
const fs = require('node:fs');

const server = http.createServer((req, res) => {
    const { url, method } = req;

    if (method === 'POST' && url === '/user') {
        let data = "";

        req.on('data', (chunk) => {
            data += chunk;
        });

        req.on('end', () => {
        
         if (!data) {
                res.writeHead(400, { "content-type": "application/json" });
                return res.end(JSON.stringify({
                    message: "Empty body",
                    success: false
                }));
            }
            
            try {
                data = JSON.parse(data);
            } catch (err) {
                res.writeHead(400, { "content-type": "application/json" });
                return res.end(JSON.stringify({
                    message: "Invalid JSON",
                    success: false
                }));
            }

            let oldData = fs.readFileSync('./users.json', 'utf-8');
            oldData = oldData ? JSON.parse(oldData) : [];

            const emailExists = oldData.some(user => user.email === data.email);

            if (emailExists) {
                res.writeHead(409, { "content-type": "application/json" });
                return res.end(JSON.stringify({
                    message: "Email already exists",
                    success: false
                }));
            }

            data.id = Date.now();

            oldData.push(data);

            fs.writeFileSync('./users.json', JSON.stringify(oldData));

            res.writeHead(201, { "content-type": "application/json" });
            res.end(JSON.stringify({
                message: "User added successfully",
                success: true
            }));
        });
    }

    else if (method === 'PATCH' && url.startsWith('/user/')) {
        const id = url.split('/')[2];
        let data = "";

        req.on('data', (chunk) => {
            data += chunk;
        });

        req.on('end', () => {

            if (!data) {
                return res.end("Empty body");
            }

            try {
                data = JSON.parse(data);
            } catch {
                return res.end("Invalid JSON");
            }

            let users = fs.readFileSync('./users.json', 'utf-8');
            users = users ? JSON.parse(users) : [];

            const index = users.findIndex(u => u.id == id);

            if (index === -1) {
                res.writeHead(404, { "content-type": "application/json" });
                return res.end(JSON.stringify({
                    message: "User not found",
                    success: false
                }));
            }

            Object.assign(users[index], data);

            fs.writeFileSync('./users.json', JSON.stringify(users));

            res.writeHead(200, { "content-type": "application/json" });
            res.end(JSON.stringify({
                message: "User updated successfully",
                success: true
            }));
        });
    }

    else if (method === 'DELETE' && url.startsWith('/user/')) {
        const id = url.split('/')[2];

        let users = fs.readFileSync('./users.json', 'utf-8');
        users = users ? JSON.parse(users) : [];

        const index = users.findIndex(user => user.id == id);

        if (index === -1) {
            res.writeHead(404, { "content-type": "application/json" });
            return res.end(JSON.stringify({
                message: "User not found",
                success: false
            }));
        }

        users.splice(index, 1);

        fs.writeFileSync('./users.json', JSON.stringify(users));

        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({
            message: "User deleted successfully",
            success: true
        }));
    }
    else if (method === 'GET' && url === '/user') {
        let users = fs.readFileSync('./users.json', 'utf-8');
        users = users ? JSON.parse(users) : [];

        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({
            success: true,
            data: users
        }));
    }

    else if (method === 'GET' && url.startsWith('/user/')) {
        const id = url.split('/')[2];

        let users = fs.readFileSync('./users.json', 'utf-8');
        users = users ? JSON.parse(users) : [];

        const user = users.find(user => user.id == id);

        if (!user) {
            res.writeHead(404, { "content-type": "application/json" });
            return res.end(JSON.stringify({
                message: "User not found",
                success: false
            }));
        }

        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({
            success: true,
            data: user
        }));
    }

    else {
        res.writeHead(404);
        res.end("Route not found");
    }
});

const port = 3000;

server.listen(port, () => {
    console.log(`Server running on port ${port}`);
});