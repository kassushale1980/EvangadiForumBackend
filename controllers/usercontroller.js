// const dbconnect = require('../db/dbconfig'); // import database connection
// const bcrypt = require('bcrypt'); // for password hashing
// const jwt = require('jsonwebtoken'); // for JWT tokens

// const JWT_SECRET = process.env.secret; // secret for JWT signing

// // Register a new user
// async function register(req, res) {
//     try {
//         const { first_name, last_name, username, email, password } = req.body;

//         // check required fields
//         if (!first_name || !last_name || !username || !email || !password) {
//             return res.status(400).json({ message: "All fields are required" });
//         }

//         // Basic validation
//         if(password.length < 8){
//             return res.status(400).json({ message: "Password must be at least 8 characters long" });
//         }

//         // Email format validation
//         if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {    
//             return res.status(400).json({ message: "Invalid email format" });
//         }

//         // Username length validation
//         if(username.length < 3){
//             return res.status(400).json({ message: "Username must be at least 3 characters long" });
//         }

//         // Check if user with email or username already exists
//         const [userCheck] = await dbconnect.execute(
//             "SELECT * FROM users WHERE email = ? OR username = ?",
//             [email, username]
//         );
//         if (userCheck.length > 0) {
//             return res.status(409).json({ message: "User with this email or username already exists" });
//         }

//         // Hash password
//         const hashedPassword = await bcrypt.hash(password, 10);

//         // Insert new user into database
//         const [result] = await dbconnect.execute(
//             "INSERT INTO users (first_name, last_name, username, email, password) VALUES (?, ?, ?, ?, ?)",
//             [first_name, last_name, username, email, hashedPassword]
//         );

//         // Respond with success
//         res.status(201).json({ message: "User registered successfully", userId: result.insertId });
//     } 
//     catch (error) {
//         console.error("DB error:", error);
//         res.status(500).json({ message: "Server error" });
//     }
// }

// // Login user
// async function login(req, res) {
//     try {
//         const { email, password } = req.body;

//         // Check required fields
//         if (!email || !password) {
//             return res.status(400).json({ message: "Email and password required" });
//         }

//         // Find user by email
//         const [rows] = await dbconnect.execute(
//             "SELECT * FROM users WHERE email = ?",
//             [email]
//         );

//         if (rows.length === 0) {
//             return res.status(401).json({ message: "Invalid credentials" });
//         }

//         const user = rows[0];

//         // Compare password
//         const isMatch = await bcrypt.compare(password, user.password);
//         if (!isMatch) {
//             return res.status(401).json({ message: "Invalid credentials" });
//         }

//         // Generate JWT token
//         const token = jwt.sign(
//             { userid: user.userid, username: user.username },
//             JWT_SECRET,
//             { expiresIn: '1h' }
//         );

//         // Respond with token and username
//         res.json({ message: "User logged in successfully", token, username: user.username });
//     } catch (error) {
//         console.error("DB error:", error);
//         res.status(500).json({ message: "Server error" });
//     }
// }

// // Check user authentication
// async function check(req, res) {
//     // req.user comes from authMiddleware
//     return res.json({
//         message: "User is authenticated",
//         username: req.user.username,
//         userid: req.user.userid
//     });
// }

// module.exports = { register, login, checkUser }; 


//DB connection
const dbconnection = require('../db/dbconfig');
const bcrypt = require('bcrypt'); 
const {StatusCodes} = require("http-status-codes")

const jwt = require('jsonwebtoken')

async function register(req, res) {
   const { firstname, lastname, username, email, password } = req.body;


   // check required fields
   if (!firstname || !lastname || !username || !email || !password) {
   return res.status(StatusCodes.BAD_REQUEST).json({ message: "All fields are required" });
        
}
try {

const [user] = await dbconnection.query("select username,userid from users where username = ? or email= ?",[username,email])

if(user.length > 0) {
   return res.status(StatusCodes.BAD_REQUEST).json({msg:" user already registered"})
}
if(password.length <= 8){
   return res.status(StatusCodes.BAD_REQUEST).json({msg:"password must be at least 8 characters"})
}

//encrypt password
const salt = await bcrypt.genSalt(10)

const hashedpassword = await bcrypt.hash(password, salt)

   await dbconnection.query("INSERT INTO users(username, firstname, lastname, email, password)VALUES(?,?,?,?,?)",[username,firstname,lastname,email,hashedpassword])

   return res.status(StatusCodes.CREATED).json({msg:"user created"})

} catch (error) {
   console.log(error.message)
   return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({message: "something went wrong try again later"})
   
}
}

async function login(req, res) {
  const { email, password} = req.body;
  if(!email || !password) {
   return res.status(StatusCodes.BAD_REQUEST).json({msg: "please enter all required fields"})
  }

  try {
   const [user] = await dbconnection.query("select username,userid,password from users where email = ?",[email])
  if (user.length==0) {
   return res.status(StatusCodes.BAD_REQUEST).json({msg: "invalid credential"})
  }
  //compare password
  const isMatch = await bcrypt.compare(password, user[0].password);
  if (!isMatch) {
   return res.status(StatusCodes.BAD_REQUEST).json({msg: "invalid credential"})
  }

  const username = user[0].username
  const userid = user[0].userid;
  const token = jwt.sign({username,userid}, process.env.JWT_SECRET, {expiresIn: "1h"})

  return res.status(StatusCodes.OK).json({msg: "user login successful", token})

  return res.json({user: user[0].password})

  } catch (error) {
   console.log(error.message)
   return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({msg: "something went wrong, try again later!"})
  }
}


async function checkUser(req, res) {
  const username = req.user.username
   const userid = req.user.userid

   res.status(StatusCodes.OK).json({msg: "valid user",username, userid}) 
}


module.exports = { register, login, checkUser }; 


