
const supabase = require("../config/supabase");

exports.updateProfile = async (req, res) => {
    try {
        const allowedFields = {
            name: "name",
            email: "email",
            phone: "phone",
            city: "city",
            homeType: "home_type",
            bio: "bio",
            avatar: "avatar"
        };

        const updates = {};

        for (const [inputField, dbField] of Object.entries(allowedFields)) {
            if (req.body[inputField] !== undefined) {
                updates[dbField] = req.body[inputField];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid profile fields provided"
            });
        }

        if (updates.name !== undefined && !updates.name.trim()) {
            return res.status(400).json({
                message: "Name cannot be empty",
                field: "name"
            });
        }

        if (updates.email !== undefined) {
            updates.email = updates.email.trim().toLowerCase();

            const { data: existingUser, error: lookupError } = await supabase
                .from("users")
                .select("id")
                .eq("email", updates.email)
                .neq("id", req.userId)
                .maybeSingle();

            if (lookupError) throw lookupError;

            if (existingUser) {
                return res.status(409).json({
                    message: "Email is already in use",
                    field: "email"
                });
            }
        }

        const { data: user, error } = await supabase
            .from("users")
            .update(updates)
            .eq("id", req.userId)
            .select()
            .single();

        if (error) throw error;

        res.json({
            user: {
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
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
