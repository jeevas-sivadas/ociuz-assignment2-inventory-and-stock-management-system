import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js"

async function registerUser(req, res) {

    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingEmail = await User.findOne({
            email: normalizedEmail
        });

        if (existingEmail) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            role: "staff"
        });

        return res.status(201).json({
            success: true,
            message: "Staff created successfully"
        });
    }
    catch (error) {
        console.error("Error creating Staff:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

async function loginUser(req, res) {

    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        };

        const normalizedEmail = email.trim().toLowerCase();

        const existingEmail = await User.findOne({
            email: normalizedEmail
        })
            .select("+password");

        if (!existingEmail) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (!existingEmail.isActive) {
            return res.status(403).json({
                success: false,
                message: "Account is inactive"
            });
        }

        const isPasswordValid = await bcrypt.compare(password, existingEmail.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        };
        const token = jwt.sign({ id: existingEmail._id, role: existingEmail.role },
            process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                name: existingEmail.name,
                email: existingEmail.email,
                role: existingEmail.role
            }
        });

    }
    catch (error) {
        console.error("Error logging in:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export default registerUser;
export { loginUser };
