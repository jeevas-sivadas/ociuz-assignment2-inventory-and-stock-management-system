export default function roleMiddleware(req, res, next) {
    const admin = req.user.role === "admin";
    if (!admin) {
        return res.status(403).json({
            success: false,
            message: "Role is not admin"
        })

    };
    next();
};