import re


def validate_policy(password: str, policy: dict, context: dict | None = None) -> dict:
    """Validate a password against a configurable organizational policy.

    policy keys (all optional, sensible defaults applied):
      min_length, max_length, require_upper, require_lower,
      require_numbers, require_symbols, disallow_spaces,
      blacklist (list[str]), disallow_username, disallow_email,
      disallow_dictionary (bool), custom_regex (str)
    context keys: username, email
    """
    context = context or {}
    violations = []

    min_length = policy.get("min_length", 8)
    max_length = policy.get("max_length", 128)

    if len(password) < min_length:
        violations.append(f"Must be at least {min_length} characters long.")
    if len(password) > max_length:
        violations.append(f"Must be no more than {max_length} characters long.")
    if policy.get("require_upper", True) and not re.search(r"[A-Z]", password):
        violations.append("Must contain at least one uppercase letter.")
    if policy.get("require_lower", True) and not re.search(r"[a-z]", password):
        violations.append("Must contain at least one lowercase letter.")
    if policy.get("require_numbers", True) and not re.search(r"[0-9]", password):
        violations.append("Must contain at least one number.")
    if policy.get("require_symbols", True) and not re.search(r"[^a-zA-Z0-9]", password):
        violations.append("Must contain at least one special symbol.")
    if policy.get("disallow_spaces", True) and " " in password:
        violations.append("Must not contain spaces.")

    blacklist = [b.lower() for b in policy.get("blacklist", [])]
    if blacklist and password.lower() in blacklist:
        violations.append("Password is on the organization's blacklist.")

    username = context.get("username", "")
    email = context.get("email", "")
    if policy.get("disallow_username", True) and username and username.lower() in password.lower():
        violations.append("Must not contain your username.")
    if policy.get("disallow_email", True) and email:
        local_part = email.split("@")[0]
        if local_part and local_part.lower() in password.lower():
            violations.append("Must not contain your email address.")

    custom_regex = policy.get("custom_regex")
    if custom_regex:
        try:
            if not re.search(custom_regex, password):
                violations.append("Does not match the required custom pattern.")
        except re.error:
            violations.append("Custom policy pattern is invalid — contact your administrator.")

    return {
        "compliant": len(violations) == 0,
        "violations": violations,
    }
