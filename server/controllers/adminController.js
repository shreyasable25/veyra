
const supabase = require("../config/supabase");

const bcrypt = require("bcryptjs");
const crypto = require("crypto");

// Get all quotations
exports.adminListQuotes = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("quotes")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;

        const quotes = data.map((q) => ({
            ...q,
            ref: q.reference,
            userId: q.user_id,
            createdAt: q.created_at,
            contactName: q.contact_name,
            contactEmail: q.contact_email,
            contactPhone: q.contact_phone
        }));

        res.status(200).json({ quotes });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Update quotation status
exports.adminUpdateQuote = async (req, res) => {
    try {
        const { ref } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "New",
            "Contacted",
            "Quoted",
            "Closed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid quotation status"
            });
        }

        const { data, error } = await supabase
            .from("quotes")
            .update({ status })
            .eq("reference", ref)
            .select()
            .single();

        if (error) throw error;

        res.status(200).json({
            success: true,
            quote: {
                ...data,
                ref: data.reference,
                userId: data.user_id,
                createdAt: data.created_at,
                contactName: data.contact_name,
                contactEmail: data.contact_email,
                contactPhone: data.contact_phone
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Delete quotation
exports.adminDeleteQuote = async (req, res) => {
    try {
        const { ref } = req.params;

        const { data, error } = await supabase
            .from("quotes")
            .delete()
            .eq("reference", ref)
            .select()
            .single();

        if (error) throw error;

        res.status(200).json({
            success: true,
            message: "Quotation deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin: List password reset requests

exports.adminListResetRequests = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("password_reset_requests")
            .select("id, email, requested_at")
            .order("requested_at", { ascending: false });

        if (error) throw error;

        const requests = data.map(request => ({
            id: request.id,
            email: request.email,
            requestedAt: request.requested_at
        }));

        res.status(200).json({
            success: true,
            requests
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



// Admin: Resolve password reset request
exports.adminResolveResetRequest = async (req, res) => {
    try {
        const email = decodeURIComponent(req.params.email);

        const { data, error } = await supabase
            .from("password_reset_requests")
            .delete()
            .eq("email", email)
            .select("id");

        if (error) throw error;

        if (!data || data.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Password reset request not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Password reset request resolved successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Admin: List all registered users
exports.adminListUsers = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("users")
            .select(`
                id,
                name,
                email,
                phone,
                city,
                home_type,
                bio,
                avatar,
                role,
                status,
                created_at,
                last_login_at
            `)
            .order("created_at", { ascending: false });

        if (error) throw error;

        const users = data.map(user => ({
            ...user,
            createdAt: user.created_at,
            lastLoginAt: user.last_login_at
        }));

        res.status(200).json({
            success: true,
            users
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Admin: View a user's saved projects
exports.adminUserProjects = async (req, res) => {
    try {
        const { id } = req.params;

        const { data, error } = await supabase
            .from("saved_data")
            .select("data_value")
            .eq("user_id", id)
            .eq("data_key", "projects")
            .maybeSingle();

        if (error) throw error;

        res.status(200).json({
            success: true,
            projects: data?.data_value || []
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Admin: Update a user's role or status
exports.adminUpdateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { role, status } = req.body;

        if (role === undefined && status === undefined) {
            return res.status(400).json({
                message: "Provide a role or status to update"
            });
        }

        if (role !== undefined && !["admin", "user"].includes(role)) {
            return res.status(400).json({
                message: "Invalid role"
            });
        }

        if (status !== undefined && !["active", "suspended"].includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        const { data: targetUser, error: fetchError } = await supabase
            .from("users")
            .select("id, role, status")
            .eq("id", id)
            .maybeSingle();

        if (fetchError) throw fetchError;

        if (!targetUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const removingAdmin =
            targetUser.role === "admin" &&
            (role === "user" || status === "suspended");

        if (
            id === req.userId &&
            (role === "user" || status === "suspended")
        ) {
            return res.status(400).json({
                message: "You cannot demote or suspend your own admin account"
            });
        }

        if (removingAdmin) {
            const { count, error: countError } = await supabase
                .from("users")
                .select("id", { count: "exact", head: true })
                .eq("role", "admin")
                .eq("status", "active");

            if (countError) throw countError;

            if (count <= 1) {
                return res.status(400).json({
                    message: "Cannot remove or suspend the last active admin"
                });
            }
        }

        const updates = {};
        if (role !== undefined) updates.role = role;
        if (status !== undefined) updates.status = status;

        const { data: updatedUser, error: updateError } = await supabase
            .from("users")
            .update(updates)
            .eq("id", id)
            .select("id, name, email, phone, city, home_type, bio, avatar, role, status, created_at, last_login_at")
            .single();

        if (updateError) throw updateError;

        res.status(200).json({
            success: true,
            user: {
                ...updatedUser,
                homeType: updatedUser.home_type,
                createdAt: updatedUser.created_at,
                lastLoginAt: updatedUser.last_login_at
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

 // Admin: Reset a user's password
exports.adminResetUserPassword = async (req, res) => {
    try {
        const { id } = req.params;

        const { data: targetUser, error: fetchError } = await supabase
            .from("users")
            .select("id")
            .eq("id", id)
            .maybeSingle();

        if (fetchError) throw fetchError;

        if (!targetUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Generate a temporary password
        const tempPassword = crypto.randomBytes(9).toString("base64url") + "A1";

        // Hash the temporary password
        const passwordHash = await bcrypt.hash(tempPassword, 10);

        const { error: updateError } = await supabase
            .from("users")
            .update({ password_hash: passwordHash })
            .eq("id", id);

        if (updateError) throw updateError;

        res.status(200).json({
            success: true,
            tempPassword
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

 // Admin: Delete a user
exports.adminDeleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        const { data: targetUser, error: fetchError } = await supabase
            .from("users")
            .select("id, role, status")
            .eq("id", id)
            .maybeSingle();

        if (fetchError) throw fetchError;

        if (!targetUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Prevent deleting your own account
        if (id === req.userId) {
            return res.status(400).json({
                message: "You cannot delete your own account"
            });
        }

        // Protect the last active admin
        if (
            targetUser.role === "admin" &&
            targetUser.status === "active"
        ) {
            const { count, error: countError } = await supabase
                .from("users")
                .select("id", { count: "exact", head: true })
                .eq("role", "admin")
                .eq("status", "active");

            if (countError) throw countError;

            if (count <= 1) {
                return res.status(400).json({
                    message: "Cannot delete the last active admin"
                });
            }
        }

        const { error: deleteError } = await supabase
            .from("users")
            .delete()
            .eq("id", id);

        if (deleteError) throw deleteError;

        return res.status(204).send();

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
