// Lets the person choose between a job seeker and a company account
function RoleToggle({ role, onChange }) {
    return (
        <div className="role-toggle" role="tablist">
            <button
                type="button"
                role="tab"
                aria-selected={role === "user"}
                className={role === "user" ? "active" : ""}
                onClick={() => onChange("user")}
            >
                Job seeker
            </button>
            <button
                type="button"
                role="tab"
                aria-selected={role === "company"}
                className={role === "company" ? "active" : ""}
                onClick={() => onChange("company")}
            >
                Company
            </button>
        </div>
    );
}

export default RoleToggle;
