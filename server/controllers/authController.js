
const supabase = require("../config/supabase");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const formatUser = (user) => ({
    id: user.id,
    name: user.name,
    initials: user.name
        .split(" ")
        .map(word => word[0])
        .join("")
        .toUpperCase(),
    email: user.email,
    phone: user.phone,
    city: user.city,
    homeType: user.home_type,
    bio: user.bio,
    avatar: user.avatar,
    role: user.role,
    status: user.status,
    createdAt: user.created_at,
    lastLoginAt: user.last_login_at
});

const createToken = (user) => {
    return jwt.sign(
        { userId: user.id },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// REGISTER
exports.register = async (req, res) => {
    try {
        const { name, email, phone, city, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        if (
            password.length < 8 ||
            !/[A-Za-z]/.test(password) ||
            !/[0-9]/.test(password)
        ) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters, a letter and a number",
                field: "password"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const { data: existingUser, error: lookupError } = await supabase
            .from("users")
            .select("id")
            .eq("email", normalizedEmail)
            .maybeSingle();

        if (lookupError) throw lookupError;

        if (existingUser) {
            return res.status(409).json({
                message: "Email is already registered",
                field: "email"
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const { data: user, error } = await supabase
            .from("users")
            .insert([{
                name: name.trim(),
                email: normalizedEmail,
                phone: phone || null,
                city: city || null,
                password_hash: passwordHash
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            token: createToken(user),
            user: formatUser(user)
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// LOGIN
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const { data: user, error } = await supabase
            .from("users")
            .select("*")
            .eq("email", email.trim().toLowerCase())
            .maybeSingle();

        if (error) throw error;

        if (!user) {
            return res.status(401).json({
                message: "Incorrect email or password"
            });
        }

        const validPassword = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!validPassword) {
            return res.status(401).json({
                message: "Incorrect email or password"
            });
        }

        if (user.status === "suspended") {
            return res.status(403).json({
                message: "Your account has been suspended"
            });
        }

        const { data: updatedUser, error: updateError } = await supabase
            .from("users")
            .update({ last_login_at: new Date().toISOString() })
            .eq("id", user.id)
            .select()
            .single();

        if (updateError) throw updateError;

        res.json({
            token: createToken(updatedUser),
            user: formatUser(updatedUser)
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET LOGGED-IN USER
exports.getMe = async (req, res) => {
    try {
        const { data: user, error } = await supabase
            .from("users")
            .select("*")
            .eq("id", req.userId)
            .single();

        if (error || !user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        if (user.status === "suspended") {
            return res.status(403).json({
                message: "Your account has been suspended"
            });
        }

        res.json({ user: formatUser(user) });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};